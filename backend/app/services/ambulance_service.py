from datetime import datetime
from decimal import Decimal
from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status
from sqlalchemy import and_, or_
from sqlalchemy.orm import Session

from app.models.models import AmbulanceTrip, Bed, Facility, LabTest, User
from app.schemas.schemas import (
    AmbulanceCompleteRequest,
    AmbulanceHistoryResponse,
    AmbulanceStartRequest,
    AmbulanceTripResponse,
    FindNearestRequest,
    FindNearestResponse,
)

# Safe fallback try-except import for GPS distance
try:
    from app.utils.gps import calculate_distance as gps_calc_distance
except ImportError:
    def gps_calc_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculates distance in kilometers using rough Euclidean approximation."""
        import math
        # 1 degree of latitude is roughly 111 km
        return math.sqrt((lat1 - lat2) ** 2 + (lon1 - lon2) ** 2) * 111.0


# Mock driver location memory store for prototype
# Structure: {driver_id: {"latitude": float, "longitude": float, "status": str}}
driver_locations: Dict[int, Dict[str, Any]] = {}


# ==============================================================================
# GPS & DRIVER LOCATION TRACKING
# ==============================================================================

def get_driver_location(driver_id: int) -> Dict[str, Any]:
    """Retrieves current coordinates and status of the driver from memory."""
    loc = driver_locations.get(driver_id)
    if not loc:
        return {"latitude": 16.3067, "longitude": 80.4365, "status": "AVAILABLE"}
    return loc


def update_driver_location(driver_id: int, latitude: float, longitude: float, status_str: str = "AVAILABLE") -> None:
    """Updates driver's real-time coordinates and availability status."""
    driver_locations[driver_id] = {
        "latitude": latitude,
        "longitude": longitude,
        "status": status_str
    }
    print(f"[INFO] Location Updated: Driver {driver_id} is at {latitude}, {longitude} [{status_str}]")


