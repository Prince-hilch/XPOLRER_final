from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Include the router in the main app

# ============== Anthropic Vision Integration ==============
from pydantic import BaseModel
from typing import Optional
import base64
import anthropic

class VisionRequest(BaseModel):
    image_base64: str
    analysis_type: str = "general"
    custom_prompt: Optional[str] = None
    extract_json: bool = True

class VisionResponse(BaseModel):
    analysis_type: str
    raw_analysis: str
    structured_data: Optional[dict] = None
    model_used: str

# Lazy init client using env key only on first request
_anthropic_client = None


def get_anthropic_client():
    global _anthropic_client
    if _anthropic_client is None:
        key = os.environ.get("ANTHROPIC_API_KEY")
        if not key:
            raise RuntimeError("ANTHROPIC_API_KEY missing in backend .env")
        _anthropic_client = anthropic.Anthropic(api_key=key)
    return _anthropic_client


def _default_prompt(kind: str) -> str:
    if kind == "eye":
        return (
            "Analyze this medical eye image. Provide JSON: {condition, confidence, "
            "observations, recommendations, urgency}. Focus on redness, cataracts, "
            "diabetic retinopathy, vessel anomalies."
        )
    if kind == "derm":
        return (
            "Analyze this skin image for rashes, lesions, discoloration, texture. "
            "Return JSON: {condition, confidence, observations, recommendations, urgency}."
        )
    if kind == "oral":
        return (
            "Analyze oral cavity image for cavities, gum inflammation, lesions, infections. "
            "Return JSON: {condition, confidence, observations, recommendations, urgency}."
        )
    return (
        "Provide clinical analysis of the image. Return JSON: {condition, confidence, "
        "observations, recommendations, urgency}."
    )


@api_router.post("/analyze", response_model=VisionResponse)
async def analyze_image(req: VisionRequest):
    # validate base64
    try:
        base64.b64decode(req.image_base64, validate=True)
    except Exception:
        return VisionResponse(
            analysis_type=req.analysis_type,
            raw_analysis="Invalid base64 image data",
            structured_data=None,
            model_used=""
        )

    try:
        client = get_anthropic_client()
        prompt = req.custom_prompt or _default_prompt(req.analysis_type)

        msg = client.messages.create(
            model=os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-20250514"),
            max_tokens=1000,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": "image/jpeg",
                                "data": req.image_base64,
                            },
                        },
                        {
                            "type": "text",
                            "text": prompt + "\nReturn strictly valid JSON only.",
                        },
                    ],
                }
            ],
        )

        text = msg.content[0].text if msg.content else ""

        # try parse json
        import json
        import re
        data = None
        m = re.search(r"\{[\s\S]*\}", text)
        if m:
            try:
                data = json.loads(m.group(0))
            except Exception:
                data = None

        return VisionResponse(
            analysis_type=req.analysis_type,
            raw_analysis=text,
            structured_data=data,
            model_used=os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-20250514"),
        )
    
    except anthropic.AuthenticationError:
        return VisionResponse(
            analysis_type=req.analysis_type,
            raw_analysis="Authentication error: Invalid API key",
            structured_data=None,
            model_used=os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-20250514")
        )
    except Exception as e:
        return VisionResponse(
            analysis_type=req.analysis_type,
            raw_analysis=f"Error processing image: {str(e)}",
            structured_data=None,
            model_used=os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-20250514")
        )

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()