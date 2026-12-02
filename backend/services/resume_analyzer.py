import os
import json

from groq import Groq
from dotenv import load_dotenv


load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def analyze_resume(text: str):

    prompt = f"""
Analyze the following resume and extract structured information.

Return ONLY valid JSON.
Do not return markdown.
Do not return explanations.
Do not use ```json.
Do not use ** anywhere in the JSON values.

The JSON MUST follow EXACTLY this structure:

{{
    "name": "string",

    "skills": [
        "skill 1",
        "skill 2"
    ],

    "education": [
        {{
            "institution": "string",
            "degree": "string",
            "years": "string",
            "percentage": "string",
            "details": "string"
        }}
    ],

    "experience": [
        {{
            "company": "string",
            "role": "string",
            "duration": "string",
            "details": [
                "responsibility or achievement 1",
                "responsibility or achievement 2"
            ]
        }}
    ],

    "projects": [
        {{
            "name": "string",
            "technologies": [
                "technology 1",
                "technology 2"
            ],
            "description": "string"
        }}
    ],

    "certifications": [
        {{
            "title": "string",
            "date": "string"
        }}
    ]
}}

IMPORTANT RULES:

1. "skills" MUST be an array of strings.

2. "education" MUST be an array of objects.
   Each education object MUST contain:
   - institution
   - degree
   - years
   - percentage
   - details

3. "experience" MUST be an array of objects.
   Each experience object MUST contain:
   - company
   - role
   - duration
   - details

4. "details" inside experience MUST be an array of strings.

5. "projects" MUST be an array of objects.
   Each project object MUST contain:
   - name
   - technologies
   - description

6. "technologies" MUST be an array of strings.

7. "certifications" MUST be an array of objects.
   Each certification object MUST contain:
   - title
   - date

8. If information is not available, use an empty string "".

9. Never convert education, experience, projects or certifications into plain strings.

10. Keep the information faithful to the resume.

11. Do not invent qualifications, companies, projects, certifications,
    technologies, percentages, dates or achievements.

12. Preserve the actual wording and information from the resume as much
    as possible.

13. Do not add markdown formatting such as **bold**, bullets or headings
    inside JSON values.

Resume:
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

    result = result.strip()

    # Remove accidental markdown code fences
    if result.startswith("```json"):
        result = result[7:]

    elif result.startswith("```"):
        result = result[3:]

    if result.endswith("```"):
        result = result[:-3]

    result = result.strip()

    # Remove accidental markdown bold formatting
    result = result.replace("**", "")

    try:
        return json.loads(result)

    except json.JSONDecodeError as e:
        print("Invalid JSON returned by Groq:")
        print(result)
        raise e