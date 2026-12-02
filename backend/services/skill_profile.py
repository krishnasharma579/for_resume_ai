def create_skill_profile(resume_skills, verification_results):
    verified_map = {}

    for result in verification_results:
        verified_map[result["skill"].lower().strip()] = result

    skill_profile = []

    for skill in resume_skills:
        result = verified_map.get(skill.lower().strip())

        if result:
            skill_profile.append({
                "skill": skill,
                "claimed": True,
                "verification_status": result["status"],
                "score": result["percentage"]
            })
        else:
            skill_profile.append({
                "skill": skill,
                "claimed": True,
                "verification_status": "Not Verified",
                "score": None
            })

    return skill_profile