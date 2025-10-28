from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import re

from app.database import get_db, init_db
from app.models import User, Project, Tag
from app.schemas import (
    UserRegister, UserLogin, UserResponse, TokenResponse,
    ProjectCreate, ProjectUpdate, ProjectResponse
)
from app.auth import (
    get_password_hash, verify_password, create_access_token,
    get_current_user, require_role
)

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.post("/api/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(email_pattern, user_data.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email format"
        )
    
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        email=user_data.email,
        password_hash=hashed_password,
        role="Browser"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token = create_access_token(data={"sub": new_user.email})
    
    return {
        "token": access_token,
        "user": new_user
    }

@app.post("/api/login", response_model=TokenResponse)
def login(user_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_data.email).first()
    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    access_token = create_access_token(data={"sub": user.email})
    
    return {
        "token": access_token,
        "user": user
    }

@app.get("/api/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@app.get("/api/projects", response_model=List[ProjectResponse])
def get_projects(
    search: Optional[str] = None,
    tag: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Project)
    
    if search:
        query = query.filter(
            (Project.title.ilike(f"%{search}%")) |
            (Project.tags.any(Tag.name.ilike(f"%{search}%")))
        )
    
    if tag:
        query = query.filter(Project.tags.any(Tag.name.ilike(f"%{tag}%")))
    
    projects = query.all()
    return projects

@app.get("/api/projects/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    return project

@app.post("/api/projects", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    project_data: ProjectCreate,
    current_user: User = Depends(require_role(["Uploader", "Admin"])),
    db: Session = Depends(get_db)
):
    new_project = Project(
        title=project_data.title,
        summary=project_data.summary,
        cover_image_url=project_data.cover_image_url,
        details=project_data.details,
        authors=project_data.authors,
        demo_url=project_data.demo_url,
        repo_url=project_data.repo_url,
        user_id=current_user.id
    )
    
    if project_data.tags:
        for tag_name in project_data.tags:
            tag = db.query(Tag).filter(Tag.name == tag_name).first()
            if not tag:
                tag = Tag(name=tag_name)
                db.add(tag)
            new_project.tags.append(tag)
    
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    
    return new_project

@app.put("/api/projects/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    if project.user_id != current_user.id and current_user.role != "Admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this project"
        )
    
    if project_data.title is not None:
        project.title = project_data.title
    if project_data.summary is not None:
        project.summary = project_data.summary
    if project_data.cover_image_url is not None:
        project.cover_image_url = project_data.cover_image_url
    if project_data.details is not None:
        project.details = project_data.details
    if project_data.authors is not None:
        project.authors = project_data.authors
    if project_data.demo_url is not None:
        project.demo_url = project_data.demo_url
    if project_data.repo_url is not None:
        project.repo_url = project_data.repo_url
    
    if project_data.tags is not None:
        project.tags.clear()
        for tag_name in project_data.tags:
            tag = db.query(Tag).filter(Tag.name == tag_name).first()
            if not tag:
                tag = Tag(name=tag_name)
                db.add(tag)
            project.tags.append(tag)
    
    db.commit()
    db.refresh(project)
    
    return project

@app.delete("/api/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    if project.user_id != current_user.id and current_user.role != "Admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this project"
        )
    
    db.delete(project)
    db.commit()
    
    return None
