import os
from fastapi import APIRouter, Depends, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.core.deps import get_db
from .controller import upload_file_controller, delete_file_controller, update_file_controller

UPLOAD_DIR = "/app/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

router = APIRouter(prefix="/files", tags=["files"])

@router.post("/")
def upload_file(
    file: UploadFile = File(...),
    sender_id: int = Form(...),
    recipient_id: int = Form(...),
    db: Session = Depends(get_db)
):
    return upload_file_controller(db, file, sender_id, recipient_id)

@router.get("/{filename}")
def get_uploaded_file(filename: str):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        return {"error": "File not found"}
    return FileResponse(file_path)

@router.delete("/{file_id}")
def delete_file(file_id: int, db: Session = Depends(get_db)):
    return delete_file_controller(db, file_id)

@router.put("/{file_id}")
def update_file_endpoint(
    file_id: int,
    new_name: str = Form(...),
    new_file: UploadFile | None = File(None),
    db: Session = Depends(get_db)
):
    return update_file_controller(file_id, new_name, new_file, db)