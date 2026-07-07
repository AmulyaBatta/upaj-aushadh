from datetime import date, datetime, time
from decimal import Decimal
from typing import Any, List, Optional

from pydantic import BaseModel, ConfigDict, Field


# ==============================================================================
# 1. AUTH SCHEMAS
# ==============================================================================

class SignupRequest(BaseModel):
    """Schema for registering a new user."""

    name: str = Field(..., min_length=1, description="Full name of the user")
    email: str = Field(..., description="Valid email address")
    phone_number: str = Field(..., pattern=r"^[6-9]\d{9}$", description="Indian 10-digit mobile number")
    password: str = Field(..., min_length=6, description="Password (min 6 characters)")
    role: str = Field(..., description="Designated role (e.g., STATE_AUDITOR, DMO, etc.)")
    facility_id: Optional[int] = Field(None, description="Optional facility ID this user belongs to")


# Aliasing UserCreate for API integration
UserCreate = SignupRequest


class LoginRequest(BaseModel):
    """Schema for user authentication."""

    email: Optional[str] = Field(None, description="Optional email for login")
    phone_number: Optional[str] = Field(None, pattern=r"^[6-9]\d{9}$", description="Optional phone number for login")
    password: str = Field(..., description="Plain password")


# Aliasing UserLogin for API integration
UserLogin = LoginRequest


class UserResponse(BaseModel):
    """Schema for returning user details."""

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: int
    name: str = Field(..., validation_alias="full_name", description="User's full name")
    email: Optional[str] = None
    phone_number: Optional[str] = Field(None, validation_alias="phone", description="Mobile number")
    role: str = Field(..., description="Role profile string")
    facility_id: Optional[int] = Field(None, description="Facility ID mapping")


class TokenResponse(BaseModel):
    """Schema returning JWT token metadata after login."""

    access_token: str = Field(..., description="JWT access token")
    token_type: str = Field("bearer", description="Token scheme type")
    user: UserResponse = Field(..., description="Authenticated user metadata profile")


# ==============================================================================
# 2. ATTENDANCE SCHEMAS
# ==============================================================================

class AttendanceMarkRequest(BaseModel):
    """Request schema for checking in/out."""

    user_id: int = Field(..., description="Worker User ID")
    latitude: Decimal = Field(..., ge=-90, le=90, description="GPS check-in Latitude")
    longitude: Decimal = Field(..., ge=-180, le=180, description="GPS check-in Longitude")
    face_embedding: Optional[str] = Field(None, description="Mock face image base64 / signature reference")


class AttendanceResponse(BaseModel):
    """Response schema returning individual attendance log."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    attendance_date: date
    check_in_time: Optional[time] = None
    check_out_time: Optional[time] = None
    attendance_status: str
    face_verified: bool
    location_verified: bool = Field(..., validation_alias="gps_verified")


class AttendanceStats(BaseModel):
    """Summary stats of attendance for dashboards."""

    total_workers: int
    present_count: int
    absent_count: int
    late_count: int
    attendance_rate: float


# ==============================================================================
# 3. INVENTORY SCHEMAS
# ==============================================================================

class MedicineResponse(BaseModel):
    """Response schema for master medicines list."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    drug_code: str
    medicine_name: str
    category: str
    unit: str
    reorder_level: int


class InventoryResponse(BaseModel):
    """Response schema returning stock level at facility."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    facility_id: int
    medicine_name: str
    batch_number: str
    stock_available: int
    reorder_level: int
    expiry_date: date
    last_updated: datetime


class StockUpdateIn(BaseModel):
    """Request schema to update medicine stock levels."""

    facility_id: int
    medicine_name: str = Field(..., min_length=1, description="Medicine name lookup key")
    stock_available: int = Field(..., ge=0, description="New count of current stock")
    batch_number: str = Field(..., description="Specific stock batch identifier")
    expiry_date: date = Field(..., description="Expiry date of batch")


# Aliasing InventoryUpdateRequest for compatibility
InventoryUpdateRequest = StockUpdateIn


class CriticalInventoryResponse(BaseModel):
    """Schema reporting low stock items."""

    medicine_name: str
    current_stock: int
    reorder_level: int
    status: str  # 'CRITICAL', 'LOW'


class InventoryHistoryResponse(BaseModel):
    """Audit log history response for inventory actions."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    inventory_id: int
    medicine_name: str
    action: str  # e.g., 'ADD', 'UPDATE', 'REDISTRIBUTE'
    quantity_changed: int
    previous_quantity: int
    new_quantity: int
    updated_by_name: str
    timestamp: datetime


# ==============================================================================
# 4. STOCK REQUEST SCHEMAS
# ==============================================================================

class StockRequestIn(BaseModel):
    """Request schema for submitting stock replenishment request."""

    facility_id: int
    medicine_name: str = Field(..., min_length=1, description="Name of medicine requested")
    requested_quantity: int = Field(..., gt=0, description="Stock volume requested")
    reason: Optional[str] = Field(None, description="Context reason details")


# Aliasing StockRequestCreate for compatibility
StockRequestCreate = StockRequestIn


