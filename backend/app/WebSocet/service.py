from sqlalchemy.orm import Session
from app.models import Message
from . import repository

def get_messages(db: Session, user_id: int, recipient_id: int):
    return repository.get_messages_between(db, user_id, recipient_id)

def send_text_message(db: Session, sender_id: int, recipient_id: int, text: str):
    return repository.create_message(db, sender_id, recipient_id, text)

def send_file_message(db, sender_id, recipient_id, filename, content_type, filepath):
    return repository.create_file_message(db, sender_id, recipient_id, filename, content_type, filepath)

def send_text_message(db, sender_id: int, recipient_id: int, text: str):
    message = repository.create_message(db, sender_id, recipient_id, text)
    return message

def delete_message(db: Session, message_id: int, user_id: int):
    return repository.delete_message(db, message_id, user_id)

def update_message(db: Session, message_id: int, new_text: str, user_id: int):
    msg = db.query(Message).filter(Message.id == message_id, Message.sender_id == user_id).first()
    if msg:
        msg.text = new_text
        db.commit()
        db.refresh(msg)
    return msg