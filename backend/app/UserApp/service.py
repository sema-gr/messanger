from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from ..models import User
from .. import schemas
from . import repository
from ..core.security import get_password_hash, verify_password, create_access_token

def register_user(db: Session, data: schemas.UserCreate):
    if repository.get_user_by_username(db, data.username):
        raise HTTPException(status_code=400, detail="Username already taken")
    if repository.get_user_by_email(db, data.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed = get_password_hash(data.password)
    user = repository.create_user(db, data, hashed)
    return user

def authenticate_user(db: Session, data: schemas.UserLogin) -> str:
    user = repository.get_user_by_username(db, data.username)
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    return create_access_token(subject=user.username)

def get_me(db: Session, current_user: User) -> User:
    user = repository.get_user_by_id(db, current_user.id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user

def get_all_users(db: Session):
    return repository.get_all_users(db)
