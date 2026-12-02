import os
import json

from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

def explain_match(
    resume_skills,
    required_skills,
    matched_skills,
    missing_skills,
    semantic_matches,
    match_percentage
):
    prompt = f"""
    You are an explainable AI system for resume-job matching.

    Analyze the matching result and explain clearly why the candidate
    received the given match percentage.

    Candidate Skills:
    {resume_skills}

    Required Job Skills:
    {required_skills}

    Matched Skills:
    {matched_skills}

    Missing Skills:
    {missing_skills}

    Semantic Matches:
    {semantic_matches}

    Match Percentage:
    {match_percentage}%

    Return ONLY valid JSON in this format:

    {{
        "match_score": 0,
        "summary": "",
        "matched_reasons": [],
        "missing_reasons": [],
        "semantic_reasons": [],
        "overall_explanation": ""
    }}

    Rules:

    1. Do not invent candidate experience or skills.
    2. Explain only using the provided information.
    3. Clearly distinguish exact matches from semantic matches.
    4. Do not treat semantic similarity as skill verification.
    5. Mention the main reasons for the score.
    """

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0
    )

    result = response.choices[0].message.content

    return json.loads(result)