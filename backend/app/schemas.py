from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserRegister(BaseModel):
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    role: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    token: str
    user: UserResponse

class TagBase(BaseModel):
    name: str

class TagResponse(TagBase):
    id: int
    
    class Config:
        from_attributes = True

class ProjectCreate(BaseModel):
    title: str
    summary: Optional[str] = None
    cover_image_url: Optional[str] = None
    details: Optional[str] = None
    authors: Optional[str] = None
    demo_url: Optional[str] = None
    repo_url: Optional[str] = None
    tags: Optional[List[str]] = []

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    cover_image_url: Optional[str] = None
    details: Optional[str] = None
    authors: Optional[str] = None
    demo_url: Optional[str] = None
    repo_url: Optional[str] = None
    tags: Optional[List[str]] = None

class ProjectResponse(BaseModel):
    id: int
    title: str
    summary: Optional[str]
    cover_image_url: Optional[str]
    details: Optional[str]
    authors: Optional[str]
    demo_url: Optional[str]
    repo_url: Optional[str]
    created_at: datetime
    user_id: int
    creator: UserResponse
    tags: List[TagResponse]
    
    class Config:
        from_attributes = True
