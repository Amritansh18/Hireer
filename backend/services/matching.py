from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from .resume_parser import extract_skills

def score_resume(resume_text: str, job_description: str, required_skills: list[str] | None = None):
    required_skills = required_skills or extract_skills(job_description)
    corpus = [resume_text, job_description]
    try:
        matrix = TfidfVectorizer(stop_words="english", ngram_range=(1, 2)).fit_transform(corpus)
        semantic_score = float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0]) * 100
    except ValueError:
        semantic_score = 0.0

    resume_skills = set(extract_skills(resume_text))
    required = {s.lower().strip() for s in required_skills if s.strip()}
    skill_score = (len(resume_skills & required) / len(required) * 100) if required else 0.0
    # Explainable weighted heuristic; this is not a trained hiring model.
    overall = 0.6 * semantic_score + 0.4 * skill_score
    return {
        "match_score": round(overall, 2),
        "semantic_score": round(semantic_score, 2),
        "skill_score": round(skill_score, 2),
        "matched_skills": sorted(resume_skills & required),
        "missing_skills": sorted(required - resume_skills),
        "resume_skills": sorted(resume_skills),
    }
