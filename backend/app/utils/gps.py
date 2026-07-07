import logging
import math
from typing import Any, Dict, Optional, Tuple

from sqlalchemy.orm import Session

from app.models.models import Facility

logger = logging.getLogger(__name__)

try:
    from geopy.distance import geodesic
    HAS_GEOPY = True
except ImportError:
    HAS_GEOPY = False
    logger.warning("geopy not installed. Falling back to manual Haversine distance.")


# ==============================================================================
# DISTANCE & BOUNDARY RESOLVERS
# ==============================================================================

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates geographical distance in meters between two coordinate pairs."""
    if HAS_GEOPY:
        try:
            return geodesic((lat1, lon1), (lat2, lon2)).meters
        except Exception as e:
            logger.error(f"Geopy calculation failed, falling back: {str(e)}")
            
    # Haversine distance formula in meters
    R = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c


def is_inside_facility(
    facility_latitude: float,
    facility_longitude: float,
    user_latitude: float,
    user_longitude: float,
    threshold_meters: float = 100.0,
) -> bool:
    """Checks if the user coordinate is within the permitted radius of the facility."""
    dist = calculate_distance(facility_latitude, facility_longitude, user_latitude, user_longitude)
    return dist <= threshold_meters


def verify_attendance_location(
    facility_latitude: float,
    facility_longitude: float,
    user_latitude: float,
    user_longitude: float,
) -> Dict[str, Any]:
    """Returns matching parameters indicating if check-in coordinates are within boundary limits."""
    dist = calculate_distance(facility_latitude, facility_longitude, user_latitude, user_longitude)
    inside = dist <= 100.0  # Mapped limit: 100 meters
    
    return {
        "inside": inside,
        "distance": round(dist, 1)
    }


# ==============================================================================
# ROUTING & FACILITY LOOKUPS
# ==============================================================================

def get_current_coordinates(facility_id: int, db: Session) -> Tuple[float, float]:
    """Retrieves facility latitude and longitude from the database."""
    fac = db.query(Facility).filter(Facility.id == facility_id).first()
    if fac:
        return float(fac.latitude), float(fac.longitude)
    # Default fallback to AP/Guntur region coordinates
    return 16.3067, 80.4365


def nearest_facility(db: Session, lat: float, lon: float) -> Optional[Facility]:
    """Iterates through registered facilities to find the closest one."""
    facilities = db.query(Facility).all()
    if not facilities:
        return None

    closest = None
    min_dist = float("inf")

    for fac in facilities:
        dist = calculate_distance(lat, lon, float(fac.latitude), float(fac.longitude))
        if dist < min_dist:
            min_dist = dist
            closest = fac

    return closest


def route_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Estimates travel route distance in kilometers (adds 30% winding factor for road paths)."""
    displacement_meters = calculate_distance(lat1, lon1, lat2, lon2)
    # Convert to km and multiply by 1.3 to simulate realistic driving routes
    return round((displacement_meters / 1000.0) * 1.3, 1)
