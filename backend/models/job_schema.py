from pydantic import BaseModel
from typing import List


class JobInfo(BaseModel):
    job_title: str = ""
    required_skills: List[str] = []
    experience_required: str = ""
    education_required: str = ""
    responsibilities: List[str] = []