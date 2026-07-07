from typing import Any, List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.connection import get_db
from app.schemas.schemas import (
    AttendanceMarkRequest,
    AttendanceResponse,
    AttendanceStats,
)
from app.services import attendance_service

router = APIRouter(
    prefix="/api/attendance",
    tags=["Attendance"],
)


@router.post(
    "/mark",
    response_model=AttendanceResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Mark worker attendance",
)
def mark_attendance(
    attendance_in: AttendanceMarkRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Marks attendance for a worker.

    Performs GPS boundary verification and face recognition verification
    via the service layer, then returns the attendance record.
    """
    return attendance_service.mark_worker_attendance(
        db=db, attendance_in=attendance_in
    )


@router.get(
    "/today",
    response_model=list[AttendanceResponse],
    status_code=status.HTTP_200_OK,
    summary="Get today's attendance logs",
)
def get_today_attendance(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Retrieves all attendance logs recorded today."""
    return attendance_service.get_today_logs(db=db)


@router.get(
    "/history/{user_id}",
    response_model=list[AttendanceResponse],
    status_code=status.HTTP_200_OK,
    summary="Get attendance history for a user",
)
def get_user_history(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Retrieves the full attendance history for a specific user ID."""
    return attendance_service.get_user_attendance_history(db=db, user_id=user_id)


@router.get(
    "/facility/{facility_id}",
    response_model=list[AttendanceResponse],
    status_code=status.HTTP_200_OK,
    summary="Get attendance of all workers in one facility",
)
def get_facility_attendance(
    facility_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Retrieves the attendance history of all employees registered at a facility."""
    return attendance_service.get_facility_attendance_logs(
        db=db, facility_id=facility_id
    )


@router.get(
    "/dashboard",
    response_model=AttendanceStats,
    status_code=status.HTTP_200_OK,
    summary="Get attendance dashboard statistics",
)
def get_attendance_dashboard(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Calculates high-level attendance metrics (present, absent, late counts)

    for dashboard visualization.
    """
    return attendance_service.get_dashboard_stats(db=db)
