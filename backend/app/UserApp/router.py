from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..models import User
from ..core.deps import get_current_user, get_db
from ..schemas import UserCreate, UserLogin, BaseResponse, UserDetailResponse
from .controller import handle_register, handle_login, handle_get_me, handle_get_all_users

router = APIRouter(prefix="/auth", tags=["Auth"])
router_user = APIRouter(prefix="/users", tags=["Users"])

@router_user.get("/me", response_model=BaseResponse[UserDetailResponse])
def me(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user = handle_get_me(db, current_user)
    return BaseResponse(status="success", data=user)

@router_user.get("/", response_model=List[UserDetailResponse])
def get_users(db: Session = Depends(get_db)):
    return handle_get_all_users(db)

@router.post("/register", response_model=BaseResponse[str])
def register(payload: UserCreate, db: Session = Depends(get_db)):
    token = handle_register(db, payload)
    return BaseResponse(status="success", data=token)

@router.post("/login", response_model=BaseResponse[str])
def login(payload: UserLogin, db: Session = Depends(get_db)):
    token = handle_login(db, payload)
    return BaseResponse(status="success", data=token)
