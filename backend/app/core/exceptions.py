"""
Custom exception classes for the UPAJ-AUSHADH application.
All exceptions return structured API responses and map to appropriate HTTP status codes.
"""

from typing import Any, Dict, Optional
from fastapi import HTTPException, status


class UPAJAushadhException(HTTPException):
    """
    Base exception class for all UPAJ-AUSHADH errors.
    Formats error detail as a structured JSON object.
    """
    def __init__(
        self,
        status_code: int,
        error_code: str,
        message: str,
        headers: Optional[Dict[str, str]] = None
    ) -> None:
        detail = {
            "error_code": error_code,
            "message": message
        }
        super().__init__(status_code=status_code, detail=detail, headers=headers)


class AuthenticationError(UPAJAushadhException):
    """
    Raised when authentication checks fail (missing, invalid, or expired credentials).
    """
    def __init__(
        self,
        message: str = "Could not validate credentials",
        headers: Optional[Dict[str, str]] = None
    ) -> None:
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            error_code="authentication_error",
            message=message,
            headers=headers or {"WWW-Authenticate": "Bearer"}
        )


class AuthorizationError(UPAJAushadhException):
    """
    Raised when role-based or resource-based authorization check fails.
    """
    def __init__(self, message: str = "Not enough permissions") -> None:
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            error_code="authorization_error",
            message=message
        )


class AttendanceError(UPAJAushadhException):
    """
    Raised when recording, verifying, or auditing worker attendance fails (e.g., geofence breach).
    """
    def __init__(self, message: str = "Attendance recording failed") -> None:
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            error_code="attendance_error",
            message=message
        )


class InventoryError(UPAJAushadhException):
    """
    Raised when stock changes or thresholds fail checks (e.g., negative stock, invalid batches).
    """
    def __init__(self, message: str = "Inventory transaction failed") -> None:
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            error_code="inventory_error",
            message=message
        )


class TransferRequestError(UPAJAushadhException):
    """
    Raised when validation of inter-facility stock transfers or transfer letters fails.
    """
    def __init__(self, message: str = "Transfer request operation failed") -> None:
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            error_code="transfer_error",
            message=message
        )


class CSVImportError(UPAJAushadhException):
    """
    Raised when government datasets fail mapper checks, formatting, or uploading.
    """
    def __init__(self, message: str = "CSV dataset import failed") -> None:
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            error_code="csv_import_error",
            message=message
        )


class ForecastError(UPAJAushadhException):
    """
    Raised when AI forecasting engines fail (e.g., insufficient historic data).
    """
    def __init__(self, message: str = "AI forecasting execution failed") -> None:
        super().__init__(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            error_code="forecast_error",
            message=message
        )


class NotificationError(UPAJAushadhException):
    """
    Raised when notifications cannot be saved or dispatched.
    """
    def __init__(self, message: str = "Notification dispatch failed") -> None:
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            error_code="notification_error",
            message=message
        )


class DatabaseError(UPAJAushadhException):
    """
    Raised when database operations encounter low-level failures.
    """
    def __init__(self, message: str = "Database transaction failed") -> None:
        super().__init__(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            error_code="database_error",
            message=message
        )
