import os
import shutil
import uuid
from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session
from .repository import create_file, get_file, delete_file, update_file

UPLOAD_DIR = os.path.join(os.getcwd(), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

def save_file(upload_file: UploadFile) -> str:
    ext = os.path.splitext(upload_file.filename)[1]
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_name)

    with open(file_path, "wb") as f:
        f.write(upload_file.file.read())

    return unique_name

def read_file(db, file_id: int):
    file_record = get_file(db, file_id)
    if not file_record:
        return None

    file_path = file_record.filepath
    if not os.path.exists(file_path):
        return None

    with open(file_path, "rb") as f:
        data = f.read()

    return {
        "filename": file_record.filename,
        "content_type": file_record.content_type,
        "data": data
    }

def remove_file(db, file_id: int):
    return delete_file(db, file_id)

def rename_file(db: Session, file_id: int, new_name: str, new_file: UploadFile | None = None):
    print("=== Отримали запит на оновлення ===")
    print("new_name:", new_name)
    print("new_file:", new_file.filename if new_file else None)

    file_record = get_file(db, file_id)
    if not file_record:
        raise HTTPException(status_code=404, detail="File not found")

    filepath = None
    if new_file:
        ext = os.path.splitext(new_file.filename)[1]
        unique_name = f"{uuid.uuid4().hex}{ext}"
        new_path = os.path.join(UPLOAD_DIR, unique_name)

        new_file.file.seek(0)
        with open(new_path, "wb") as f:
            shutil.copyfileobj(new_file.file, f)

        filepath = unique_name

    updated_file = update_file(db, file_record, new_name, filepath)
    return {
        "id": updated_file.id,
        "filename": updated_file.filename,
        "filepath": f"/uploads/{updated_file.filepath}"
    }