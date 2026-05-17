# TalentFilter — Candidate Shortlisting System

## Deploy to Render

1. Push this repo to GitHub (`.env` is gitignored — don't commit it)
2. Go to [render.com](https://render.com) → **New → Web Service**
3. Connect your GitHub repo
4. Render detects `render.yaml` automatically. Confirm:
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
5. Add **Environment Variables** in the Render dashboard:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your MongoDB Atlas URI
   - `OPENROUTER_API_KEY` = your OpenRouter key
6. Click **Deploy** → live at `*.onrender.com`

> In production, Express serves the React build as static files — only one service needed.

---

## Local Development

```bash
# Terminal 1 — backend
cd server && npm install && npm run dev

# Terminal 2 — frontend  
cd client && npm install && npm run dev
```

Frontend: http://localhost:3000 | Backend: http://localhost:5000

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/candidates` | Add a candidate |
| GET | `/api/candidates` | Get all candidates |
| DELETE | `/api/candidates/:id` | Delete a candidate |
| POST | `/api/match` | Basic skill matching |
| POST | `/api/match/ai` | AI-powered shortlisting |
| GET | `/api/health` | Health check |