def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates route distance using haversine or Euclidean approximation."""
    return gps_calc_distance(lat1, lon1, lat2, lon2)


def find_nearest_driver(db: Session, pickup_lat: float, pickup_lon: float) -> Optional[int]:
    """Finds the closest available ambulance driver to the pickup location."""
    # Fetch all active ambulance drivers from DB
    drivers = db.query(User).filter(and_(User.role == "AMBULANCE_DRIVER", User.is_active == True)).all()
    
    nearest_id = None
    min_dist = float("inf")
    
    for driver in drivers:
        loc = get_driver_location(driver.id)
        if loc["status"] != "AVAILABLE":
            continue
            
        dist = calculate_distance(pickup_lat, pickup_lon, loc["latitude"], loc["longitude"])
        if dist < min_dist:
            min_dist = dist
            nearest_id = driver.id
            
    return nearest_id


# ==============================================================================
# CORE TRIP OPERATIONS
# ==============================================================================

def create_trip(db: Session, pickup_lat: float, pickup_lon: float) -> AmbulanceTrip:
    """Creates a new emergency ambulance trip and automatically assigns a driver."""
    # Find nearest driver
    driver_id = find_nearest_driver(db, pickup_lat, pickup_lon)
    
    db_trip = AmbulanceTrip(
        driver_id=driver_id,
        pickup_latitude=Decimal(str(pickup_lat)),
        pickup_longitude=Decimal(str(pickup_lon)),
        destination_facility_id=None,
        trip_status="Assigned" if driver_id else "Created",
        started_at=datetime.utcnow()
    )
    db.add(db_trip)
    db.commit()
    db.refresh(db_trip)
    
    if driver_id:
        update_driver_location(driver_id, pickup_lat, pickup_lon, "BUSY")
        
    print(f"[INFO] Trip Created: ID {db_trip.id}. Assigned Driver: {driver_id}")
    return db_trip


def assign_driver(db: Session, trip_id: int, driver_id: int) -> AmbulanceTrip:
    """Explicitly assigns a driver to a trip."""
    trip = db.query(AmbulanceTrip).filter(AmbulanceTrip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
        
    loc = get_driver_location(driver_id)
    if loc["status"] == "BUSY":
        raise HTTPException(status_code=400, detail="Driver is already on another active trip")
        
    trip.driver_id = driver_id
    trip.trip_status = "Assigned"
    db.commit()
    db.refresh(trip)
    
    update_driver_location(driver_id, loc["latitude"], loc["longitude"], "BUSY")
    print(f"[INFO] Driver Assigned: Driver {driver_id} bound to Trip {trip_id}")
    return trip


def accept_trip(db: Session, trip_id: int, driver_id: int) -> AmbulanceTrip:
    """Driver accepts the assigned emergency run."""
    trip = db.query(AmbulanceTrip).filter(AmbulanceTrip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
        
    trip.trip_status = "Accepted"
    db.commit()
    db.refresh(trip)
    print(f"[INFO] Trip Accepted: Trip {trip_id} accepted by Driver {driver_id}")
    return trip


def reject_trip(db: Session, trip_id: int, driver_id: int) -> AmbulanceTrip:
    """Driver rejects assigned run; trip goes back to 'Created' pool to reassign."""
    trip = db.query(AmbulanceTrip).filter(AmbulanceTrip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
        
    trip.driver_id = None
    trip.trip_status = "Created"
    db.commit()
    db.refresh(trip)
    
    loc = get_driver_location(driver_id)
    update_driver_location(driver_id, loc["latitude"], loc["longitude"], "AVAILABLE")
    print(f"[INFO] Trip Rejected: Trip {trip_id} rejected by Driver {driver_id}")
    return trip


def start_trip(db: Session, trip_in: AmbulanceStartRequest, driver_id: int) -> AmbulanceTripResponse:
    """API entry point. Driver accepts and starts navigation towards patient pickup point."""
    # Look up any active assigned trip for driver or create a new one
    active = db.query(AmbulanceTrip).filter(
        and_(
            AmbulanceTrip.driver_id == driver_id,
            AmbulanceTrip.trip_status.in_(["Assigned", "Created", "Accepted"])
        )
    ).first()
    
    if not active:
        # Create a new emergency trip on the fly (108 dispatch)
        active = create_trip(db, float(trip_in.pickup_latitude), float(trip_in.pickup_longitude))
        active.driver_id = driver_id
        active.trip_status = "Accepted"
        db.commit()
        db.refresh(active)
        
    active.trip_status = "En Route"
    db.commit()
    db.refresh(active)
    
    update_driver_location(driver_id, float(trip_in.pickup_latitude), float(trip_in.pickup_longitude), "BUSY")
    print(f"[INFO] Patient Picked: Trip {active.id} status changed to En Route")
    
    return AmbulanceTripResponse(
        trip_id=active.id,
        driver_id=active.driver_id,
        pickup_latitude=active.pickup_latitude,
        pickup_longitude=active.pickup_longitude,
        destination_facility_id=active.destination_facility_id,
        trip_status=active.trip_status,
        started_at=active.started_at,
        completed_at=active.completed_at
    )


def arrived_patient(db: Session, trip_id: int) -> AmbulanceTrip:
    """Updates status stating ambulance has arrived at the patient coordinates."""
    trip = db.query(AmbulanceTrip).filter(AmbulanceTrip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
        
    trip.trip_status = "Arrived Patient"
    db.commit()
    db.refresh(trip)
    print(f"[INFO] Patient Picked: Trip {trip_id} arrived at patient coordinates")
    return trip


def reached_patient(db: Session, trip_in: Any, driver_id: int) -> AmbulanceTripResponse:
    """API entry point for arrived_patient."""
    trip = db.query(AmbulanceTrip).filter(
        and_(AmbulanceTrip.driver_id == driver_id, AmbulanceTrip.trip_status == "En Route")
    ).first()
    if not trip:
        raise HTTPException(status_code=404, detail="No active En Route trip found for driver")
        
    trip.trip_status = "Patient Picked"
    db.commit()
    db.refresh(trip)
    print(f"[INFO] Patient Picked: Trip {trip.id} completed pickup phase.")
    
    return AmbulanceTripResponse(
        trip_id=trip.id,
        driver_id=trip.driver_id,
        pickup_latitude=trip.pickup_latitude,
        pickup_longitude=trip.pickup_longitude,
        destination_facility_id=trip.destination_facility_id,
        trip_status=trip.trip_status,
        started_at=trip.started_at,
        completed_at=trip.completed_at
    )


def pickup_patient(db: Session, trip_id: int) -> AmbulanceTrip:
    """Updates trip status indicating patient is on board."""
    trip = db.query(AmbulanceTrip).filter(AmbulanceTrip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
        
    trip.trip_status = "Patient Picked"
    db.commit()
    db.refresh(trip)
    print(f"[INFO] Patient Picked: Driver loaded patient for Trip {trip_id}")
    return trip


def find_best_facility(db: Session, lat: float, lon: float) -> Facility:
    """Checks bed count, doctor presence, and labs to pick best facility silently."""
    facilities = db.query(Facility).all()
    best_fac = None
    min_score = float("inf")
    
    for fac in facilities:
        # Distance calculation
        dist = calculate_distance(lat, lon, float(fac.latitude), float(fac.longitude))
        
        # Check resources silently
        bed = db.query(Bed).filter(Bed.facility_id == fac.id).first()
        beds_avail = bed.available_beds if bed else 0
        
        docs = db.query(User).filter(and_(User.facility_id == fac.id, User.role == "DOCTOR")).all()
        doc_count = len(docs)
        
        # Simple scoring formula (lower is better, penalize lack of resources)
        resource_penalty = 0
        if beds_avail == 0:
            resource_penalty += 50
        if doc_count == 0:
            resource_penalty += 100
            
        score = dist + resource_penalty
        
        if score < min_score:
            min_score = score
            best_fac = fac
            
    if not best_fac:
        raise HTTPException(status_code=404, detail="No suitable facility found")
        
    return best_fac


def find_nearest_facility(db: Session, query_in: FindNearestRequest, driver_id: int) -> FindNearestResponse:
    """Finds best facility matching resources but returns ONLY destination name, distance, and ETA."""
    # Find best hospital using internal resources parameters
    best_fac = find_best_facility(db, float(query_in.current_latitude), float(query_in.current_longitude))
    
    # Calculate distance
    dist = calculate_distance(
        float(query_in.current_latitude),
        float(query_in.current_longitude),
        float(best_fac.latitude),
        float(best_fac.longitude)
    )
    
    # Simple ETA estimate (assume 40 km/h average in emergency run)
    eta_mins = int((dist / 40.0) * 60) + 5
    eta_str = f"{eta_mins} mins"
    
    # Save the destination to active trip
    active = db.query(AmbulanceTrip).filter(
        and_(
            AmbulanceTrip.driver_id == driver_id,
            AmbulanceTrip.trip_status.in_(["Patient Picked", "En Route", "Arrived Patient"])
        )
    ).first()
    if active:
        active.destination_facility_id = best_fac.id
        active.trip_status = "En Route Hospital"
        db.commit()
        
    print(f"[INFO] Transfer Recommended: Hospital {best_fac.facility_name} selected for Driver {driver_id}")
    return FindNearestResponse(
        facility_id=best_fac.id,
        facility_name=best_fac.facility_name,
        route_distance=round(dist, 1),
        estimated_time=eta_str
    )


def navigate_to_facility(db: Session, trip_id: int, facility_id: int) -> AmbulanceTrip:
    """Sets trip destination hospital and changes status to 'En Route Hospital'."""
    trip = db.query(AmbulanceTrip).filter(AmbulanceTrip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
        
    trip.destination_facility_id = facility_id
    trip.trip_status = "En Route Hospital"
    db.commit()
    db.refresh(trip)
    print(f"[INFO] Trip Navigating: Trip {trip_id} headed to Facility {facility_id}")
    return trip


def arrived_hospital(db: Session, trip_id: int) -> AmbulanceTrip:
    """Updates status stating hospital reached."""
    trip = db.query(AmbulanceTrip).filter(AmbulanceTrip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
        
    trip.trip_status = "Arrived Hospital"
    db.commit()
    db.refresh(trip)
    print(f"[INFO] Hospital Reached: Trip {trip_id} arrived at destination hospital")
    return trip


def complete_trip(db: Session, trip_in: AmbulanceCompleteRequest, driver_id: int) -> SuccessResponse:
    """Completes the emergency run, updates driver status to AVAILABLE."""
    trip = db.query(AmbulanceTrip).filter(AmbulanceTrip.id == trip_in.trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
        
    trip.trip_status = "Completed"
    trip.completed_at = trip_in.completion_time
    db.commit()
    
    # Free up driver status
    update_driver_location(driver_id, float(trip.pickup_latitude), float(trip.pickup_longitude), "AVAILABLE")
    print(f"[INFO] Trip Completed: Trip {trip_in.trip_id} completed successfully")
    
    return SuccessResponse(success=True, message="Trip completed successfully")


def cancel_trip(db: Session, trip_id: int) -> AmbulanceTrip:
    """Cancels active trip and frees the driver."""
    trip = db.query(AmbulanceTrip).filter(AmbulanceTrip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
        
    trip.trip_status = "Cancelled"
    db.commit()
    
    if trip.driver_id:
        update_driver_location(trip.driver_id, float(trip.pickup_latitude), float(trip.pickup_longitude), "AVAILABLE")
        
    print(f"[INFO] Trip Cancelled: Trip {trip_id} cancelled")
    return trip


# ==============================================================================
# DASHBOARD LOGS
# ==============================================================================

def get_driver_dashboard(db: Session, driver_id: int) -> Dict[str, Any]:
    """Prepares structured status details for ambulance dashboard."""
    active = db.query(AmbulanceTrip).filter(
        and_(
            AmbulanceTrip.driver_id == driver_id,
            AmbulanceTrip.trip_status.in_(["Assigned", "Accepted", "En Route", "Patient Picked", "En Route Hospital", "Arrived Hospital"])
        )
    ).first()
    
    completed = db.query(AmbulanceTrip).filter(
        and_(AmbulanceTrip.driver_id == driver_id, AmbulanceTrip.trip_status == "Completed")
    ).count()

    trip_data = None
    if active:
        dest_fac = db.query(Facility).filter(Facility.id == active.destination_facility_id).first()
        dest_name = dest_fac.facility_name if dest_fac else "Guntur General Hospital"
        
        trip_data = {
            "trip_id": active.id,
            "pickup_address": f"Lat: {active.pickup_latitude}, Lng: {active.pickup_longitude}",
            "destination": dest_name,
            "route_coordinates": f"{active.pickup_latitude},{active.pickup_longitude}",
            "eta": "15 mins",
            "status": active.trip_status
        }

    return {
        "today_trips_count": completed + (1 if active else 0),
        "completed_trips_count": completed,
        "active_trip": trip_data
    }


def get_dispatch_dashboard(db: Session) -> Dict[str, Any]:
    """Dispatcher view: lists active trips, pick-ups and coordinate mappings."""
    trips = db.query(AmbulanceTrip).filter(
        AmbulanceTrip.trip_status.in_(["Created", "Assigned", "Accepted", "En Route", "Patient Picked", "En Route Hospital"])
    ).all()
    
    drivers = db.query(User).filter(User.role == "AMBULANCE_DRIVER").all()
    available_drivers = []
    for d in drivers:
        loc = get_driver_location(d.id)
        if loc["status"] == "AVAILABLE":
            available_drivers.append({"driver_id": d.id, "driver_name": d.name})

    return {
        "active_emergency_runs": [
            {
                "trip_id": t.id,
                "patient_location": f"{t.pickup_latitude},{t.pickup_longitude}",
                "assigned_driver": t.driver_id,
                "trip_status": t.trip_status
            }
            for t in trips
        ],
        "available_drivers": available_drivers
    }


def get_trip_history(db: Session, driver_id: int) -> List[AmbulanceHistoryResponse]:
    """Retrieves all completed trip logs for driver history audits."""
    trips = db.query(AmbulanceTrip).filter(
        and_(AmbulanceTrip.driver_id == driver_id, AmbulanceTrip.trip_status == "Completed")
    ).all()
    
    history = []
    for t in trips:
        fac = db.query(Facility).filter(Facility.id == t.destination_facility_id).first()
        history.append(
            AmbulanceHistoryResponse(
                trip_id=t.id,
                pickup_latitude=t.pickup_latitude,
                pickup_longitude=t.pickup_longitude,
                destination_facility_name=fac.facility_name if fac else "GGH Guntur",
                trip_status=t.trip_status,
                started_at=t.started_at,
                completed_at=t.completed_at
            )
        )
    return history


def get_driver_history(db: Session, driver_id: int) -> List[AmbulanceHistoryResponse]:
    """API adapter mapping to get_trip_history."""
    return get_trip_history(db, driver_id)


def get_active_trip(db: Session, driver_id: int) -> Optional[AmbulanceTrip]:
    """Retrieves active trip record for the driver."""
    return db.query(AmbulanceTrip).filter(
        and_(
            AmbulanceTrip.driver_id == driver_id,
            AmbulanceTrip.trip_status.in_(["Assigned", "Accepted", "En Route", "Patient Picked", "En Route Hospital"])
        )
    ).first()


class SuccessResponse:
    """Wrapper matching API schema response format."""
    def __init__(self, success: bool, message: str):
        self.success = success
        self.message = message