class StockRequestResponse(BaseModel):
    """Response returning details of requested replenishment."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    medicine_name: str
    requested_quantity: int
    status: str  # 'Pending', 'Approved', 'Rejected'
    approved_by: Optional[str] = None
    approved_at: Optional[datetime] = None


# ==============================================================================
# 5. DASHBOARD SCHEMAS
# ==============================================================================

class StateDashboardResponse(BaseModel):
    """Auditor dashboard payload schema."""

    state_summary: dict
    district_summary: List[dict]
    critical_centers: List[dict]
    red_facilities: List[dict]
    yellow_facilities: List[dict]
    green_facilities: List[dict]
    notifications: List[dict]


class DMODashboardResponse(BaseModel):
    """DMO dashboard payload schema."""

    district_summary: dict
    alerts: List[dict]
    pending_transfer_requests: List[dict]
    pending_approval_letters: List[dict]
    notifications: List[dict]


class SuperintendentDashboardResponse(BaseModel):
    """Superintendent dashboard payload schema."""

    attendance_summary: dict
    pending_stock_requests: List[dict]
    critical_medicines: List[dict]
    lab_status: List[dict]
    notifications: List[dict]


class PharmacistDashboardResponse(BaseModel):
    """Pharmacist dashboard payload schema."""

    medicine_inventory: List[dict]
    critical_medicines: List[dict]
    pending_requests: List[dict]


class DoctorDashboardResponse(BaseModel):
    """Doctor dashboard payload schema."""

    attendance: dict
    today_patients: List[dict]
    appointments: List[dict]


class NurseDashboardResponse(BaseModel):
    """Nurse dashboard payload schema."""

    bed_availability: dict
    patient_count: int
    today_tasks: List[dict]


class ClerkDashboardResponse(BaseModel):
    """Clerk dashboard payload schema."""

    patient_registrations: int
    daily_footfall: List[dict]


class LabDashboardResponse(BaseModel):
    """Lab dashboard payload schema."""

    available_tests: List[dict]
    unavailable_tests: List[dict]
    low_stock_kits: List[dict]


class AmbulanceDashboardResponse(BaseModel):
    """Ambulance driver dashboard payload schema."""

    driver_name: str
    current_trip: Optional[dict] = None
    destination: Optional[str] = None
    eta: Optional[str] = None
    trip_status: Optional[str] = None


class SupplyDriverDashboardResponse(BaseModel):
    """Supply driver dashboard payload schema."""

    assigned_deliveries: List[dict]
    pending_deliveries: List[dict]
    completed_deliveries: List[dict]


# ==============================================================================
# 6. AMBULANCE SCHEMAS
# ==============================================================================

class AmbulanceStartRequest(BaseModel):
    """Request to accept patient emergency run."""

    pickup_latitude: Decimal = Field(..., ge=-90, le=90)
    pickup_longitude: Decimal = Field(..., ge=-180, le=180)


# Aliasing StartTripRequest for compatibility
StartTripRequest = AmbulanceStartRequest


class AmbulanceReachedRequest(BaseModel):
    """Updates status stating patient picked up."""

    trip_id: int


class FindNearestRequest(BaseModel):
    """Request to find best facility to transport patient."""

    current_latitude: Decimal = Field(..., ge=-90, le=90)
    current_longitude: Decimal = Field(..., ge=-180, le=180)


# Aliasing FindNearestFacilityRequest for compatibility
FindNearestFacilityRequest = FindNearestRequest


class FindNearestResponse(BaseModel):
    """Response returning closest facility suitable for transport."""

    facility_id: int
    facility_name: str
    route_distance: float
    estimated_time: str


# Aliasing NearestFacilityResponse for compatibility
NearestFacilityResponse = FindNearestResponse


class AmbulanceCompleteRequest(BaseModel):
    """Trip completion metadata."""

    trip_id: int
    completion_time: datetime


# Aliasing TripCompleteRequest for compatibility
TripCompleteRequest = AmbulanceCompleteRequest


class AmbulanceTripResponse(BaseModel):
    """Response mapping current state of ambulance dispatch."""

    model_config = ConfigDict(from_attributes=True)

    trip_id: int
    driver_id: Optional[int] = None
    pickup_latitude: Decimal
    pickup_longitude: Decimal
    destination_facility_id: Optional[int] = None
    trip_status: str
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None


class AmbulanceHistoryResponse(BaseModel):
    """Individual driver log response."""

    model_config = ConfigDict(from_attributes=True)

    trip_id: int
    pickup_latitude: Decimal
    pickup_longitude: Decimal
    destination_facility_name: Optional[str] = None
    trip_status: str
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None


# ==============================================================================
# 7. REPORT SCHEMAS
# ==============================================================================

class ReportResponse(BaseModel):
    """Report Generation Metadata details."""

    model_config = ConfigDict(from_attributes=True)

    report_id: int
    report_name: str
    generated_at: datetime
    download_url: str


class FacilityReportResponse(BaseModel):
    """Report audit response."""

    attendance_summary: dict
    inventory_summary: dict
    patient_footfall: List[dict]
    lab_status: List[dict]


# ==============================================================================
# 8. NOTIFICATION SCHEMAS
# ==============================================================================

class NotificationResponse(BaseModel):
    """Schema for individual system alert logs."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    message: str
    priority: str
    is_read: bool
    created_at: datetime


class NotificationUpdateRequest(BaseModel):
    """Toggling read/unread details."""

    is_read: bool


# ==============================================================================
# 9. COMMON RESPONSE SCHEMAS
# ==============================================================================

class SuccessResponse(BaseModel):
    """General message payload indicating success."""

    success: bool = True
    message: str


class ErrorResponse(BaseModel):
    """General message payload indicating failure details."""

    success: bool = False
    error: str
    details: Optional[Any] = None
