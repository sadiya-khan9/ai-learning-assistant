# AI Learning Assistant

An AI-powered study platform built with the MERN stack. Upload a PDF, then chat with it, generate summaries, create flashcards, and take auto-generated quizzes, all powered by Google Gemini.

![Dashboard](docs/screenshots/dashboard.png)

## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [How It Works](#how-it-works)
- [Data Models](#data-models)
- [Future Improvements](#future-improvements)

## Features

- **Authentication**: register, log in, update profile, change password (JWT + bcrypt)
- **Document management**: upload PDFs (up to 10 MB by default), list and delete them
- **Chat with your document**: ask questions answered from the most relevant parts of the PDF, with saved chat history
- **AI summaries and concept explanations**: summarize a document or get a simple explanation of any concept in it
- **Flashcards**: AI-generated cards with difficulty levels, review tracking, and starring
- **Quizzes**: AI-generated 4-option multiple-choice quizzes with explanations, scoring, and a results page
- **Dashboard**: documents, flashcard sets, quizzes, average score, starred cards, and recent activity

## Screenshots

> Place your images in `docs/screenshots/` using the file names below.

### Authentication

| Login | Register |
| :---: | :---: |
| ![Login](docs/screenshots/login.png) | ![Register](docs/screenshots/register.png) |

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Documents

| Document list / upload | Document detail |
| :---: | :---: |
| ![Documents](docs/screenshots/documents.png) | ![Document detail](docs/screenshots/document-detail.png) |

### AI Features

| Chat with document | AI tools (summary / explain) |
| :---: | :---: |
| ![Chat](docs/screenshots/chat.png) | ![AI tools](docs/screenshots/ai-tools.png) |

### Flashcards

| Flashcard sets | Study mode |
| :---: | :---: |
| ![Flashcard sets](docs/screenshots/flashcard-sets.png) | ![Flashcard study](docs/screenshots/flashcard-study.png) |

### Quizzes

| Taking a quiz | Results |
| :---: | :---: |
| ![Quiz](docs/screenshots/quiz-take.png) | ![Quiz results](docs/screenshots/quiz-results.png) |

### Profile

![Profile](docs/screenshots/profile.png)

## Tech Stack

**Frontend**

- React 19, Vite
- Tailwind CSS 4
- React Router 7
- Axios, React Hot Toast
- React Markdown, remark-gfm, React Syntax Highlighter
- Lucide React icons

**Backend**

- Node.js, Express 5
- MongoDB with Mongoose
- JWT authentication, bcryptjs
- Multer (file uploads), pdf-parse (text extraction)
- express-validator

**AI**

- Google Gemini (`gemini-2.5-flash-lite`) via `@google/genai`

## Project Structure

```
CapstoneProject_ready/
├── backend/
│   ├── config/          # MongoDB connection, Multer upload config
│   ├── controllers/     # auth, document, ai, flashcard, quiz, progress
│   ├── middleware/      # JWT auth guard, error handler
│   ├── models/          # User, Document, Flashcard, Quiz, ChatHistory
│   ├── routes/          # Express routers
│   ├── utils/           # pdfParser, textChunker, geminiService
│   ├── uploads/         # Uploaded PDFs (created at runtime)
│   └── server.js        # Entry point
└── frontend/
    └── ai-learning-assistant/
        └── src/
            ├── components/   # layout, auth, common
            ├── context/      # AuthContext
            ├── pages/        # Auth, Dashboard, Documents, Flashcards, Quizzes, Profile
            ├── services/     # API service wrappers
            └── utils/        # axios instance, API paths
```

## Getting Started

### Prerequisites

- Node.js 18 or later
- A MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd CapstoneProject_ready
```

### 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env     # then fill in your values (see below)
npm run dev              # http://localhost:8000
```

### 3. Set up the frontend

In a second terminal:

```bash
cd frontend/ai-learning-assistant
npm install
npm run dev              # http://localhost:5173
```

Open <http://localhost:5173>, create an account, and upload a PDF.

> The frontend expects the API at `http://localhost:8000`. To change it, edit `BASE_URL` in `frontend/ai-learning-assistant/src/utils/apiPaths.js`.

## Environment Variables

Create `backend/.env`:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Backend port | `8000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster/db` |
| `JWT_SECRET` | Secret used to sign tokens | a long random string |
| `JWT_EXPIRE` | Token lifetime | `7d` |
| `NODE_ENV` | Environment | `development` |
| `MAX_FILE_SIZE` | Max upload size in bytes | `10485760` |
| `GEMINI_API_KEY` | Google Gemini API key | `your_gemini_api_key` |

Never commit your real `.env` file.

## API Reference

All routes except register and login require the header `Authorization: Bearer <token>`.

### Auth: `/api/auth`

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/register` | Create an account |
| POST | `/login` | Log in and receive a JWT |
| GET | `/profile` | Get current user |
| PUT | `/profile` | Update profile |
| POST | `/change-password` | Change password |

### Documents: `/api/documents`

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/upload` | Upload a PDF (`multipart/form-data`, field `file`) |
| GET | `/` | List your documents |
| GET | `/:id` | Get one document |
| DELETE | `/:id` | Delete a document |

### AI: `/api/ai`

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/generate-flashcards` | Generate flashcards for a document |
| POST | `/generate-quiz` | Generate a quiz for a document |
| POST | `/generate-summary` | Summarize a document |
| POST | `/chat` | Ask a question about a document |
| POST | `/explain-concept` | Explain a concept from a document |
| GET | `/chat-history/:documentId` | Get saved chat messages |

### Flashcards: `/api/flashcards`

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | All flashcard sets |
| GET | `/:documentId` | Flashcards for a document |
| POST | `/:cardId/review` | Mark a card as reviewed |
| PUT | `/:cardId/star` | Star or unstar a card |
| DELETE | `/:id` | Delete a flashcard set |

### Quizzes: `/api/quizzes`

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/:documentId` | Quizzes for a document |
| GET | `/quiz/:id` | Get one quiz |
| POST | `/:id/submit` | Submit answers |
| GET | `/:id/results` | Get results |
| DELETE | `/:id` | Delete a quiz |

### Progress: `/api/progress`

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/dashboard` | Learning stats and recent activity |

## How It Works

1. **Upload**: a PDF is saved with Multer and a `Document` record is created with status `processing`.
2. **Processing**: in the background, text is extracted with `pdf-parse` and split into overlapping chunks (about 500 words with 50 overlap). The status becomes `ready` (or `failed`).
3. **Chat**: the question is matched against the stored chunks, and the most relevant ones are sent to Gemini as context along with the question.
4. **Flashcards and quizzes**: the document text is sent to Gemini with a structured prompt, and the JSON response is validated and saved.
5. **Dashboard**: the progress controller aggregates counts, scores, recent activity, and a study streak (consecutive days with a quiz, flashcard review, or document view).

## Data Models

- **User**: username, email, hashed password, profile image
- **Document**: title, file info, extracted text, chunks, status, last accessed
- **Flashcard**: one set per user and document, with cards (question, answer, difficulty, review count, starred)
- **Quiz**: questions (4 options, correct answer, explanation), user answers, score, completion time
- **ChatHistory**: messages per user and document, with the chunks used for each answer

## Future Improvements

- Dedicated daily activity log for more precise study-streak tracking
- Semantic (embedding-based) retrieval for chat instead of keyword matching
- Support for DOCX and text files
- Spaced-repetition scheduling for flashcards
- Restrict CORS to the frontend origin for production
- Automated tests and CI

## License

This project was built as a capstone project for educational purposes.