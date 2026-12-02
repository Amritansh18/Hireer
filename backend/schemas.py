from pydantic import BaseModel, Field

class JobCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    description: str = Field(min_length=20)
    required_skills: list[str] = []

class JobOut(BaseModel):
    id: int
    title: str
    description: str
    required_skills: str
    class Config:
        from_attributes = True

class CandidateOut(BaseModel):
    id: int
    name: str
    email: str
    filename: str
    extracted_skills: str
    job_id: int
    match_score: float
    skill_score: float
    class Config:
        from_attributes = True
