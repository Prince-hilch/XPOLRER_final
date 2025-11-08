#!/usr/bin/env python3
"""
Test Anthropic API Key validity
"""

import anthropic
import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent / "backend"
load_dotenv(ROOT_DIR / '.env')

def test_anthropic_key():
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    print(f"Testing API Key: {api_key[:10]}..." if api_key else "No API key found")
    
    if not api_key:
        print("❌ No ANTHROPIC_API_KEY found in environment")
        return False
    
    try:
        client = anthropic.Anthropic(api_key=api_key)
        
        # Try a simple message
        response = client.messages.create(
            model="claude-3-haiku-20240307",  # Use a basic model
            max_tokens=10,
            messages=[
                {
                    "role": "user",
                    "content": "Hello"
                }
            ]
        )
        
        print("✅ API Key is valid")
        print(f"Response: {response.content[0].text}")
        return True
        
    except anthropic.AuthenticationError as e:
        print(f"❌ Authentication Error: {e}")
        return False
    except Exception as e:
        print(f"❌ Other Error: {e}")
        return False

if __name__ == "__main__":
    test_anthropic_key()