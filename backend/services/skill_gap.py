import os
import json
import re

from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def detect_skill_gap(missing_skills, resume_skills):

    if not missing_skills:
        return []

    prompt = f"""
You are an AI career skill-gap analyzer.

Analyze the candidate's missing skills using their existing skills.

Candidate's existing skills:
{json.dumps(resume_skills)}

Missing skills required by the job:
{json.dumps(missing_skills)}

For each missing skill:

1. Explain why it is a skill gap.
2. Identify related existing skills if relevant.
3. Give a practical learning recommendation.
4. Give 3 to 5 specific topics to learn.

Return ONLY valid JSON.
Do not return markdown.
Do not return explanations outside JSON.
Do not use ```json.
Do not use ```.

The JSON MUST follow EXACTLY this format:

{{
    "skill_gaps": [
        {{
            "skill": "",
            "status": "Missing",
            "related_existing_skills": [],
            "gap_explanation": "",
            "recommendation": "",
            "learning_topics": []
        }}
    ]
}}

Rules:

1. "skill_gaps" MUST be an array.

2. Each item MUST contain:
   - skill
   - status
   - related_existing_skills
   - gap_explanation
   - recommendation
   - learning_topics

3. "skill" must be one of the missing skills.

4. "status" must always be "Missing".

5. "related_existing_skills" MUST be an array of strings.

6. "learning_topics" MUST be an array of 3 to 5 strings.

7. Do not invent skills.

8. Keep the explanation directly related to the missing skill.

9. Keep recommendations practical and job-oriented.

10. Return valid JSON only.

Missing skills:
{json.dumps(missing_skills)}
"""

    try:

        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0,
            max_tokens=2000
        )

        result = response.choices[0].message.content

        if not result:
            print("Skill gap AI returned empty response.")
            return []

        result = result.strip()

        # Remove markdown code fences if model adds them
        result = re.sub(
            r"^```json\s*",
            "",
            result,
            flags=re.IGNORECASE
        )

        result = re.sub(
            r"^```\s*",
            "",
            result
        )

        result = re.sub(
            r"\s*```$",
            "",
            result
        )

        result = result.strip()

        # First attempt: direct JSON parsing
        try:

            parsed = json.loads(result)

        except json.JSONDecodeError:

            # Second attempt:
            # Extract JSON object from any surrounding text
            start = result.find("{")
            end = result.rfind("}")

            if start == -1 or end == -1 or end <= start:
                print("Invalid JSON returned by skill gap AI.")
                print("AI Response:", result)
                return []

            json_text = result[start:end + 1]

            try:

                parsed = json.loads(json_text)

            except json.JSONDecodeError as e:

                print("Skill gap JSON parsing failed:", str(e))
                print("AI Response:", result)

                return []

        skill_gaps = parsed.get("skill_gaps", [])

        if not isinstance(skill_gaps, list):
            return []

        cleaned_gaps = []

        for gap in skill_gaps:

            if not isinstance(gap, dict):
                continue

            skill = gap.get("skill", "")

            if not skill:
                continue

            related_existing_skills = gap.get(
                "related_existing_skills",
                []
            )

            learning_topics = gap.get(
                "learning_topics",
                []
            )

            if not isinstance(related_existing_skills, list):
                related_existing_skills = []

            if not isinstance(learning_topics, list):
                learning_topics = []

            cleaned_gaps.append({
                "skill": str(skill),
                "status": "Missing",
                "related_existing_skills": [
                    str(item)
                    for item in related_existing_skills
                ],
                "gap_explanation": str(
                    gap.get("gap_explanation", "")
                ),
                "recommendation": str(
                    gap.get("recommendation", "")
                ),
                "learning_topics": [
                    str(item)
                    for item in learning_topics
                ]
            })

        return cleaned_gaps

    except Exception as e:

        print("Skill gap analysis error:", str(e))

        return []