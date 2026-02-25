
import base64
import io
import json
import re
import os
from dotenv import load_dotenv
from groq import Groq
from PIL import Image

load_dotenv()

# Step 1: Ask the model to objectively describe what it sees
DESCRIBE_PROMPT = """You are a radiologist. Look at this chest X-ray and objectively describe EXACTLY what you see.

Describe these specific features (be factual, not diagnostic):
1. Lung fields: Are they clear or opacified? Symmetric?
2. Diaphragm: High/normal/low/flat position?
3. Lung volume: Normal, hyperinflated (ribs > 10 posterior), or reduced?
4. Costophrenic angles: Sharp and clear, or blunted?
5. Heart size: Normal (<50% of chest width) or enlarged?
6. Vascular markings: Normal, increased, or decreased/sparse?
7. Any visible opacities, consolidations, masses, or effusions?
8. Overall image quality: clear, blurry, underexposed, non-X-ray?

Be very specific and objective. Do NOT diagnose yet — only describe."""

# Step 2: Based on the description, make a structured diagnosis
CLASSIFY_PROMPT = """You are a radiologist. Based on the chest X-ray description below, provide a structured diagnosis.

X-RAY DESCRIPTION:
{description}

Now, using ONLY the described features above, return valid JSON:
{{
  "lung_healthy": <true ONLY IF lungs are clear, symmetric, normal volume, sharp costophrenic angles, normal heart AND no opacities — otherwise false>,
  "summary": "<1-2 sentence plain-English impression for the patient>",
  "findings": [
    {{
      "name": "<Emphysema | Hyperinflation | Consolidation | Atelectasis | Pleural Effusion | Pneumonia | Lung Opacity | Cardiomegaly | Pneumothorax | Pleural Thickening | Bronchiectasis>",
      "likelihood": "<Very Likely | Likely | Possible>",
      "score": <0.45-0.70 for Possible | 0.70-0.87 for Likely | 0.87-1.0 for Very Likely>,
      "description": "<quote the specific feature from the description that supports this>"
    }}
  ]
}}

Rules:
- lung_healthy=true means findings=[] (no conditions)
- lung_healthy=false means findings has at least 1 entry
- Only report what was explicitly described — do NOT invent findings
- If image quality is poor/not an X-ray: lung_healthy=true, summary="Image quality insufficient for analysis", findings=[]
- Return ONLY the JSON, no extra text"""


class GroqXRayAnalyzer:
    def __init__(self):
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise ValueError("GROQ_API_KEY not found. Please set it in backend/.env")
        self.client = Groq(api_key=api_key)
        self.model = "meta-llama/llama-4-scout-17b-16e-instruct"
        print(f"Groq X-Ray Analyzer initialized (model: {self.model})")

    def _encode_image(self, image_bytes: bytes, mime_type: str) -> str:
        return f"data:{mime_type};base64,{base64.b64encode(image_bytes).decode('utf-8')}"

    def _preprocess_image(self, image_bytes: bytes) -> tuple:
        """Convert any uploaded image to a clean RGB JPEG for Groq."""
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        # Resize to max 1024px on the longest side (Groq limit)
        img.thumbnail((1024, 1024), Image.LANCZOS)
        buf = io.BytesIO()
        img.save(buf, format="JPEG", quality=88)
        return buf.getvalue(), "image/jpeg"

    def predict(self, image_bytes: bytes, mime_type: str = "image/jpeg") -> dict:
        # Always preprocess to ensure valid JPEG for Groq
        image_bytes, mime_type = self._preprocess_image(image_bytes)
        image_url = self._encode_image(image_bytes, mime_type)

        # --- Step 1: Describe the X-ray ---
        desc_response = self.client.chat.completions.create(
            model=self.model,
            messages=[{
                "role": "user",
                "content": [
                    {"type": "image_url", "image_url": {"url": image_url}},
                    {"type": "text", "text": DESCRIBE_PROMPT}
                ]
            }],
            max_tokens=512,
            temperature=0,
        )
        description = desc_response.choices[0].message.content.strip()

        # --- Step 2: Classify based on the description ---
        classify_response = self.client.chat.completions.create(
            model=self.model,
            messages=[{
                "role": "user",
                "content": CLASSIFY_PROMPT.format(description=description)
            }],
            max_tokens=768,
            temperature=0,
        )

        raw_text = classify_response.choices[0].message.content.strip()
        raw_text = re.sub(r"^```(?:json)?\s*", "", raw_text)
        raw_text = re.sub(r"\s*```$", "", raw_text)

        try:
            result = json.loads(raw_text)
        except json.JSONDecodeError:
            match = re.search(r'\{.*\}', raw_text, re.DOTALL)
            if match:
                result = json.loads(match.group())
            else:
                # Fallback if parsing fails
                return {
                    "lung_healthy": True,
                    "summary": "Analysis could not be completed. Please try a clearer image.",
                    "copd_relevance": {}
                }

        # Normalize into frontend shape
        copd_relevance = {}
        for finding in result.get("findings", []):
            name = finding.get("name", "Unknown")
            copd_relevance[name] = {
                "score": finding.get("score", 0.5),
                "likelihood": finding.get("likelihood", "Possible"),
                "description": finding.get("description", "")
            }

        lung_healthy = result.get("lung_healthy", len(copd_relevance) == 0)

        # Enforce consistency: if findings exist, lung cannot be healthy
        if copd_relevance and lung_healthy:
            lung_healthy = False
        if not copd_relevance and not lung_healthy:
            lung_healthy = True

        return {
            "lung_healthy": lung_healthy,
            "summary": result.get("summary", ""),
            "copd_relevance": copd_relevance,
        }
