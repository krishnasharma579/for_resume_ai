import os
from pydantic import BaseModel

from fastapi.middleware.cors import CORSMiddleware
from services.resume_parser import extract_text
from services.resume_analyzer import analyze_resume
from services.job_analyzer import analyze_job
from services.matcher import match_skills
from services.skill_gap import detect_skill_gap
from services.verifier import (
    verify_skill, 
    generate_skill_questions,
    evaluate_skill_answers,
)
from services.skill_profile import create_skill_profile
from models.resume_schema import ResumeInfo
from models.job_schema import JobInfo
from services.semantic_matcher import semantic_match
from services.explainer import explain_match
from services.fairness import evaluate_fairness
from services.security import (
    validate_resume_file,
    generate_secure_filename
)
from supabase_client import supabase
from models.auth_schema import UserRegister, UserLogin, AuthResponse
from services.auth import verify_token
from fastapi import FastAPI, UploadFile, File, Depends

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

verified_skills = []

class MatchingRequest(BaseModel):
    resume_id: str
    job_id: str

class VerificationRequest(BaseModel):
    skill: str
    score: int
    total_questions: int

class AnswerEvaluationRequest(BaseModel):
    skill: str
    questions: list[str]
    answers: list[str]

class StartVerificationRequest(BaseModel):
    skills: list[str]

class SkillProfileRequest(BaseModel):
    resume_skills: list[str]
    verification_results: list[dict]

class JobRequest(BaseModel):
    job_description: str

@app.post("/register", response_model=AuthResponse)
def register_user(data: UserRegister):

    try:
        response = supabase.auth.sign_up({
            "email": data.email,
            "password": data.password
        })

        if response.user:
            supabase.table("profiles").insert({
                "id": response.user.id,
                "email": response.user.email
            }).execute()

        return AuthResponse(
            message="User registered successfully",
            access_token=response.session.access_token if response.session else None,
            refresh_token=response.session.refresh_token if response.session else None
        )

    except Exception as e:
        return AuthResponse(
            message=str(e),
            access_token=None,
            refresh_token=None
        )

@app.post("/login", response_model=AuthResponse)
def login_user(data: UserLogin):

    try:
        response = supabase.auth.sign_in_with_password({
            "email": data.email,
            "password": data.password
        })

        return AuthResponse(
            message="Login successful",
            access_token=response.session.access_token if response.session else None,
            refresh_token=response.session.refresh_token if response.session else None
        )

    except Exception as e:
        return AuthResponse(
            message=str(e),
            access_token=None,
            refresh_token=None
        )

@app.get("/me")
def get_current_user(payload: dict = Depends(verify_token)):

    return {
        "message": "Authenticated user",
        "user_id": payload.get("sub"),
        "email": payload.get("email")
    }

@app.get("/")
def home():
    return{
        "message": "Resume AI API is running"
    }

@app.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...), payload: dict = Depends(verify_token)):

    upload_folder = "uploads"

    os.makedirs(upload_folder, exist_ok=True)

    content = await file.read()

    # file_path = os.path.join(upload_folder, file.filename)

    validation = validate_resume_file(
        file.filename,
        len(content)
    )

    if not validation["valid"]:
        return {
            "message": validation["message"]
        }

    secure_filename = generate_secure_filename(file.filename)
    file_path = os.path.join(
        upload_folder,
        secure_filename
    )

    with open(file_path, "wb") as f:
        f.write(content)

    text = extract_text(file_path)
    resume_data = analyze_resume(text)

    resume_info = ResumeInfo(**resume_data)

    supabase.table("resumes").insert({
        "user_id": payload.get("sub"),
        "original_filename": file.filename,
        "secure_filename": secure_filename,
        "resume_text": text,
        "resume_data": resume_info.model_dump()
    }).execute()

    return{
        "message": "Resume processed successfully",
        "filename": file.filename,
        "resume_info": resume_info.model_dump()
    }

@app.get("/my-resumes")
async def get_my_resumes(
    payload: dict = Depends(verify_token)
):
    user_id = payload.get("sub")

    response = (
        supabase
        .table("resumes")
        .select("id, original_filename, secure_filename, resume_data, created_at")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )

    return {
        "message": "User resumes fetched successfully",
        "resumes": response.data
    }

