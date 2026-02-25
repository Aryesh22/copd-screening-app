
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from gemini_engine import GroqXRayAnalyzer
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

@app.on_event("startup")
async def startup_event():
    global analyzer
    try:
        analyzer = GroqXRayAnalyzer()
    except Exception as e:
        print(f"Failed to initialize Groq analyzer: {e}")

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

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
