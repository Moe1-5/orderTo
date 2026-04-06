import uuid
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Response, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.schemas import UserCreate, UserResponse
from app.config import SECRET_KEY

router = APIRouter()

SESSION_COOKIE_NAME = "orderto_session"
SESSION_DURATION = 86400

sessions = {}


def create_session(user_id: str) -> str:
    session_id = str(uuid.uuid4())
    sessions[session_id] = {
        "user_id": user_id,
        "expires": (datetime.now() + timedelta(seconds=SESSION_DURATION)).isoformat(),
    }
    return session_id


def validate_session(session_id: str) -> dict:
    if session_id not in sessions:
        return None
    session_data = sessions[session_id]
    expires = datetime.fromisoformat(session_data["expires"])
    if expires < datetime.now():
        del sessions[session_id]
        return None
    return session_data


@router.post("/signup", response_model=UserResponse)
def signup(user: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.username == user.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")

    db_user = User(username=user.username, password=user.password, role=user.role)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@router.post("/login")
def login(
    username: str, password: str, response: Response, db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.username == username).first()
    if not user or user.password != password:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    session_id = create_session(str(user.id))
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=session_id,
        max_age=SESSION_DURATION,
        httponly=True,
        samesite="lax",
    )
    return {"id": str(user.id), "username": user.username, "role": user.role}


@router.post("/logout")
def logout(response: Response, request: Request):
    session_id = request.cookies.get(SESSION_COOKIE_NAME)
    if session_id and session_id in sessions:
        del sessions[session_id]
    response.delete_cookie(key=SESSION_COOKIE_NAME)
    return {"message": "Logged out"}


@router.get("/me")
def get_current_user(request: Request, db: Session = Depends(get_db)):
    session_id = request.cookies.get(SESSION_COOKIE_NAME)
    if not session_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    session_data = validate_session(session_id)
    if not session_data:
        raise HTTPException(status_code=401, detail="Session expired")

    user = db.query(User).filter(User.id == session_data["user_id"]).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    return {"id": str(user.id), "username": user.username, "role": user.role}
