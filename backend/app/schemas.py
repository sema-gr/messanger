from typing import Generic, List, TypeVar
from pydantic import BaseModel, EmailStr

T = TypeVar("T")

class BaseResponse(BaseModel, Generic[T]):
    status: str
    data: T

class UserOut(BaseModel):
    id: int
    username: str
    email: EmailStr

    class Config:
        from_attributes = True

class ResponseItem(BaseModel):
    status: str
    data: UserOut

class ResponseModel(BaseModel):
    data: List[ResponseItem]

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    data: str

class UserDetailResponse(BaseModel):
    id: int
    username: str
    email: EmailStr

    model_config = {"from_attributes": True}
