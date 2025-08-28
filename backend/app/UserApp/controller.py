from sqlalchemy.orm import Session
from typing import List
from app.models import User
from .. import schemas
from . import service

def handle_register(db: Session, payload: schemas.UserCreate) -> str:
    user = service.register_user(db, payload)
    token = service.create_access_token({"sub": user.username})
    return token

def handle_login(db: Session, payload: schemas.UserLogin) -> str:
    token = service.authenticate_user(db, payload)
    return token

def handle_get_me(db: Session, current_user: User) -> User:
    user = service.get_me(db, current_user)
    return user

def handle_get_all_users(db: Session) -> List[schemas.UserOut]:
    users = service.get_all_users(db)
    return [schemas.UserOut.from_orm(u) for u in users]
