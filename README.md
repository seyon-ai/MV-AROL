# 🔁 MV AROL PDF
### My Version At Real Oriented Loop

A full-stack PDF studio with rich text editing, live theme engine, Groq AI assistant, and Python-powered PDF export.

---

## Stack
- **Frontend**: React + TipTap + Vite → Vercel
- **Backend**: Flask + ReportLab → Render
- **Auth + DB**: Firebase (Google, Email, Anonymous)
- **AI**: Groq API (Llama 3.3 70B)

---

## Project Structure
```
mv-arol-pdf/
├── frontend/        → React app (deploy to Vercel)
└── backend/         → Flask app (deploy to Render)
```

---

## Setup Guide

### 1. Backend (Render)

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Set **Root Directory** to `backend`
5. Build command: `pip install -r requirements.txt`
6. Start command: `gunicorn app:app`
7. Copy your Render URL (e.g. `https://mv-arol-pdf-backend.onrender.com`)

### 2. Frontend (Vercel)

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Set **Root Directory** to `frontend`
4. Add these **Environment Variables**:
   - `VITE_GROQ_API_KEY` → your Groq API key
   - `VITE_BACKEND_URL` → your Render backend URL
5. Deploy!

### 3. Firebase Setup (already done)
- Auth: Google ✅ Email/Password ✅ Anonymous ✅
- Firestore: Test mode ✅

Add Firestore rules for production:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/drafts/{draftId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## Local Development

**Backend:**
```bash
cd backend
pip install -r requirements.txt
python app.py
```

**Frontend:**
```bash
cd frontend
npm install
# Create .env from .env.example and fill in values
npm run dev
```

---

## Features
- ✍️ TipTap rich text editor (H1-H3, bold, italic, underline, lists, blockquote, code, HR)
- 🎨 6 preset themes + full custom color picker (bg, text, headings, accent)
- 🤖 Groq AI — write sections & format suggestions
- 📄 Python ReportLab PDF export — exact theme rendering
- 💾 Firebase auto-save drafts
- 🔒 Google / Email / Guest auth
- 📱 Collapsible sidebar

---

Built by AugX — Aug Web Development
