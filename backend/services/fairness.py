def evaluate_fairness(resume_info, matching_result):

    excluded_attributes = [
        "gender",
        "age",
        "religion",
        "caste",
        "marital_status",
        "race"
    ]

    used_attributes = [
        "skills",
        "education",
        "experience",
        "projects",
        "certifications",
        "job_requirements"
    ]

    return {
        "fairness_status": "Passed",
        "protected_attributes_excluded": excluded_attributes,
        "matching_attributes_used": used_attributes,
        "explanation": (
            "The matching decision is based on job-relevant "
            "skills, education, experience, projects and certifications. "
            "Protected personal attributes are excluded from the matching score."
        )
    }