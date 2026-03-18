
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from gemini_engine import GroqXRayAnalyzer
from copd_assistant import COPDAssistant
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

analyzer = None
assistant = None

@app.on_event("startup")
async def startup_event():
    global analyzer, assistant
    try:
        analyzer = GroqXRayAnalyzer()
    except Exception as e:
        print(f"Failed to initialize Groq analyzer: {e}")
    try:
        assistant = COPDAssistant()
    except Exception as e:
        print(f"Failed to initialize COPD Assistant: {e}")

@app.get("/")
def read_root():
    return {"status": "online", "message": "COPD Screening X-Ray Backend (Groq + Llama 4 Vision)"}

@app.post("/analyze")
async def analyze_xray(file: UploadFile = File(...)):
    if not analyzer:
        raise HTTPException(status_code=503, detail="Groq analyzer not initialized. Check GROQ_API_KEY in backend/.env")

    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        contents = await file.read()
        result = analyzer.predict(contents, mime_type=file.content_type or "image/jpeg")
        return result

    except HTTPException as e:
        raise e
    except Exception as e:
        print(f"Error processing image: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

# ─── COPD Chat Assistant ──────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str   # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]

@app.post("/chat")
async def chat_with_assistant(req: ChatRequest):
    if not assistant:
        raise HTTPException(status_code=503, detail="COPD Assistant not initialized. Check GROQ_API_KEY in backend/.env")
    try:
        history = [{"role": m.role, "content": m.content} for m in req.messages]
        reply = assistant.chat(history)
        return {"reply": reply}
    except Exception as e:
        print(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
