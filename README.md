# SkyPulse 🌤️ — Multi-User Weather Dashboard

A full-stack, production-quality weather dashboard application with AI-powered weather insights.

## 🚀 Tech Stack

| Layer | Technology | Justification |
|---|---|---|
| **Frontend** | React.js (Vite) + Tailwind CSS | Chosen over Next.js since SSR is not needed for a SPA dashboard; Vite gives faster HMR and lighter build |
| **Backend** | Node.js + Express | REST API with JWT auth, clean controller/route separation |
| **Database** | MongoDB + Mongoose | Flexible schema for user preferences, city data, and weather caching |
| **AI** | LangChain + OpenAI GPT-3.5 | Multi-turn conversation with per-user memory and weather context injection |
| **Weather API** | OpenWeatherMap | Free tier, Geocoding + Current + 5-day Forecast |

> **Why React over Next.js?** This is a client-side SPA (authenticated dashboard). SSR adds complexity without SEO benefits since all pages are behind auth.

## ✨ Features

### Core
- 🔐 **Authentication** — JWT-based register/login with bcrypt hashing
- 🏙️ **Multi-City Dashboard** — Add up to 10 cities, live weather with graceful error states
- ⭐ **Favorites** — Persistent per-user favorites, clearly displayed
- 📊 **5-Day Forecast** — Grouped daily forecast in city detail modal
- 🔄 **Smart Cache** — 10-minute weather cache to avoid API rate limits

### AI Agent — Nimbus 🤖
- Multi-turn conversation with LangChain + GPT-3.5
- Per-user conversation history (in-memory)
- Weather context injection (automatically knows your cities)
- City-specific AI Insights (quick analysis from detail modal)
- Quick prompt suggestions

### Custom/Creative Feature — Weather Context AI
When you click "Ask AI" on any city card, the AI automatically receives the current weather data for that city as context, so you can ask natural questions like "Is it a good day for a run?" without explaining the weather yourself.

## 🏗️ Architecture

```
weather-app/
├── client/                 # React.js SPA (Vite)
│   └── src/
│       ├── api/            # Axios API client with interceptors
│       ├── components/     # Reusable UI components
│       ├── context/        # Auth context (useContext + localStorage)
│       ├── hooks/          # useWeather custom hook
│       ├── pages/          # Dashboard, Favorites, AI, Settings
│       └── utils/          # Weather icon/gradient/formatting helpers
│
└── server/                 # Node.js + Express API
    └── src/
        ├── controllers/    # authController, weatherController, cityController, aiController
        ├── middleware/      # JWT auth, input validation
        ├── models/          # User, City (Mongoose)
        ├── routes/          # /auth, /weather, /cities, /ai
        └── utils/           # MongoDB connection
```

## 🔒 Authentication & Authorization

- **Hashing**: bcryptjs with salt rounds = 12
- **Tokens**: JWT signed with secret, 7-day expiry
- **Data Isolation**: Every city query uses `{ user: req.user._id }` — users can never access each other's data
- **Frontend Guards**: React Router protected routes redirect unauthenticated users

## 🤖 AI Agent Design

Nimbus uses LangChain's `ChatOpenAI` with:
1. **System prompt** injected with the user's name + their city list
2. **Conversation history** stored per-user in a server-side Map (last 20 messages)
3. **Weather context** optionally injected when user opens AI from a city card
4. **Quick insights** endpoint for single-city analysis

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- OpenWeatherMap API key (free at openweathermap.org)
- OpenAI API key (optional, for AI features)

### 1. Clone & Install
```bash
cd weather-app

# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

### 2. Configure Environment

**server/.env**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/weatherapp
JWT_SECRET=your_secret_key_change_this
JWT_EXPIRE=7d
OPENWEATHER_API_KEY=your_openweathermap_key
OPENAI_API_KEY=your_openai_key
CLIENT_URL=http://localhost:5173
```

**client/.env**
```
VITE_API_URL=http://localhost:5000/api
```

### 3. Run

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

Open http://localhost:5173

## 🎯 Key Design Decisions

| Decision | Rationale |
|---|---|
| Vite over CRA | Faster dev server, smaller bundle, native ESM |
| Zustand-less state | useContext + custom hooks sufficient for this scale |
| 10-min weather cache | Reduces API calls; weather doesn't change second-by-second |
| In-memory AI history | Simpler than DB; resets on server restart (acceptable for demo) |
| City limit (10) | Prevents abuse, keeps dashboard clean |

## ⚠️ Known Limitations

- AI conversation history is in-memory; resets on server restart (would use Redis in production)
- No email verification
- Theme switching is UI-only (dark mode hardcoded)
- Deployment not included in this repo (would use Vercel for frontend, Railway for backend)

## 🚀 Production Deployment Plan

- **Frontend**: Vercel (zero-config React/Vite support)
- **Backend**: Railway or Render (free tier, auto-deploys from GitHub)
- **Database**: MongoDB Atlas (free M0 cluster)
- **Secrets**: Environment variables in platform dashboards, never committed to git
