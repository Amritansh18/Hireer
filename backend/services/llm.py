import os
import requests

def generate_candidate_insight(candidate_text: str, job_description: str, match: dict) -> str:
    api_key = os.getenv("LLM_API_KEY", "").strip()
    base_url = os.getenv("LLM_BASE_URL", "http://localhost:11434/v1").rstrip("/")
    model = os.getenv("LLM_MODEL", "llama3.1")
    if not api_key and "localhost" not in base_url and "127.0.0.1" not in base_url:
        return "LLM is not configured. Add LLM_API_KEY and LLM_BASE_URL to your .env file."
    prompt = f"""You are assisting a human recruiter. Do not make a hiring decision or infer protected traits.
Based only on the supplied resume text and job description, provide:
1. Evidence-based strengths (quote or point to resume evidence).
2. Skills to verify or gaps.
3. Three role-relevant interview questions.
4. A short uncertainty note.
Do not invent facts. Treat the match score as an approximate screening aid.

JOB DESCRIPTION:
{job_description[:5000]}

RESUME:
{candidate_text[:7000]}

MATCH DETAILS:
{match}
"""
    headers = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    try:
        response = requests.post(
            f"{base_url}/chat/completions",
            headers=headers,
            json={"model": model, "messages": [{"role": "user", "content": prompt}], "temperature": 0.2},
            timeout=60,
        )
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]
    except Exception as exc:
        return f"LLM request failed: {type(exc).__name__}: {exc}. Check your endpoint, model and API key."
