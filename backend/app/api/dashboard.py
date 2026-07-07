from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.security import (
    AMBULANCE_DRIVER,
    DMO,
    DOCTOR,
    LAB_TECHNICIAN,
    NURSE,
    PHARMACIST,
    REGISTRATION_CLERK,
    STATE_AUDITOR,
    SUPERINTENDENT,
    SUPPLY_DRIVER,
    get_current_user,
    require_roles,
)
from app.database.connection import get_db
from app.services import dashboard_service

router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"],
)


@router.get(
    "/state-auditor",
    status_code=status.HTTP_200_OK,
    summary="Get State Health Ministry Auditor Dashboard",
)
def get_state_auditor_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(STATE_AUDITOR)),
):
    """Returns the State-level overview, district health index summaries,

    RED/YELLOW/GREEN facility classification lists, and AI redistribution recommendations.
    """
    return dashboard_service.get_state_auditor_dashboard(
        db=db, user_id=current_user["user_id"]
    )


@router.get(
    "/dmo",
    status_code=status.HTTP_200_OK,
    summary="Get District Medical Officer (DMO) Dashboard",
)
def get_dmo_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(DMO)),
):
    """Returns the district overview, AI inventory alerts, cross-facility transfer requests,

    and pending redistribution approval vouchers.
    """
    return dashboard_service.get_dmo_dashboard(
        db=db, user_id=current_user["user_id"]
    )


@router.get(
    "/superintendent",
    status_code=status.HTTP_200_OK,
    summary="Get PHC/CHC Superintendent Dashboard",
)
def get_superintendent_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(SUPERINTENDENT)),
):
    """Returns facility status statistics, today's staff attendance reports,

    pending replenishment stock requests, critical stock status, and system alerts.
    """
    return dashboard_service.get_superintendent_dashboard(
        db=db, user_id=current_user["user_id"]
    )


@router.get(
    "/pharmacist",
    status_code=status.HTTP_200_OK,
    summary="Get Pharmacist / Store Keeper Dashboard",
)
def get_pharmacist_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(PHARMACIST)),
):
    """Returns current facility inventory status, low-stock / critical medicine warnings,

    and active replenishment requests logs.
    """
    return dashboard_service.get_pharmacist_dashboard(
        db=db, user_id=current_user["user_id"]
    )


@router.get(
    "/doctor",
    status_code=status.HTTP_200_OK,
    summary="Get Doctor / Medical Officer Dashboard",
)
def get_doctor_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(DOCTOR)),
):
    """Returns personal attendance check status, today's schedule, active patient OPD metrics,

    and emergency bed availability status.
    """
    return dashboard_service.get_doctor_dashboard(
        db=db, user_id=current_user["user_id"]
    )


@router.get(
    "/nurse",
    status_code=status.HTTP_200_OK,
    summary="Get Duty Nurse Dashboard",
)
def get_nurse_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(NURSE)),
):
    """Returns real-time general/emergency bed occupancy, ward status, and duty logs."""
    return dashboard_service.get_nurse_dashboard(
        db=db, user_id=current_user["user_id"]
    )


@router.get(
    "/clerk",
    status_code=status.HTTP_200_OK,
    summary="Get Registration Clerk / Data Entry Operator Dashboard",
)
def get_clerk_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(REGISTRATION_CLERK)),
):
    """Returns today's patient registration token counts, footfall entries, and daily logs."""
    return dashboard_service.get_clerk_dashboard(
        db=db, user_id=current_user["user_id"]
    )


@router.get(
    "/lab",
    status_code=status.HTTP_200_OK,
    summary="Get Lab Technician Dashboard",
)
def get_lab_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(LAB_TECHNICIAN)),
):
    """Returns laboratory test kit availability logs and machinery/equipment operating status."""
    return dashboard_service.get_lab_dashboard(
        db=db, user_id=current_user["user_id"]
    )


@router.get(
    "/ambulance",
    status_code=status.HTTP_200_OK,
    summary="Get Ambulance Driver Dashboard",
)
def get_ambulance_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(AMBULANCE_DRIVER)),
):
    """Returns assigned pickup locations, AI-routed destination hospital, and navigation status."""
    return dashboard_service.get_ambulance_dashboard(
        db=db, user_id=current_user["user_id"]
    )


@router.get(
    "/supply-driver",
    status_code=status.HTTP_200_OK,
    summary="Get Supply Driver Dashboard",
)
def get_supply_driver_endpoint(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(SUPPLY_DRIVER)),
):
    """Returns assigned medicine redistribution delivery runs, QR scanner triggers, and routing paths."""
    return dashboard_service.get_supply_driver_dashboard(
        db=db, user_id=current_user["user_id"]
    )
