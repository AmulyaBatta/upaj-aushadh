from typing import List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.security import AMBULANCE_DRIVER, require_roles
from app.database.connection import get_db
from app.schemas.schemas import (
    AmbulanceCompleteRequest,
    AmbulanceHistoryResponse,
    AmbulanceReachedRequest,
    AmbulanceStartRequest,
    AmbulanceTripResponse,
    FindNearestRequest,
    FindNearestResponse,
)
from app.services import ambulance_service

router = APIRouter(
    prefix="/api/ambulance",
    tags=["Ambulance"],
)


@router.post(
    "/start-trip",
    response_model=AmbulanceTripResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Driver accepts and starts an emergency trip",
)
def start_trip(
    trip_in: AmbulanceStartRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(AMBULANCE_DRIVER)),
):
    """Starts an emergency ambulance transport trip.

    Saves the driver's starting GPS coordinates and the patient's pickup location.
    """
    return ambulance_service.start_emergency_trip(
        db=db, trip_in=trip_in, driver_id=current_user["user_id"]
    )


@router.post(
    "/reached-patient",
    response_model=AmbulanceTripResponse,
    status_code=status.HTTP_200_OK,
    summary="Driver updates status indicating they reached the patient",
)
def reached_patient(
    reached_in: AmbulanceReachedRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(AMBULANCE_DRIVER)),
):
    """Updates the trip status to indicate the ambulance driver has reached the patient."""
    return ambulance_service.update_reached_patient(
        db=db, reached_in=reached_in, driver_id=current_user["user_id"]
    )


@router.post(
    "/find-nearest-facility",
    response_model=FindNearestResponse,
    status_code=status.HTTP_200_OK,
    summary="AI routing helper to find the best matched healthcare facility",
)
def find_nearest_facility(
    search_in: FindNearestRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(AMBULANCE_DRIVER)),
):
    """AI routing endpoint. Returns ONLY the destination facility details,

    routing details, and estimated time of arrival.
    Filters by bed, doctor, emergency services, and lab availability.
    """
    return ambulance_service.find_best_facility(db=db, search_in=search_in)


@router.post(
    "/complete-trip",
    response_model=AmbulanceTripResponse,
    status_code=status.HTTP_200_OK,
    summary="Driver finishes the transport run",
)
def complete_trip(
    complete_in: AmbulanceCompleteRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(AMBULANCE_DRIVER)),
):
    """Completes the emergency transport trip, storing arrival details and destination."""
    return ambulance_service.complete_emergency_trip(
        db=db, complete_in=complete_in, driver_id=current_user["user_id"]
    )


@router.get(
    "/history",
    response_model=List[AmbulanceHistoryResponse],
    status_code=status.HTTP_200_OK,
    summary="Driver retrieves their trip logs",
)
def get_driver_trip_history(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(AMBULANCE_DRIVER)),
):
    """Retrieves all historical and ongoing emergency trip logs associated with the driver."""
    return ambulance_service.get_driver_trips(db=db, driver_id=current_user["user_id"])
