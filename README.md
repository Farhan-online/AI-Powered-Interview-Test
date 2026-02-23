# 🎯 AI Interview Preparation System

A full-stack, AI-powered interview preparation platform built with the **MERN stack** + **OpenAI**. Upload your resume, paste a job description, and get tailored interview questions with real-time AI feedback on your answers.

---

## ✨ Features

- **Secure Authentication** — JWT-based signup/login with bcrypt password hashing
- **Resume Upload** — PDF upload with text extraction (pdf-parse)
- **AI Question Generation** — Technical, behavioral, and HR questions tailored to the job role
- **AI Answer Evaluation** — Per-question scoring, strengths/weaknesses, and improvement suggestions
- **Performance Dashboard** — Score history chart, average scores, weak topics
- **Analytics** — Topic-wise breakdown, question type distribution
- **Dark Modern UI** — Glassmorphism, gradient backgrounds, smooth animations

---

## 🛠 Tech Stack

| Layer      | Technology                                   |
| ---------- | -------------------------------------------- |
| Frontend   | React 19, Vite 7, Tailwind CSS 4             |
| Backend    | Node.js, Express 4                           |
| Database   | MongoDB, Mongoose 8                          |
| Auth       | JWT, bcryptjs                                |
| AI         | OpenAI API (GPT-3.5-turbo)                   |
| Charts     | Chart.js, react-chartjs-2                    |
| Animations | Framer Motion                                |
| File Parse | Multer, pdf-parse                            |

---

## 📁 Project Structure

```
project/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth context provider
│   │   ├── pages/          # Route pages
│   │   └── utils/          # API client, helpers
│   ├── index.html
│   └── vite.config.js
│
├── server/                 # Express backend
│   ├── config/             # DB connection
│   ├── controllers/        # Route handlers
│   ├── middleware/          # JWT auth middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routes
│   ├── utils/              # AI prompt handler
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** (local or [Atlas](https://www.mongodb.com/atlas))
- **OpenAI API key** ([get one here](https://platform.openai.com/api-keys))

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd project
```

### 2. Backend Setup

```bash
cd server
cp .env.example .env        # Edit .env with your MongoDB URI, JWT secret, and OpenAI key
npm install
npm run dev
```

The server starts on `http://localhost:5000`.

### 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```

The app opens at `http://localhost:5173`.

---

## 🔐 Environment Variables

### Server (`server/.env`)

| Variable       | Description                    |
| -------------- | ------------------------------ |
| `PORT`         | Server port (default: 5000)    |
| `MONGODB_URI`  | MongoDB connection string      |
| `JWT_SECRET`   | Secret for JWT signing         |
| `OPENAI_API_KEY` | Your OpenAI API key          |

### Client (`client/.env`)

| Variable       | Description                    |
| -------------- | ------------------------------ |
| `VITE_API_URL` | Backend URL (default: `/api`)  |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint            | Description       |
| ------ | ------------------- | ----------------- |
| POST   | `/api/auth/register`| Create account    |
| POST   | `/api/auth/login`   | Login             |
| GET    | `/api/auth/me`      | Get current user  |

### Interview
| Method | Endpoint                       | Description              |
| ------ | ------------------------------ | ------------------------ |
| POST   | `/api/interview/start`         | Start session + generate questions |
| POST   | `/api/interview/:id/submit`    | Submit answers for evaluation |
| GET    | `/api/interview/sessions`      | List user sessions       |
| GET    | `/api/interview/dashboard`     | Dashboard stats          |
| GET    | `/api/interview/:id`           | Get session details      |

---

## ☁️ Deployment

### Frontend → Vercel

1. Push `client/` to a Git repo
2. Import in [Vercel](https://vercel.com)
3. Set `VITE_API_URL` to your deployed backend URL
4. Build command: `npm run build` · Output: `dist`

### Backend → Render

1. Push `server/` to a Git repo
2. Create a new Web Service on [Render](https://render.com)
3. Set environment variables in Render dashboard
4. Start command: `npm start`

---

## 📄 License

MIT © 2026
