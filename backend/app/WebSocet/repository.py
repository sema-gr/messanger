from datetime import datetime
from sqlalchemy import and_, or_
from sqlalchemy.orm import Session
from app.models import Message, File

def get_messages_between(db: Session, user1: int, user2: int):
    text_msgs = db.query(Message).filter(
        or_(
            and_(Message.sender_id == user1, Message.recipient_id == user2),
            and_(Message.sender_id == user2, Message.recipient_id == user1),
        )
    ).all()

    file_msgs = db.query(File).filter(
        or_(
            and_(File.sender_id == user1, File.recipient_id == user2),
            and_(File.sender_id == user2, File.recipient_id == user1),
        )
    ).all()

    combined = sorted([*text_msgs, *file_msgs], key=lambda m: m.created_at)
    return combined

def create_message(db: Session, sender_id: int, recipient_id: int, text: str):
    new_msg = Message(
        sender_id=sender_id,
        recipient_id=recipient_id,
        text=text,
        created_at=datetime.utcnow()
    )
    db.add(new_msg)
    db.commit()
    db.refresh(new_msg)
    return new_msg

def get_messages(db: Session, user_id: int, recipient_id: int):
    return db.query(Message).filter(
        ((Message.sender_id == user_id) & (Message.recipient_id == recipient_id)) |
        ((Message.sender_id == recipient_id) & (Message.recipient_id == user_id))
    ).order_by(Message.created_at).all()

def update_message(db: Session, message_id: int, new_text: str, user_id: int):
    msg = db.query(Message).filter(Message.id == message_id, Message.sender_id == user_id).first()
    if msg:
        msg.text = new_text
        db.commit()
        db.refresh(msg)
    return msg

def delete_message(db: Session, message_id: int, user_id: int):
    msg = db.query(Message).filter(Message.id == message_id, Message.sender_id == user_id).first()
    if msg:
        db.delete(msg)
        db.commit()
    return msg

def create_file_message(db, sender_id, recipient_id, filename, content_type, filepath):
    file = File(sender_id=sender_id, recipient_id=recipient_id, filename=filename, content_type=content_type, filepath=filepath)
    db.add(file)
    db.commit()
    db.refresh(file)
    return file