from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.connection import get_db
from app.schemas.schemas import (
    TokenResponse,
    UserCreate,
    UserLogin,
    UserResponse,
)
from app.services import auth_service

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"],
)


@router.post(
    "/signup",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
)
def signup(user_in: UserCreate, db: Session = Depends(get_db)):
    """Registers a new user (PHC/CHC staff or higher officials).

    Validates input data, hashes passwords, and saves user details.
    """
    return auth_service.register_user(db=db, user_in=user_in)


@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Authenticate user and obtain JWT token",
)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    """Authenticates a user via email/phone and password.

    Returns a JWT access token and basic user details.
    """
    return auth_service.authenticate_user(db=db, login_in=login_in)


@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get current user profile",
)
def get_me(
    current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Retrieves the profile details of the currently logged-in user.

    Uses JWT bearer token for authentication.
    """
    return auth_service.get_user_profile(db=db, user_id=current_user["user_id"])


@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    summary="Logout user (prototype)",
)
def logout(current_user: dict = Depends(get_current_user)):
    """Logs out the user and invalidates the session (prototype)."""
    return {"message": "Successfully logged out"}
