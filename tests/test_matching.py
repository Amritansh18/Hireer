from backend.services.matching import score_resume

def test_matching_detects_required_skills():
    result = score_resume(
        "I build Python APIs using FastAPI and SQL. I studied machine learning.",
        "We need Python, APIs, SQL and machine learning.",
        ["python", "apis", "sql", "machine learning"],
    )
    assert result["skill_score"] == 100.0
    assert result["match_score"] > 0
    assert "python" in result["matched_skills"]

def test_empty_required_skills_does_not_crash():
    result = score_resume("Some resume text", "Some job text", [])
    assert 0 <= result["match_score"] <= 100
