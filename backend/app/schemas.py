from pydantic import BaseModel, EmailStr, constr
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

class CommentUser(BaseModel):
    id: int
    email: str
    
    class Config:
        from_attributes = True

class CommentCreate(BaseModel):
    content: constr(min_length=1, max_length=1000)

class CommentResponse(BaseModel):
    id: int
    project_id: int
    content: str
    created_at: datetime
    updated_at: datetime
    user: CommentUser
    like_count: int
    liked_by_me: bool
    
    class Config:
        from_attributes = True

class CommentLikeResponse(BaseModel):
    like_count: int
    liked_by_me: bool
