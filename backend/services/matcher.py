from services.semantic_matcher import semantic_match

def match_skills(resume_skills, required_skills, verified_skills=None):

    matched_skills = []
    missing_skills = []
    verified_matches = []
    unverified_matches = []
    semantic_matches = []

    if verified_skills is None:
        verified_skills = []

    verified_skills_lower = [
        skill.lower().strip()
        for skill in verified_skills
    ]

    resume_skills_lower = [
        skill.lower().strip()
        for skill in resume_skills
    ]

    for skill in required_skills:

        skill_clean = skill.lower().strip()

        if skill_clean in resume_skills_lower:

            matched_skills.append(skill)

            if skill_clean in verified_skills_lower:
                verified_matches.append(skill)
            else:
                unverified_matches.append(skill)

        else:
            missing_skills.append(skill)

    semantic_result = semantic_match(
        resume_skills,
        missing_skills
    )

    for item in semantic_result["semantic_matches"]:
        required_skill = item["required_skill"]

        if required_skill in missing_skills:
            missing_skills.remove(required_skill)

        matched_skills.append(required_skill)
        semantic_matches.append(item)

    total_required = len(required_skills)
    total_matched = len(matched_skills)

    if total_required > 0:
        match_percentage = (total_matched / total_required) * 100
    else:
        match_percentage = 0

    return {
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "verified_matches": verified_matches,
        "unverified_matches": unverified_matches,
        "match_percentage": round(match_percentage, 2)
    }