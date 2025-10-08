# 🧠 AI-Powered Interview Assistant

A React-based AI Interview Assistant that simulates real-time technical interviews, evaluates candidate answers, and provides feedback — all running entirely on the frontend with local data persistence.

## 🚀 Features
- Two synchronized tabs:
  - **Interviewee (Chat):** Resume upload, auto field extraction, timed AI questions, scoring & summary.  
  - **Interviewer (Dashboard):** Candidate list, scores, summaries, and chat history.
- Local persistence with `redux-persist` (auto restores progress after refresh or restart)
- Per-question scoring & AI-like feedback
- Welcome Back modal for paused sessions
- Responsive and clean Ant Design UI
- Mock AI (no API key required)

## ⚙️ Tech Stack
- **Frontend:** React + Redux + Vite  
- **UI Library:** Ant Design  
- **Persistence:** Redux-Persist (localStorage)  
- **Testing:** Vitest  
- **Deployment:** Docker-ready build  

## 🧩 Project Structure
```
src/
 ├── components/         # UI Components
 ├── pages/              # Interviewee & Interviewer views
 ├── redux/              # State management
 ├── utils/              # AI logic, timers, parsing utils
 ├── config/openaiConfig.js  # Placeholder for future API integration
 └── App.jsx
```

## 🧠 How to Run Locally
```bash
npm install
npm run dev
```

### 🧪 Run Tests
```bash
npm test
```

### 🏗️ Build for Production
```bash
npm run build
```

---

✅ **Notes**
- This is a **frontend-only** build.  
- All interview data and resumes are stored **locally** in the browser (`localStorage`).  
- The AI logic is simulated via `src/utils/ai.js`.  
- To connect to a real model (like OpenAI), update `src/config/openaiConfig.js` later — keeping it empty  won’t affect current functionality.
