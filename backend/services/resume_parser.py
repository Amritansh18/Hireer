import re
from pathlib import Path
import fitz
from docx import Document

SKILL_VOCABULARY = {
    "python", "java", "c++", "javascript", "typescript", "sql", "mysql",
    "postgresql", "mongodb", "fastapi", "flask", "django", "react", "node.js",
    "express", "api", "apis", "rest api", "git", "github", "docker", "aws", "azure",
    "machine learning", "deep learning", "natural language processing", "nlp",
    "generative ai", "llm", "langchain", "tensorflow", "pytorch", "scikit-learn",
    "pandas", "numpy", "data analysis", "statistics", "html", "css",
    "streamlit", "power bi", "excel", "linux", "communication"
}

def extract_text(filename: str, content: bytes) -> str:
    suffix = Path(filename).suffix.lower()
    if suffix == ".pdf":
        with fitz.open(stream=content, filetype="pdf") as doc:
            text = "\n".join(page.get_text() for page in doc)
    elif suffix == ".docx":
        import io
        doc = Document(io.BytesIO(content))
        text = "\n".join(p.text for p in doc.paragraphs)
        for table in doc.tables:
            for row in table.rows:
                text += "\n" + " ".join(cell.text for cell in row.cells)
    elif suffix == ".txt":
        text = content.decode("utf-8", errors="ignore")
    else:
        raise ValueError("Unsupported file. Upload PDF, DOCX or TXT.")
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        raise ValueError("No readable text found. The file may be scanned; OCR is not included.")
    return text

def extract_skills(text: str) -> list[str]:
    normalized = text.lower()
    found = []
    for skill in sorted(SKILL_VOCABULARY):
        if re.search(r"(?<![a-z0-9+#.])" + re.escape(skill) + r"(?![a-z0-9+#.])", normalized):
            found.append(skill)
    return found

def guess_contact(text: str, filename: str):
    email_match = re.search(r"[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}", text, re.I)
    # Name is user-editable in the UI; filename is a safe fallback, not identity inference.
    name = Path(filename).stem.replace("_", " ").replace("-", " ").strip() or "Candidate"
    return name[:200], email_match.group(0) if email_match else ""
