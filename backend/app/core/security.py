from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

# 7. Prototype Role Constants
STATE_AUDITOR = "STATE_AUDITOR"
DMO = "DMO"
SUPERINTENDENT = "SUPERINTENDENT"
PHARMACIST = "PHARMACIST"
DOCTOR = "DOCTOR"
NURSE = "NURSE"
REGISTRATION_CLERK = "REGISTRATION_CLERK"
LAB_TECHNICIAN = "LAB_TECHNICIAN"
AMBULANCE_DRIVER = "AMBULANCE_DRIVER"
SUPPLY_DRIVER = "SUPPLY_DRIVER"

# Password Hashing Crypt Context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# OAuth2 Scheme
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def hash_password(password: str) -> str:
    """Hashes a plain text password using bcrypt.

    Args:
        password: The plain text password to hash.

    Returns:
        The hashed password string.
    """
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a plain text password against a hashed password.

    Args:
        plain_password: The plain text password.
        hashed_password: The hashed password to compare against.

    Returns:
        True if the passwords match, False otherwise.
    """
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    """Generates a new JSON Web Token (JWT) access token.

    Args:
        data: The payload data to encode in the token.
        expires_delta: Optional expiration time delta.

    Returns:
        The encoded JWT token string.
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def verify_access_token(token: str) -> dict[str, Any]:
    """Decodes and verifies a JWT token.

    Args:
        token: The encoded JWT token to verify.

    Returns:
        The decoded token payload.

    Raises:
        HTTPException: If the signature is invalid or token has expired.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        # Ensure token has not expired by verifying 'exp' claim (handled automatically by decode,
        # but check presence of mandatory fields)
        if "exp" not in payload:
            raise credentials_exception
        return payload
    except JWTError:
        raise credentials_exception


def get_current_user(token: str = Depends(oauth2_scheme)) -> dict[str, Any]:
    """FastAPI dependency to extract and return the current authenticated user details.

    Args:
        token: The extracted OAuth2 bearer token.

    Returns:
        A dictionary containing user_id, email, and role from the payload.
    """
    payload = verify_access_token(token)
    user_id = payload.get("sub") or payload.get("user_id")
    email = payload.get("email")
    role = payload.get("role")

    if not user_id or not role:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token payload",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return {
        "user_id": user_id,
        "email": email,
        "role": role,
    }


def require_roles(*roles: str) -> Any:
    """Dependency helper to enforce role-based access control (RBAC).

    Args:
        *roles: One or more roles allowed to access the route.

    Returns:
        A dependency function that checks the current user's role.
    """

    def role_dependency(current_user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
        user_role = current_user.get("role")
        if user_role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Operation not permitted for this user role",
            )
        return current_user

    return role_dependency
