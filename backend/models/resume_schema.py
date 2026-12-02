from pydantic import BaseModel, Field
from typing import List


class Education(BaseModel):
    institution: str = ""
    degree: str = ""
    years: str = ""
    percentage: str = ""
    details: str = ""


class Experience(BaseModel):
    company: str = ""
    role: str = ""
    duration: str = ""
    details: List[str] = Field(default_factory=list)


class Project(BaseModel):
    name: str = ""
    technologies: List[str] = Field(default_factory=list)
    description: str = ""


class Certification(BaseModel):
    title: str = ""
    date: str = ""


class ResumeInfo(BaseModel):
    name: str = ""
    skills: List[str] = Field(default_factory=list)
    education: List[Education] = Field(default_factory=list)
    experience: List[Experience] = Field(default_factory=list)
    projects: List[Project] = Field(default_factory=list)
    certifications: List[Certification] = Field(default_factory=list)