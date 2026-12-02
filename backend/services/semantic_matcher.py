from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity


model = SentenceTransformer("all-MiniLM-L6-v2")


def semantic_match(
    resume_skills,
    required_skills,
    threshold=0.70
):

    if not resume_skills or not required_skills:
        return {
            "semantic_matches": [],
            "semantic_missing": []
        }

    resume_embeddings = model.encode(resume_skills)
    required_embeddings = model.encode(required_skills)

    similarity_matrix = cosine_similarity(
        required_embeddings,
        resume_embeddings
    )

    semantic_matches = []
    semantic_missing = []

    for i, required_skill in enumerate(required_skills):

        best_index = similarity_matrix[i].argmax()
        best_score = similarity_matrix[i][best_index]

        matched_resume_skill = resume_skills[best_index]

        if best_score >= threshold:

            semantic_matches.append({
                "required_skill": required_skill,
                "matched_resume_skill": matched_resume_skill,
                "similarity": round(float(best_score), 2)
            })

        else:

            semantic_missing.append({
                "skill": required_skill,
                "best_match": matched_resume_skill,
                "similarity": round(float(best_score), 2)
            })

    return {
        "semantic_matches": semantic_matches,
        "semantic_missing": semantic_missing
    } 