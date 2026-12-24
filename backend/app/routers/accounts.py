from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from .. import auth, models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/auth", tags=["auth"])


def token_for(user):
    return {"access_token": auth.create_token(user.id), "user": user}


@router.post("/register", response_model=schemas.Token, status_code=201)
def register(body: schemas.Register, db: Session = Depends(get_db)):
    if len(body.password.encode()) > 72:
        raise HTTPException(422, "Password is too long")
    user = models.User(name=body.name, email=body.email.lower(), phone=body.phone,
                       password_hash=auth.hash_password(body.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, "Email already registered")
    return token_for(user)


@router.post("/login", response_model=schemas.Token)
def login(body: schemas.Login, db: Session = Depends(get_db)):
    user = db.scalar(select(models.User).where(models.User.email == body.email.lower()))
    if not user or not auth.verify_password(body.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    return token_for(user)


@router.get("/me", response_model=schemas.UserOut)
def me(user=Depends(auth.current_user)):
    return user
