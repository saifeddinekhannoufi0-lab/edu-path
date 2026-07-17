<div align="center">

<h1>🎓 EduPath</h1>
<p><strong>AI-Powered Personalized Learning Platform</strong></p>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Google-Gemini_AI-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-Database-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" />
</p>

<p>EduPath transforms any PDF or YouTube video into a complete, interactive learning experience — mind maps, flashcards, podcasts, structured résumés, and a personal AI tutor — all in one place.</p>

</div>

---

## ✨ Features

| Feature | Description |
|---|---|
| 🗺️ **Mind Map Generator** | Auto-generates interactive hierarchical mind maps from any course material |
| 🃏 **Flashcard Deck** | Creates 10 Bloom's-taxonomy-aligned Q&A flashcards per resource |
| 🎙️ **AI Podcast** | Produces a dynamic dialogue script between an expert and a curious learner |
| 📄 **Course Résumé** | Generates a structured summary with sections, key points, and slide deck |
| 🤖 **AI Chatbot Tutor** | Context-aware tutor that answers questions based on your uploaded content |
| 🌙 **Dark / Light Mode** | Full theme switching with smooth transitions |
| 🌍 **Multilingual UI** | French & English interface support |
| 👤 **Auth System** | JWT-based login/register with secure bcrypt password hashing |
| 🛡️ **Admin Dashboard** | User management and platform overview for administrators |
| 🔄 **Quota Rotation** | Supports up to 4 Gemini API keys with automatic fallback on quota exhaustion |

---

## 🏗️ Tech Stack

### Frontend
- **React 19** + **Vite 8** — lightning-fast dev experience
- **React Router v7** — client-side routing
- **ReactFlow** — interactive mind map visualization
- **Lucide React** — icon library
- **jsPDF** + **html2canvas** — PDF export
- **pptxgenjs** — PowerPoint slide export
- **Axios** — HTTP client

### Backend
- **Node.js** + **Express 5** — REST API server
- **MySQL2** — relational database
- **Google Generative AI SDK** (`@google/generative-ai`) — Gemini 2.5/1.5 Flash
- **JWT** + **bcrypt** — authentication & security
- **Multer** — PDF file upload handling
- **Helmet** — HTTP security headers
- **dotenv** — environment configuration

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- MySQL server running locally
- A [Google AI Studio](https://aistudio.google.com/app/apikey) API key (free tier)

### 1. Clone the repository
```bash
git clone https://github.com/saifeddinekhannoufi0-lab/edu-path.git
cd edu-path
```

### 2. Set up the Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials and Gemini API key(s)
npm install
node server.js
```

### 3. Set up the Frontend
```bash
cd ../frontend
npm install
npm run dev
```

The app will be running at **http://localhost:5173** and the API at **http://localhost:5000**.

---

## ⚙️ Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your values:

```env
PORT=5000

# MySQL
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=edupath_db

# JWT
JWT_SECRET=your_super_secret_jwt_key

# Gemini API Keys (up to 4 for quota rotation)
GEMINI_API_KEY=AIzaSy...
GEMINI_API_KEY_2=AIzaSy...   # optional
GEMINI_API_KEY_3=AIzaSy...   # optional
GEMINI_API_KEY_4=AIzaSy...   # optional
```

> 💡 **Tip:** Adding multiple API keys dramatically increases your daily quota. With 4 free-tier keys you get ~6,000+ requests/day across Gemini 2.5 Flash, 1.5 Flash, and 1.5 Flash-8B.

---

## 📁 Project Structure

```
edu-path/
├── backend/
│   ├── src/
│   │   ├── middleware/       # Auth middleware
│   │   ├── models/           # DB models
│   │   ├── routes/           # API routes (auth, resources, flashcards, chat, admin)
│   │   └── services/
│   │       ├── geminiService.js   # AI generation + quota rotation logic
│   │       └── smTwoAlgorithm.js  # SM-2 spaced repetition algorithm
│   ├── server.js
│   └── .env.example
│
└── frontend/
    └── src/
        ├── components/       # MindMapViewer, FlashcardDeck, PodcastPlayer,
        │                     # CourseResume, Chatbot, SidebarLayout
        ├── context/          # ThemeContext, LanguageContext
        ├── pages/            # AuthPage, Dashboard, Workspace, Settings, AdminDashboard
        └── styles/           # Global CSS & design tokens
```

---

## 🤖 AI Architecture

EduPath uses a **single combined AI call** strategy: one Gemini request returns the mind map, flashcards, and podcast simultaneously — reducing API usage by ~3×.

The **quota rotation system** automatically cycles through all configured API key × model combinations:

```
key1/gemini-2.5-flash → key1/gemini-1.5-flash → key1/gemini-1.5-flash-8b
→ key2/gemini-2.5-flash → … → key4/gemini-1.5-flash-8b
```

On quota exhaustion (`429 RESOURCE_EXHAUSTED`), the next slot is tried with a 2-second pause.

---

## 📜 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Saifeddine Khannoufi**
- GitHub: [@saifeddinekhannoufi0-lab](https://github.com/saifeddinekhannoufi0-lab)

---

<div align="center">
  <sub>Built with ❤️ and a lot of Gemini API calls</sub>
</div>
