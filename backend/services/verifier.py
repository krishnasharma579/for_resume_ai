import json
import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

def verify_skill(skill, score, total_questions):

    percentage = (score / total_questions) * 100

    if percentage >= 80:
        status = "Verified"
    elif percentage >= 50:
        status = "Partially Verified"
    else:
        status = "Not Verified"

    return {
        "skill": skill,
        "score": score,
        "total_questions": total_questions,
        "percentage": round(percentage, 2),
        "status": status
    }


def generate_skill_questions(skill):

    prompt = f"""
    Create 5 technical assessment questions to verify a candidate's
    knowledge of {skill}.

    The questions should test practical understanding, not just definitions.

    Return ONLY valid JSON in this format:

    {{
        "skill": "{skill}",
        "questions": [
            {{
                "question": "",
                "expected_answer": ""
            }}
        ]
    }}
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


def evaluate_skill_answers(skill, questions, answers):

    prompt = f"""
    Evaluate a candidate's answers for a {skill} technical assessment.

    Skill:
    {skill}

    Questions:
    {questions}

    Candidate Answers:
    {answers}

    Evaluate each answer based on technical correctness and understanding.

    Return ONLY valid JSON in this format:

    {{
        "skill": "{skill}",
        "results": [
            {{
                "question": "",
                "answer": "",
                "correct": true,
                "score": 0,
                "feedback": ""
            }}
        ],
        "total_score": 0,
        "total_questions": 0
    }}

    Scoring:
    - Fully correct answer = 1
    - Incorrect or substantially wrong answer = 0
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