@app.get("/my-resumes/{resume_id}")
async def get_resume(
    resume_id: str,
    payload: dict = Depends(verify_token)
):
    user_id = payload.get("sub")

    response = (
        supabase
        .table("resumes")
        .select("*")
        .eq("id", resume_id)
        .eq("user_id", user_id)
        .single()
        .execute()
    )

    if not response.data:
        return {
            "message": "Resume not found"
        }

    return {
        "message": "Resume fetched successfully",
        "resume": response.data
    }

@app.delete("/my-resumes/{resume_id}")
async def delete_resume(
    resume_id: str,
    payload: dict = Depends(verify_token)
):
    user_id = payload.get("sub")

    response = (
        supabase
        .table("resumes")
        .select("secure_filename")
        .eq("id", resume_id)
        .eq("user_id", user_id)
        .single()
        .execute()
    )

    if not response.data:
        return {
            "message": "Resume not found"
        }

    secure_filename = response.data["secure_filename"]

    file_path = os.path.join(
        "uploads",
        secure_filename
    )

    if os.path.exists(file_path):
        os.remove(file_path)

    supabase \
        .table("resumes") \
        .delete() \
        .eq("id", resume_id) \
        .eq("user_id", user_id) \
        .execute()

    return {
        "message": "Resume deleted successfully"
    }

@app.post("/analyze-job")
async def analyze_job_description(data: JobRequest, payload: dict = Depends(verify_token)):
    job_data = analyze_job(data.job_description)

    job_info = JobInfo(**job_data)

    supabase.table("jobs").insert({
        "user_id": payload.get("sub"),
        "job_description": data.job_description,
        "job_data": job_info.model_dump()
    }).execute()


    return {
        "message": "Job description analyzed successfully",
        "job_info": job_info.model_dump()
    }

@app.get("/my-jobs")
async def get_my_jobs(
    payload: dict = Depends(verify_token)
):
    user_id = payload.get("sub")

    response = (
        supabase
        .table("jobs")
        .select("id, job_description, job_data, created_at")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )

    return {
        "message": "User jobs fetched successfully",
        "jobs": response.data
    }

@app.get("/my-jobs/{job_id}")
async def get_job(
    job_id: str,
    payload: dict = Depends(verify_token)
):
    user_id = payload.get("sub")

    response = (
        supabase
        .table("jobs")
        .select("*")
        .eq("id", job_id)
        .eq("user_id", user_id)
        .single()
        .execute()
    )

    if not response.data:
        return {
            "message": "Job not found"
        }

    return {
        "message": "Job fetched successfully",
        "job": response.data
    }

@app.delete("/my-jobs/{job_id}")
async def delete_job(
    job_id: str,
    payload: dict = Depends(verify_token)
):
    user_id = payload.get("sub")

    response = (
        supabase
        .table("jobs")
        .delete()
        .eq("id", job_id)
        .eq("user_id", user_id)
        .execute()
    )

    return {
        "message": "Job deleted successfully"
    }

@app.post("/match-resume")
async def match_resume(data: MatchingRequest, payload: dict = Depends(verify_token)):

    user_id = payload.get("sub")
    
    resume_check = (
        supabase
        .table("resumes")
        .select("id")
        .eq("id", data.resume_id)
        .eq("user_id", user_id)
        .execute()
    )

    if not resume_check.data:
        return {
            "message": "Resume not found or access denied"
        }

    job_check = (
        supabase
        .table("jobs")
        .select("id")
        .eq("id", data.job_id)
        .eq("user_id", user_id)
        .execute()
    )

    if not job_check.data:
        return {
            "message": "Job not found or access denied"
        }

    resume_response = (
        supabase
        .table("resumes")
        .select("resume_data")
        .eq("id", data.resume_id)
        .eq("user_id", user_id)
        .single()
        .execute()
    )

    resume_data = resume_response.data["resume_data"]
    resume_skills = resume_data.get("skills", [])

    job_response = (
        supabase
        .table("jobs")
        .select("job_data")
        .eq("id", data.job_id)
        .eq("user_id", user_id)
        .single()
        .execute()
    )

    job_data = job_response.data["job_data"]

    required_skills = job_data.get("required_skills", [])
    
    result = match_skills(
        resume_skills,
        required_skills
    )

    semantic_result = semantic_match(
        resume_skills,
        required_skills
    )

    gap_result = detect_skill_gap(
        result["missing_skills"],
        resume_skills
    )

    explanation = explain_match(
        resume_skills=resume_skills,
        required_skills=required_skills,
        matched_skills=result["matched_skills"],
        missing_skills=result["missing_skills"],
        semantic_matches=semantic_result,
        match_percentage=result["match_percentage"]
    )

    fairness_result = evaluate_fairness(
        resume_info={},
        matching_result=result
    )

    supabase.table("matching_results").insert({
        "user_id": payload.get("sub"),
        "resume_id": data.resume_id,
        "job_id": data.job_id,
        "matched_skills": result["matched_skills"],
        "missing_skills": result["missing_skills"],
        "verified_matches": result["verified_matches"],
        "unverified_matches": result["unverified_matches"],
        "match_percentage": result["match_percentage"],
        "skill_gap": gap_result,
        "explanation": explanation,
        "fairness": fairness_result
    }).execute()

    return {
        "message": "Resume matched successfully",
        "matching_result": result,
        "semantic_matching": semantic_result,
        "skill_gap": gap_result,
        "explanation": explanation,
        "fairness": fairness_result
    }

