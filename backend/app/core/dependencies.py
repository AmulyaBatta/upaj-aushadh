"""
Reusable FastAPI dependencies for authentication, role validation, and location geofence verification.
All dependencies use constants and exceptions defined in the core modules.
"""

from typing import Generator
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.constants import UserRole
from app.core.security import decode_token
from app.core.exceptions import AuthenticationError, AuthorizationError
from app.database.session import get_db

# Load User model. If the target models folder contains empty skeleton files,
# define a stub class to prevent ImportError during initialization.
try:
    from app.models.user import User
except ImportError:
    class User:
        """Stub User model for initialization fallback."""
        pass

# Set up OAuth2 scheme
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_PREFIX}/auth/login",
    auto_error=False
)


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """
    Retrieves the currently authenticated user from the JWT token.
    Raises AuthenticationError if validation fails.
    """
    if not token:
        raise AuthenticationError("Not authenticated")
    try:
        payload = decode_token(token)
        user_id = payload.get("sub")
        if not user_id:
            raise AuthenticationError("Invalid token payload")
    except ValueError as e:
        raise AuthenticationError(str(e))

    # Retrieve user from database (filters out soft-deleted users)
    user = db.query(User).filter(User.id == user_id, User.deleted_at.is_(None)).first()
    if not user:
        raise AuthenticationError("User not found or account deactivated")

    return user


def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """
    Returns the current active user. Since soft-deleted users are already
    filtered out in get_current_user, this directly returns the user.
    """
    return current_user


class RequireRole:
    """
    FastAPI dependency factory to restrict routes by UserRoles.
    """
    def __init__(self, *allowed_roles: UserRole) -> None:
        self.allowed_roles = [role.value for role in allowed_roles]

    def __call__(
        self,
        current_user: User = Depends(get_current_user)
    ) -> User:
        user_role = current_user.role.name if getattr(current_user, "role", None) else None
        if not user_role or user_role not in self.allowed_roles:
            raise AuthorizationError("Access denied: Insufficient permissions")
        return current_user


def verify_user_facility(
    facility_id: str,
    current_user: User = Depends(get_current_user)
) -> None:
    """
    Verifies that the current user belongs to the specified facility.
    State Health Auditors and DMOs are exempt.
    """
    user_role = current_user.role.name if getattr(current_user, "role", None) else None

    # Exempt State Auditors and DMOs
    if user_role in [UserRole.STATE_AUDITOR.value, UserRole.DISTRICT_MEDICAL_OFFICER.value]:
        return

    if str(getattr(current_user, "facility_id", None)) != str(facility_id):
        raise AuthorizationError("Access denied: You are not assigned to this facility")


def verify_user_district(
    district_id: str,
    current_user: User = Depends(get_current_user)
) -> None:
    """
    Verifies that the current user belongs to the specified district.
    State Health Auditors are exempt.
    """
    user_role = current_user.role.name if getattr(current_user, "role", None) else None

    # Exempt State Auditors
    if user_role == UserRole.STATE_AUDITOR.value:
        return

    if str(getattr(current_user, "district_id", None)) != str(district_id):
        raise AuthorizationError("Access denied: You are not assigned to this district")


def verify_user_state(
    state_id: str,
    current_user: User = Depends(get_current_user)
) -> None:
    """
    Verifies that the current user belongs to the specified state.
    """
    if str(getattr(current_user, "state_id", None)) != str(state_id):
        raise AuthorizationError("Access denied: You are not assigned to this state")
