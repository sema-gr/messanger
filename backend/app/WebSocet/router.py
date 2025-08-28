from fastapi import APIRouter, WebSocket, Depends
from sqlalchemy.orm import Session
from app.core.deps import get_current_user, get_db
from app.models import User
from .controller import websocket_personal_controller, get_messages_controller, update_message_controller, delete_message_controller

router = APIRouter()

@router.websocket("/ws/{sender_id}/{recipient_id}")
async def websocket_personal(websocket: WebSocket, sender_id: int, recipient_id: int, db: Session = Depends(get_db)):
    await websocket_personal_controller(websocket, sender_id, recipient_id, db)

@router.get("/messages/{user_id}/{recipient_id}")
def get_messages(user_id: int, recipient_id: int, db: Session = Depends(get_db)):
    return get_messages_controller(user_id, recipient_id, db)

@router.put("/messages/{message_id}")
def update_message(
    message_id: int,
    new_text: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return update_message_controller(db, message_id, new_text, current_user.id)

@router.delete("/messages/{message_id}")
def delete_message(message_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return delete_message_controller(db, message_id, current_user.id)