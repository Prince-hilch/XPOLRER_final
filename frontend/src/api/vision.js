import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL + "/api",
});

export async function analyzeImage({ base64, type, prompt }) {
  const res = await API.post("/analyze", {
    image_base64: base64,
    analysis_type: type,
    custom_prompt: prompt || null,
    extract_json: true,
  });
  return res.data;
}
