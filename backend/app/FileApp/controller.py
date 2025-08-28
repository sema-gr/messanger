from fastapi import File, Form, HTTPException, UploadFile
from fastapi.params import Depends
from sqlalchemy.orm import Session
from app.core.deps import get_db
from .service import save_file, read_file, remove_file, rename_file

def upload_file_controller(db: Session, file: UploadFile, sender_id: int, recipient_id: int):
    return save_file(db, file, sender_id, recipient_id)

def download_file_controller(db: Session, file_id: int):
    return read_file(db, file_id)

def delete_file_controller(db: Session, file_id: int):
    file = remove_file(db, file_id)
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    return {"status": "deleted"}

def update_file_controller(
    file_id: int,
    new_name: str = Form(...),
    new_file: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    return rename_file(db, file_id, new_name, new_file)