# ScopeGuard 🛡️

**AI-powered scope creep detector for freelancers.**

Upload your contract → paste a client message → AI instantly tells you if the request is IN scope, OUT of scope, or AMBIGUOUS — with the exact contract clause cited and a ready-to-send professional reply.

🔗 **Live demo:** https://scopeguard-zb0t.onrender.com/

---

## Why I built this

As a freelancer, I got burned by scope creep more than once. A client would send a "quick request" that turned into 10 hours of unpaid work — and I had no easy way to check if it was actually in the contract. I built ScopeGuard to solve exactly that: paste the message, get an instant answer with the exact clause cited. No more digging through PDFs at midnight.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Tailwind CSS, Vite |
| Backend | Node.js, Express |
| AI | Google Gemini (`gemini-3.5-flash-lite`, with a fallback model) |
| Database | PostgreSQL (`pg`) |
| Auth | JWT (email/password) |
| Payments | Paddle integration (optional, off until keys are set) |
| Email | Resend (password reset) |
| PDF parsing | pdf-parse |
| Hosting | Docker, Render |

---

## Plans

| | Free | Pro |
|---|---|---|
| Analyses | 5 total | Unlimited |
| Contracts | Unlimited | Unlimited |
| Price | $0 | $19/month |

---

## Setup

### 1. Clone & install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your API keys
```

Required:
- `DATABASE_URL`: PostgreSQL connection string (tables are created on startup)
- `GEMINI_API_KEY`: from [Google AI Studio](https://aistudio.google.com/app/apikey)
- `JWT_SECRET`: any random string (32+ chars)
- `ENCRYPTION_KEY`: any random string; contract text is encrypted with AES-256-GCM when it is set

Optional:
- `RESEND_API_KEY`, `EMAIL_FROM`: password reset emails
- `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_PRO_PRICE_ID`: Pro plan billing

### 3. Run development servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# → http://localhost:3001
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# → http://localhost:5173
```

---

## Project Structure

```
backend/
  server.js      Express app, also serves the built frontend in production
  routes/        auth, contracts, analysis, billing, feedback, free tools
  middleware/    JWT auth
  db/            PostgreSQL schema and connection
  utils/         contract text encryption, Telegram notifications
frontend/        React app (Vite, Tailwind)
scripts/         blog content tooling
Dockerfile       production build
```
