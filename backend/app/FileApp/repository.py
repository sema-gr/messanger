import os
from sqlalchemy.orm import Session
from app.models import File

UPLOAD_DIR = os.path.join(os.getcwd(), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

def create_file(db: Session, filename: str, filepath: str, content_type: str, sender_id: int, recipient_id: int):
    file = File(
        filename=filename,
        filepath=filepath,
        content_type=content_type,
        sender_id=sender_id,
        recipient_id=recipient_id
    )
    db.add(file)
    db.commit()
    db.refresh(file)
    return file

def get_file(db: Session, file_id: int):
    return db.query(File).filter(File.id == file_id).first()

def delete_file(db, file_id: int):
    file_record = get_file(db, file_id)
    if not file_record:
        return None
    db.delete(file_record)
    db.commit()
    return file_record

def update_file(db: Session, file_record: File, filename: str, filepath: str | None = None) -> File:
    file_record.filename = filename
    if filepath:
        file_record.filepath = filepath
    db.commit()
    db.refresh(file_record)
    return file_record