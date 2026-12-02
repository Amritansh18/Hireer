from fastapi import FastAPI, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from .database import Base, engine, get_db
from . import models, schemas
from .services.resume_parser import extract_text, extract_skills, guess_contact
from .services.matching import score_resume
from .services.llm import generate_candidate_insight

Base.metadata.create_all(bind=engine)
app = FastAPI(title="Hireer API", version="1.0.0",
              description="Recruitment intelligence demo: transparent matching + human review.")

@app.get("/")
def root():
    return {"message": "Hireer API is running", "docs": "/docs"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/jobs", response_model=schemas.JobOut)
def create_job(payload: schemas.JobCreate, db: Session = Depends(get_db)):
    job = models.Job(title=payload.title, description=payload.description,
                     required_skills=", ".join(payload.required_skills))
    db.add(job); db.commit(); db.refresh(job)
    return job

@app.get("/jobs", response_model=list[schemas.JobOut])
def list_jobs(db: Session = Depends(get_db)):
    return db.query(models.Job).order_by(desc(models.Job.created_at)).all()

@app.get("/jobs/{job_id}", response_model=schemas.JobOut)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job: raise HTTPException(404, "Job not found")
    return job

@app.post("/jobs/{job_id}/candidates", response_model=schemas.CandidateOut)
async def upload_candidate(job_id: int, file: UploadFile = File(...),
                           candidate_name: str = Form(""),
                           db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job: raise HTTPException(404, "Job not found")
    if not file.filename: raise HTTPException(400, "Filename is required")
    try:
        content = await file.read()
        text = extract_text(file.filename, content)
    except ValueError as exc:
        raise HTTPException(400, str(exc))
    except Exception:
        raise HTTPException(400, "Could not read this file.")
    fallback_name, email = guess_contact(text, file.filename)
    name = candidate_name.strip()[:200] or fallback_name
    required = [s.strip() for s in job.required_skills.split(",") if s.strip()]
    result = score_resume(text, job.description, required)
    candidate = models.Candidate(
        name=name, email=email, filename=file.filename[:255], resume_text=text,
        extracted_skills=", ".join(result["resume_skills"]), job_id=job_id,
        match_score=result["match_score"], skill_score=result["skill_score"])
    db.add(candidate); db.commit(); db.refresh(candidate)
    return candidate

@app.get("/jobs/{job_id}/candidates", response_model=list[schemas.CandidateOut])
def list_candidates(job_id: int, db: Session = Depends(get_db)):
    if not db.query(models.Job).filter(models.Job.id == job_id).first():
        raise HTTPException(404, "Job not found")
    return db.query(models.Candidate).filter(models.Candidate.job_id == job_id).order_by(
        desc(models.Candidate.match_score)).all()

@app.get("/candidates/{candidate_id}/analysis")
def candidate_analysis(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate: raise HTTPException(404, "Candidate not found")
    job = candidate.job
    required = [s.strip() for s in job.required_skills.split(",") if s.strip()]
    match = score_resume(candidate.resume_text, job.description, required)
    return {"candidate": {"id": candidate.id, "name": candidate.name},
            "match": match, "note": "Advisory score only. A human must review the original resume."}

@app.post("/candidates/{candidate_id}/insight")
def candidate_insight(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate: raise HTTPException(404, "Candidate not found")
    job = candidate.job
    required = [s.strip() for s in job.required_skills.split(",") if s.strip()]
    match = score_resume(candidate.resume_text, job.description, required)
    insight = generate_candidate_insight(candidate.resume_text, job.description, match)
    return {"candidate_id": candidate.id, "insight": insight}