@app.post("/analyze-and-match")
async def analyze_and_match(
    resume_file: UploadFile = File(...),
    job_description: str = "",
    payload: dict = Depends(verify_token)
):
    upload_folder = "uploads"
    os.makedirs(upload_folder, exist_ok=True)

    file_path = os.path.join(upload_folder, resume_file.filename)

    with open(file_path, "wb") as f:
        content = await resume_file.read()
        f.write(content)

    resume_text = extract_text(file_path)

    resume_info = analyze_resume(resume_text)

    job_info = analyze_job(job_description)

    matching_result = match_skills(
        resume_info["skills"],
        job_info["required_skills"],
        verified_skills
    )

    skill_gap = detect_skill_gap(
        matching_result["missing_skills"],
        resume_info["skills"]
    )

    return {
        "resume_info": resume_info,
        "job_info": job_info,
        "matching_result": matching_result,
        "skill_gap": skill_gap
    }

@app.post("/verify-skill")
async def verify_candidate_skill(data: VerificationRequest, payload: dict = Depends(verify_token)):
    result = verify_skill(
        data.skill,
        data.score,
        data.total_questions
    )

    return {
        "message": "Skill verification completed",
        "verification_result": result
    }

@app.get("/generate-assessment/{skill}")
async def generate_assessment(skill: str, payload: dict = Depends(verify_token)):
    questions = generate_skill_questions(skill)

    return {
        "message": "Assessment generated successfully",
        "assessment": questions
    }

@app.post("/evaluate-assessment")
async def evaluate_assessment(data: AnswerEvaluationRequest, payload: dict = Depends(verify_token)):
    evaluation = evaluate_skill_answers(
        data.skill,
        data.questions,
        data.answers
    )

    verification = verify_skill(
        data.skill,
        evaluation["total_score"],
        evaluation["total_questions"]
    )

    return {
        "message": "Assessment evaluated successfully",
        "evaluation": evaluation,
        "verification": verification
    }

@app.post("/start-verification")
async def start_verification(data: StartVerificationRequest, payload: dict = Depends(verify_token)):
    available_skills = []

    for skill in data.skills:
        available_skills.append({
            "skill": skill,
            "status": "Not Verified"
        })

    return {
        "message": "Skills ready for verification",
        "skills": available_skills
    }

@app.post("/resume-skills-for-verification")
async def resume_skills_for_verification(
    file: UploadFile = File(...)
):
    upload_folder = "uploads"
    os.makedirs(upload_folder, exist_ok=True)

    file_path = os.path.join(
        upload_folder,
        file.filename
    )

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    #resume se text extract
    resume_text = extract_text(file_path)

    #resume analyze
    resume_info = analyze_resume(resume_text)

    skills = resume_info["skills"] 

    verification_skills = []

    for skill in skills:
        verification_skills.append({
            "skill": skill,
            "status": "Not Verified"
        })

    return {
        "message": "resume skills ready for verification",
        "name": resume_info["name"],
        "skills": verification_skills
    }

@app.post("/skill-profile")
async def skill_profile(data: SkillProfileRequest):

    global verified_skills

    profile = create_skill_profile(
        data.resume_skills,
        data.verification_results
    )

    verified_skills = [
        item["skill"]
        for item in profile
        if item["verification_status"] == "Verified"
    ]

    return {
        "message": "Skill profile created successfully",
        "skill_profile": profile
    }

