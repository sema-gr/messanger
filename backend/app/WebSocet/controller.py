import os
import uuid
import base64
import json
from fastapi import HTTPException, WebSocket
from sqlalchemy.orm import Session
from starlette.websockets import WebSocketDisconnect
from . import service
from .manager import manager

UPLOAD_DIR = os.path.join(os.getcwd(), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

async def websocket_personal_controller(
    websocket: WebSocket, sender_id: int, recipient_id: int, db: Session
):
    await manager.connect(sender_id, websocket)
    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)
            msg_type = payload.get("type")

            if msg_type == "text":
                text = payload.get("text", "")
                if text.strip():
                    msg = service.send_text_message(db, sender_id, recipient_id, text)

                    await websocket.send_json({
                        "id": msg.id,
                        "sender": "me",
                        "type": "text",
                        "text": msg.text,
                        "sender_id": msg.sender_id,
                        "created_at": msg.created_at.isoformat()
                    })

                    if recipient_id != sender_id:
                        await manager.send_to_user(recipient_id, {
                            "id": msg.id,
                            "sender": "other",
                            "type": "text",
                            "text": msg.text,
                            "sender_id": sender_id,
                            "created_at": msg.created_at.isoformat()
                        })

            elif msg_type == "file":
                filename = payload.get("filename")
                data_b64 = payload.get("data")
                content_type = payload.get("content_type", "application/octet-stream")
                if filename and data_b64:
                    file_bytes = base64.b64decode(data_b64)
                    ext = os.path.splitext(filename)[1]
                    server_name = f"{uuid.uuid4().hex}{ext}"
                    file_path = os.path.join(UPLOAD_DIR, server_name)

                    os.makedirs(UPLOAD_DIR, exist_ok=True)
                    with open(file_path, "wb") as f:
                        f.write(file_bytes)

                    f_model = service.send_file_message(
                        db, sender_id, recipient_id, filename, content_type, server_name
                    )

                    await websocket.send_json({
                        "id": f_model.id,
                        "sender": "me",
                        "type": "file",
                        "filename": filename,
                        "filepath": f"/uploads/{server_name}",
                        "sender_id": sender_id,
                        "created_at": f_model.created_at.isoformat()
                    })

                    if recipient_id != sender_id:
                        await manager.send_to_user(recipient_id, {
                            "id": f_model.id,
                            "sender": "other",
                            "type": "file",
                            "filename": filename,
                            "filepath": f"/uploads/{server_name}",
                            "sender_id": sender_id,
                            "created_at": f_model.created_at.isoformat()
                        })

    except WebSocketDisconnect:
        manager.disconnect(sender_id)


def get_messages_controller(user_id: int, recipient_id: int, db):
    messages = service.get_messages(db, user_id, recipient_id)
    result = []

    for m in messages:
        if hasattr(m, "text") and m.text: 
            result.append({
                "id": m.id,
                "sender": "me" if m.sender_id == user_id else "other",
                "type": "text",
                "text": m.text,
                "sender_id": m.sender_id,
                "created_at": m.created_at.isoformat(),
            })
        elif hasattr(m, "filename"):
            result.append({
                "id": m.id,
                "sender": "me" if m.sender_id == user_id else "other",
                "type": "file",
                "filename": m.filename,
                "filepath": f"/uploads/{m.filepath}",
                "sender_id": m.sender_id,
                "created_at": m.created_at.isoformat(),
            })
    return result

def update_message_controller(db: Session, message_id: int, new_text: str, user_id: int):
    msg = service.update_message(db, message_id, new_text, user_id)
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found or not your message")
    return msg

def delete_message_controller(db: Session, message_id: int, user_id: int):
    success = service.delete_message(db, message_id, user_id)
    if not success:
        raise HTTPException(status_code=404, detail="Message not found or not your message")
    return {"status": "deleted"}