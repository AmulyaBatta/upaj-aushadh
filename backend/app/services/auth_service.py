import random
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core import security
from app.core.security import create_access_token, hash_password, verify_password
from app.models.models import User
from app.schemas.schemas import TokenResponse, UserCreate, UserLogin, UserResponse

# In-memory OTP store for prototyping
# Structure: {phone: {"otp": str, "expires_at": datetime}}
otp_store: Dict[str, Dict[str, Any]] = {}


# ==============================================================================
# USER LOOKUP FUNCTIONS
# ==============================================================================

def get_user_by_email(db: Session, email: str) -> Optional[User]:
    """Looks up a user by email in the database."""
    return db.query(User).filter(User.email == email).first()


def get_user_by_phone(db: Session, phone: str) -> Optional[User]:
    """Looks up a user by phone number in the database."""
    return db.query(User).filter(User.phone_number == phone).first()


def get_user_by_id(db: Session, user_id: int) -> Optional[User]:
    """Looks up a user by user_id in the database."""
    return db.query(User).filter(User.id == user_id).first()


# ==============================================================================
# HELPER FUNCTIONS
# ==============================================================================

def email_exists(db: Session, email: str) -> bool:
    """Checks if email is already taken."""
    return get_user_by_email(db, email) is not None


def phone_exists(db: Session, phone: str) -> bool:
    """Checks if phone number is already taken."""
    return get_user_by_phone(db, phone) is not None


def generate_otp() -> str:
    """Generates a random 6-digit OTP string."""
    return f"{random.randint(100000, 999999)}"


# ==============================================================================
# CORE AUTH SERVICES
# ==============================================================================

def register_user(db: Session, user_in: UserCreate) -> User:
    """Validates email/phone uniqueness, hashes password and saves new User."""
    if email_exists(db, user_in.email):
        print(f"[WARNING] Registration Failed: Duplicate email {user_in.email}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )
    if phone_exists(db, user_in.phone_number):
        print(f"[WARNING] Registration Failed: Duplicate phone {user_in.phone_number}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number already registered",
        )

    hashed = hash_password(user_in.password)
    db_user = User(
        name=user_in.name,
        email=user_in.email,
        phone_number=user_in.phone_number,
        password_hash=hashed,
        role=user_in.role,
        facility_id=user_in.facility_id,
        preferred_language="English",
        is_active=True,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    print(f"[INFO] User Registered: {db_user.name} ({db_user.role})")
    return db_user


def authenticate_user(db: Session, login_in: UserLogin) -> TokenResponse:
    """Authenticates user via email/phone and password, returning JWT access token."""
    user = None
    if login_in.email:
        user = get_user_by_email(db, login_in.email)
    elif login_in.phone_number:
        user = get_user_by_phone(db, login_in.phone_number)

    if not user:
        print("[WARNING] Login Failed: User not found")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    if not verify_password(login_in.password, user.password_hash):
        print(f"[WARNING] Login Failed: Invalid password for user {user.id}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid password",
        )

    # Generate JWT Token using security module
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "role": user.role}
    )

    user_resp = UserResponse.model_validate(user)
    print(f"[INFO] User Login Success: {user.name} ({user.role})")
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=user_resp,
    )


def login_email(db: Session, email: str, password: str) -> dict:
    """Service helper for email+password login returning a flat dictionary."""
    user = get_user_by_email(db, email)
    if not user:
        print(f"[WARNING] Login Failed: Email {email} not found")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if not verify_password(password, user.password_hash):
        print(f"[WARNING] Login Failed: Invalid password for email {email}")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid password")

    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "role": user.role}
    )
    print(f"[INFO] User Login Success: {user.name} ({user.role})")
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id,
        "role": user.role,
        "name": user.name,
        "language": user.preferred_language,
    }


def send_otp(phone: str) -> dict:
    """Simulates sending a 6-digit OTP code to the provided phone number."""
    otp = generate_otp()
    expiry = datetime.now(timezone.utc) + timedelta(minutes=5)
    otp_store[phone] = {"otp": otp, "expires_at": expiry}
    print(f"[INFO] OTP Sent: {otp} to {phone}")
    # Return OTP for testing convenience in prototype mode
    return {"message": f"OTP sent to {phone}", "otp": otp}


def verify_otp(db: Session, phone: str, otp: str) -> dict:
    """Verifies simulated OTP and returns a JWT if valid."""
    record = otp_store.get(phone)
    if not record:
        print(f"[WARNING] OTP Verification Failed: No record for {phone}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="OTP not sent or expired",
        )

    if datetime.now(timezone.utc) > record["expires_at"]:
        otp_store.pop(phone, None)
        print(f"[WARNING] OTP Verification Failed: Expired OTP for {phone}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Expired OTP",
        )

    if record["otp"] != otp:
        print(f"[WARNING] OTP Verification Failed: Invalid OTP for {phone}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP",
        )

    # Clear OTP after successful verification
    otp_store.pop(phone, None)
    print(f"[INFO] OTP Verified: {phone}")

    user = get_user_by_phone(db, phone)
    if not user:
        print(f"[WARNING] OTP Verified but user not registered for phone {phone}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not registered with this phone number",
        )

    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "role": user.role}
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": user.id,
        "role": user.role,
        "name": user.name,
        "language": user.preferred_language,
    }


def logout_user() -> dict:
    """Prototype endpoint helper to simulate logout process."""
    return {"success": True, "message": "Successfully logged out"}


def get_user_profile(db: Session, user_id: int) -> User:
    """Gets the database User profile by ID."""
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user


def get_current_user(db: Session, token: str) -> User:
    """Verifies token claims and retrieves the User object."""
    payload = security.verify_access_token(token)
    user_id = payload.get("sub") or payload.get("user_id")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token claims")
    user = get_user_by_id(db, int(user_id))
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user
