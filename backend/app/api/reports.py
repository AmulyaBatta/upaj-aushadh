from typing import List, Optional

from fastapi import APIRouter, Depends, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.connection import get_db
from app.schemas.schemas import ReportResponse
from app.services import report_service

router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"],
)


@router.get(
    "/state",
    response_model=ReportResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate or retrieve State-level analysis report",
)
def get_state_report(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Generates and returns metadata for the State Health Ministry Auditor report."""
    return report_service.generate_state_report(
        db=db,
        user_id=current_user["user_id"],
        start_date=start_date,
        end_date=end_date,
    )


@router.get(
    "/district",
    response_model=ReportResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate or retrieve District-level summary report",
)
def get_district_report(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Generates and returns metadata for the District Medical Officer (DMO) summary report."""
    return report_service.generate_district_report(
        db=db,
        user_id=current_user["user_id"],
        start_date=start_date,
        end_date=end_date,
    )


@router.get(
    "/facility/{facility_id}",
    response_model=ReportResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate or retrieve Facility-specific report",
)
def get_facility_report(
    facility_id: int,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Generates and returns metadata for a PHC or CHC facility audit report."""
    return report_service.generate_facility_report(
        db=db,
        facility_id=facility_id,
        user_id=current_user["user_id"],
        start_date=start_date,
        end_date=end_date,
    )


@router.get(
    "/inventory",
    response_model=ReportResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate or retrieve Medicine Stock Inventory report",
)
def get_inventory_report(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Generates and returns metadata for the current medicine stock and shortage audit report."""
    return report_service.generate_inventory_report(
        db=db, user_id=current_user["user_id"]
    )


@router.get(
    "/attendance",
    response_model=ReportResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate or retrieve Staff Attendance report",
)
def get_attendance_report(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Generates and returns metadata for the staff attendance, lateness, and GPS logs report."""
    return report_service.generate_attendance_report(
        db=db,
        user_id=current_user["user_id"],
        start_date=start_date,
        end_date=end_date,
    )


@router.get(
    "/footfall",
    response_model=ReportResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate or retrieve Patient Footfall report",
)
def get_footfall_report(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Generates and returns metadata for the patient registrations and OPD/IPD trends report."""
    return report_service.generate_footfall_report(
        db=db,
        user_id=current_user["user_id"],
        start_date=start_date,
        end_date=end_date,
    )


@router.get(
    "/lab",
    response_model=ReportResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate or retrieve Laboratory diagnostic status report",
)
def get_lab_report(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Generates and returns metadata for the diagnostic test kit levels and equipment uptime report."""
    return report_service.generate_lab_report(db=db, user_id=current_user["user_id"])


@router.get(
    "/download/{report_id}",
    summary="Download generated PDF report",
)
def download_pdf_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Fetches the PDF report file path from the database and streams it as a FileResponse."""
    file_record = report_service.get_report_file_path(db=db, report_id=report_id)
    return FileResponse(
        path=file_record["file_path"],
        filename=file_record["filename"],
        media_type="application/pdf",
    )
