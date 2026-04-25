# 🤖 Adaptive Conversation Agent

A real-time AI conversation agent that analyzes every user message for **intent**, **tone**, **urgency**, and **desired outcome** — then generates a response precisely adapted to the user's emotional state and communication style.

Built with **Next.js 14**, **Groq SDK**, **Llama 3**, and **Tailwind CSS**. Deployable on Vercel's free tier in minutes.

---

## ✨ Features

- **Real-time signal analysis** — every message is analyzed for intent, tone, urgency, and desired outcome
- **Adaptive responses** — the agent changes its communication style based on whether you're frustrated, confused, urgent, casual, or polite
- **Analysis panel** — see exactly how the agent interpreted your message after every reply
- **Model switcher** — toggle between Llama 3.1 8B (fast) and Llama 3.3 70B (smarter) in the UI
- **Graceful error handling** — JSON parsing fallbacks, empty message validation, no crashes
- **No database, no auth, no paid services** — runs entirely free

---

## 🚀 Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/your-username/adaptive-conversation-agent.git
cd adaptive-conversation-agent
```

### 2. Install dependencies

```bash
npm install
```

### 3. Get a free Groq API key

1. Go to [https://console.groq.com](https://console.groq.com)
2. Sign up for a free account (no credit card required)
3. Navigate to **API Keys** → **Create API Key**
4. Copy the key

### 4. Set up environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your key:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Deploy to Vercel (Free Tier)

### Option A: Vercel CLI

```bash
npm install -g vercel
vercel
```

Follow the prompts, then add environment variables:

```bash
vercel env add GROQ_API_KEY
```

### Option B: GitHub + Vercel Dashboard

1. Push this repo to GitHub
2. Go to [https://vercel.com](https://vercel.com) → **New Project**
3. Import your GitHub repository
4. Under **Environment Variables**, add:
   - `GROQ_API_KEY` = your Groq API key
   - `GROQ_MODEL` = `llama-3.1-8b-instant` (optional)
5. Click **Deploy**

Your app will be live at `https://your-project.vercel.app` in ~60 seconds.

---

## 🌍 Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `GROQ_API_KEY` | ✅ Yes | — | Your Groq API key from console.groq.com |
| `GROQ_MODEL` | ❌ No | `llama-3.1-8b-instant` | Model to use for inference |

**Available models:**
- `llama-3.1-8b-instant` — Fast, great for demos (~0.3s latency)
- `llama-3.3-70b-versatile` — Smarter, richer analysis (~1-2s latency)

> ⚠️ **Never commit `.env.local` to git.** The API key must remain server-side only and is never exposed to the browser.

---

## 🏗️ Project Structure

```
adaptive-conversation-agent/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts        # POST /api/chat — Groq API integration
│   ├── globals.css             # Tailwind + global styles
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Root page (renders ChatInterface)
├── components/
│   └── ChatInterface.tsx       # Full chat UI with analysis panel
├── lib/
│   ├── prompts.ts              # System prompt + user prompt builder
│   └── types.ts                # Shared TypeScript interfaces
├── .env.example                # Environment variable template
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

---

## 🎭 Demo Script (for presentations)

Run these messages in order to showcase the full adaptation range:

**1. Frustrated user:**
> "I've been trying to fix this bug for 3 hours and nothing works. I'm losing my mind."

*Watch the agent acknowledge frustration first, be concise, offer a direct next step.*

**2. Confused user:**
> "I don't really understand how APIs work, can you explain?"

*Watch the agent simplify language, guide step by step.*

**3. Urgent user:**
> "URGENT: My site is down, customers can't checkout, I need help NOW"

*Watch the agent lead with action, use short sentences, skip context.*

**4. Doubtful user:**
> "I'm not sure this approach will actually work for my use case..."

*Watch the agent acknowledge the concern as valid and reassure with specific reasoning.*

**5. Casual user:**
> "hey, so what exactly can you do?"

*Watch the agent match the casual, relaxed tone.*

**6. Polite user:**
> "Good morning! I'd love to understand how you analyze messages, if you don't mind."

*Watch the agent respond warmly and professionally.*

---

## 🔧 API Reference

### `POST /api/chat`

**Request:**
```json
{
  "message": "User's message string",
  "history": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

**Response:**
```json
{
  "intent": "complaint",
  "tone": "frustrated",
  "urgency": "high",
  "extracted_outcome": "Wants the bug fixed quickly and to feel heard",
  "response_style": "empathetic_acknowledgment",
  "reply": "That sounds genuinely exhausting — 3 hours on a single bug is rough. Let's tackle this together. Can you share the error message or the piece of code that's giving you trouble?"
}
```

**Error Response:**
```json
{
  "error": "Error description"
}
```

---

## 🧠 How It Works

1. **User sends a message** via the chat UI
2. **Frontend** sends `POST /api/chat` with the message + conversation history
3. **API route** builds a structured prompt with the system instructions and calls Groq's API
4. **Groq runs Llama 3** and returns a JSON object containing the analysis + adapted reply
5. **JSON parsing** with fallback logic ensures the UI never crashes on malformed output
6. **Frontend** displays the reply and renders the analysis panel below it

---

## 📄 License

MIT — use freely for demos, hackathons, and production projects.
