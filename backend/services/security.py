import os
import uuid


ALLOWED_EXTENSIONS = {".pdf", ".docx"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


def validate_resume_file(filename, file_size):

    extension = os.path.splitext(filename)[1].lower()

    if extension not in ALLOWED_EXTENSIONS:
        return {
            "valid": False,
            "message": "Only PDF and DOCX files are allowed."
        }

    if file_size > MAX_FILE_SIZE:
        return {
            "valid": False,
            "message": "File size must not exceed 5 MB."
        }

    return {
        "valid": True,
        "message": "File is valid."
    }


def generate_secure_filename(filename):

    extension = os.path.splitext(filename)[1].lower()

    return f"{uuid.uuid4().hex}{extension}"