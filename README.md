# 📄 AI-Powered PDF Chatbot

A lightweight AI chatbot that allows users to upload PDF documents and ask questions based on their content.
It extracts text from PDFs and uses **Google Gemini AI** to generate context-aware answers.

---

## ✨ Key Features

* 📤 Upload multiple PDF files
* 📚 Extract and store PDF text automatically
* 💬 Chat with PDFs using natural language
* 🤖 AI-powered responses (Google Gemini)
* 🔄 Reset session support
* ⚡ FastAPI backend (simple REST API)
* 🎯 Clean web UI (HTML, CSS, JavaScript)

---

## 🧠 How It Works

### 1. Upload PDFs

* User uploads PDF files from the frontend
* Backend saves files locally (`uploads/`)
* Text is extracted using **PyMuPDF**

### 2. Store Context

* Extracted text is stored in memory
* All PDFs are merged into a single context

### 3. Ask Questions

* User sends a question from chat UI
* Backend combines:

  * PDF content (context)
  * User question

### 4. AI Response

* Prompt is sent to **Gemini API**
* Model generates an answer strictly based on PDF content

### 5. Display Result

* Response is returned to frontend
* Shown in chat interface

---

## 🏗️ Tech Stack

**Backend**

* FastAPI
* PyMuPDF (fitz)
* Google Gemini API
* Python dotenv

**Frontend**

* HTML
* CSS
* JavaScript (Vanilla)

---

## 📁 Project Structure

```
project/
│
├── backend/
│   ├── main.py
│   ├── uploads/
│   └── .env
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
└── README.md
```

---

## ⚙️ Setup Instructions

### 1. Clone repository

```bash
git clone https://github.com/your-username/pdf-chatbot.git
cd pdf-chatbot
```

### 2. Install backend dependencies

```bash
cd backend
pip install fastapi uvicorn pymupdf python-dotenv google-genai
```

### 3. Add environment variables

Create a `.env` file:

```
GEMINI_API_KEY=your_api_key_here
```

### 4. Run backend server

```bash
uvicorn main:app --reload
```

Server runs at:

```
http://127.0.0.1:8000
```

### 5. Run frontend

Open:

```
frontend/index.html
```

or use Live Server.

---

## 🔌 API Endpoints

### 📤 Upload PDF

```
POST /upload-pdf
```

**Form Data:**

* file: PDF file

**Response:**

```json
{
  "filename": "file.pdf",
  "status": "uploaded successfully",
  "total_pdfs": 2
}
```

---

### 💬 Chat API

```
POST /chat?question=your_question
```

**Response:**

```json
{
  "question": "What is this document about?",
  "answer": "AI-generated response based on PDF content"
}
```

---

### 🔄 Reset Session (optional)

```
POST /reset
```

Clears all uploaded PDF data from memory.

---

## ⚠️ Limitations

* Data stored in memory (resets on backend restart)
* No authentication system
* Large PDFs may hit token limits
* Basic context-based retrieval (no vector DB yet)

---

## 🚀 Future Improvements

* Semantic search using embeddings (FAISS / Chroma)
* Multi-user session support
* Cloud deployment (Render / AWS)
* Page-level citations in answers
* Streaming responses (ChatGPT-like UX)

---

## 👨‍💻 Author

Built as a freelance project using FastAPI + Gemini AI.

---

## 📌 License

For educational/demo purposes only.
