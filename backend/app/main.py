from fastapi import FastAPI, UploadFile, File
import os
from dotenv import load_dotenv
import fitz  # PyMuPDF
from google import genai

all_texts = []

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


def extract_text_from_pdf(file_path: str):
    doc = fitz.open(file_path)
    text = ""

    for page in doc:
        text += page.get_text()

    return text


@app.get("/")
def home():
    return {"message": "PDF Chatbot Backend Running"}


@app.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    content = await file.read()

    with open(file_path, "wb") as f:
        f.write(content)

    text = extract_text_from_pdf(file_path)

    all_texts.append(text)

    print("TOTAL PDFS:", len(all_texts))

    return {
        "filename": file.filename,
        "status": "uploaded successfully",
        "total_pdfs": len(all_texts)
    }


@app.post("/chat")
async def chat(question: str):
    try:
        context = "\n\n".join(all_texts)

        print("TOTAL PDFS:", len(all_texts))
        print("PDF LENGTH:", len(context))

        if not context or len(context.strip()) < 10:
            return {"error": "No PDFs uploaded."}
        
        

        prompt = f"""
You are an AI PDF assistant.

Rules:
- Answer only from the uploaded PDF content.
- If the answer is not present in the PDF, say:
  "This information is not available in the uploaded document."
- Give clear and detailed answers.
- If the user asks for a summary, provide a detailed summary.

PDF Content:
{context[:10000]}

Question:
{question}
"""
        
        

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        return {
            "question": question,
            "answer": response.text
        }

    except Exception as e:
        return {
            "error": str(e)
        }
    

