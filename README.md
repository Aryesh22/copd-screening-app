# 🫁 COPD Screening App

An AI-powered respiratory health screening app with:
- **Chat-based COPD risk assessment**
- **Chest X-ray analysis** using Groq + Llama 4 Vision (Gen AI)

---

## 🚀 Setup Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Python 3.9+](https://www.python.org/)
- A free [Groq API key](https://console.groq.com) (no credit card needed)

---

### 1. Clone the repo
```bash
git clone https://github.com/Aryesh22/copd-screening-app.git
cd copd-screening-app
```

---j

### 2. Start the Backend

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate        # Mac/Linux
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Add your Groq API key
cp .env.example .env
# Open .env and paste your key: GROQ_API_KEY=gsk_...

# Start backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend runs at: `http://localhost:8000`

---

### 3. Start the Frontend

Open a **new terminal** in the project root:

```bash
npm install
npm run dev
```

Frontend runs at: `http://localhost:3000`

---

### 4. Get a Free Groq API Key

1. Go to [console.groq.com](https://console.groq.com)
2. Sign in with Google
3. Click **API Keys** → **Create API Key**
4. Copy the key and paste it in `backend/.env`

---

## 🧠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js + TypeScript |
| Backend | FastAPI (Python) |
| AI Model | Llama 4 Vision via Groq |
| Styling | Tailwind CSS |

## ⚠️ Disclaimer

This is a hackathon project. Not a substitute for professional medical advice.
