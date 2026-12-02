import os
import json

from groq import Groq
from dotenv import load_dotenv


load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def analyze_job(text: str):

    prompt = f"""
Analyze the following job description.

Extract the following information:

1. Job Title
2. Required Skills
3. Experience Required
4. Education Required
5. Responsibilities

Return ONLY valid JSON in this format:

{{
    "job_title": "",
    "required_skills": [],
    "experience_required": "",
    "education_required": "",
    "responsibilities": []
}}

Rules:
- Do not invent information.
- Only extract information present or clearly implied in the job description.
- required_skills must contain individual skill names.
- responsibilities must be a list.
- Return JSON only.

Job Description:
{text}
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