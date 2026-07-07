"""
UPAJ-AUSHADH Centralized Application Constants

This module serves as the single source of truth for all fixed values, enums,
and immutable constants used across the entire UPAJ-AUSHADH system.
All values are framework-independent and can be shared among database models,
API schemas, services, forecasting engines, and notifications.

All enums inherit from Python's standard `enum.Enum` and `str` to guarantee
compatibility with PostgreSQL and JSON serialization. Values are lowercased.
"""

from enum import Enum


# ─────────────────────────────────────────────────────────────────────────────
# Metaclass for Immutability
# ─────────────────────────────────────────────────────────────────────────────

class ImmutableMeta(type):
    """
    Metaclass to enforce immutability on classes.
    Prevents modifying or deleting class attributes after creation.
    """
    def __setattr__(cls, name, value):
        raise AttributeError(f"Cannot modify immutable class {cls.__name__}")

    def __delattr__(cls, name):
        raise AttributeError(f"Cannot delete attributes of immutable class {cls.__name__}")


# ─────────────────────────────────────────────────────────────────────────────
# 1. User Roles & Authentication Enums
# ─────────────────────────────────────────────────────────────────────────────

class UserRole(str, Enum):
    """
    Top-level roles for role-based access control (RBAC).
    """
    STATE_AUDITOR = "state_auditor"
    DISTRICT_MEDICAL_OFFICER = "district_medical_officer"
    FACILITY_WORKER = "facility_worker"
    AMBULANCE_DRIVER = "ambulance_driver"
    SUPPLY_DRIVER = "supply_driver"


class FacilityWorkerRole(str, Enum):
    """
    Sub-roles specifically assigned to facility workers at PHCs/CHCs.
    """
    SUPERINTENDENT = "superintendent"
    PHARMACIST = "pharmacist"
    STORE_KEEPER = "store_keeper"
    MEDICAL_OFFICER = "medical_officer"
    DUTY_NURSE = "duty_nurse"
    LAB_TECHNICIAN = "lab_technician"
    REGISTRATION_CLERK = "registration_clerk"
    DATA_ENTRY_OPERATOR = "data_entry_operator"


class AuthenticationMethod(str, Enum):
    """
    Supported user authentication methods.
    """
    EMAIL_PASSWORD = "email_password"
    PHONE_OTP = "phone_otp"


# ─────────────────────────────────────────────────────────────────────────────
# 2. Facility & Location Enums
# ─────────────────────────────────────────────────────────────────────────────

class FacilityType(str, Enum):
    """
    Types of health and supply chain facilities in the system.
    """
    PHC = "phc"
    CHC = "chc"
    DISTRICT_HOSPITAL = "district_hospital"
    WAREHOUSE = "warehouse"


# ─────────────────────────────────────────────────────────────────────────────
# 3. Attendance Workflow Enums
# ─────────────────────────────────────────────────────────────────────────────

class AttendanceStatus(str, Enum):
    """
    Attendance records for workers on any given day.
    """
    PRESENT = "present"
    ABSENT = "absent"
    LATE = "late"
    HALF_DAY = "half_day"
    ON_LEAVE = "on_leave"


class AttendanceMethod(str, Enum):
    """
    Mechanism used to capture and check attendance.
    """
    FACE_RECOGNITION = "face_recognition"
    BIOMETRIC = "biometric"
    MANUAL = "manual"


class AttendanceVerificationStatus(str, Enum):
    """
    The detailed verification status of marked attendance.
    """
    VERIFIED = "verified"
    FACE_MISMATCH = "face_mismatch"
    OUTSIDE_GEOFENCE = "outside_geofence"
    GPS_DISABLED = "gps_disabled"
    LOW_CAMERA_QUALITY = "low_camera_quality"
    NETWORK_ERROR = "network_error"
    FAILED = "failed"


class AttendanceFailureReason(str, Enum):
    """
    Explains the failure mode when attendance fails verification.
    """
    FACE_NOT_MATCHED = "face_not_matched"
    OUTSIDE_GEOFENCE = "outside_geofence"
    LOW_CAMERA_QUALITY = "low_camera_quality"
    GPS_DISABLED = "gps_disabled"
    NETWORK_ERROR = "network_error"
    UNKNOWN = "unknown"


# ─────────────────────────────────────────────────────────────────────────────
# 4. Inventory, Redistribution & Transfer Request Enums
# ─────────────────────────────────────────────────────────────────────────────

class StockRequestType(str, Enum):
    """
    Defines why a stock request was raised.
    """
    REPLENISHMENT = "replenishment"
    EMERGENCY = "emergency"
    TRANSFER = "transfer"


class StockRequestStatus(str, Enum):
    """
    Flow states for stock requests through the hierarchical approval chain.
    """
    DRAFT = "draft"
    PENDING_SUPERINTENDENT_APPROVAL = "pending_superintendent_approval"
    APPROVED_BY_SUPERINTENDENT = "approved_by_superintendent"
    REJECTED_BY_SUPERINTENDENT = "rejected_by_superintendent"
    FORWARDED_TO_DMO = "forwarded_to_dmo"
    APPROVED_BY_DMO = "approved_by_dmo"
    REJECTED_BY_DMO = "rejected_by_dmo"
    FORWARDED_TO_SUPPLY_CHAIN = "forwarded_to_supply_chain"
    FULFILLED = "fulfilled"
    CANCELLED = "cancelled"


class TransferRequestStatus(str, Enum):
    """
    Tracking stages for inter-facility stock transfer requests.
    """
    PENDING = "pending"
    UNDER_REVIEW = "under_review"
    LETTER_GENERATED = "letter_generated"
    APPROVED = "approved"
    REJECTED = "rejected"
    GATE_PASS_GENERATED = "gate_pass_generated"
    DRIVER_ASSIGNED = "driver_assigned"
    IN_TRANSIT = "in_transit"
    DELIVERED = "delivered"
    COMPLETED = "completed"


class LetterStatus(str, Enum):
    """
    Generation and signing status of the formal Transfer Letter.
    """
    NOT_GENERATED = "not_generated"
    GENERATED = "generated"
    SIGNED = "signed"
    REJECTED = "rejected"


# ─────────────────────────────────────────────────────────────────────────────
# 5. Transportation Enums (Ambulance & Supply Chain)
# ─────────────────────────────────────────────────────────────────────────────

class AmbulanceTripStatus(str, Enum):
    """
    States for an ambulance dispatch workflow.
    """
    AVAILABLE = "available"
    ASSIGNED = "assigned"
    EN_ROUTE_TO_PATIENT = "en_route_to_patient"
    PATIENT_ONBOARD = "patient_onboard"
    EN_ROUTE_TO_HOSPITAL = "en_route_to_hospital"
    PATIENT_DROPPED = "patient_dropped"
    COMPLETED = "completed"


class DriverType(str, Enum):
    """
    Categories of logistical drivers in the system.
    """
    AMBULANCE = "ambulance"
    SUPPLY = "supply"


class SupplyDeliveryStatus(str, Enum):
    """
    Delivery lifecycle states for inventory supply shipments.
    """
    ASSIGNED = "assigned"
    PICKED_UP = "picked_up"
    IN_TRANSIT = "in_transit"
    DELIVERED = "delivered"
    FAILED = "failed"


# ─────────────────────────────────────────────────────────────────────────────
# 6. Notifications Enums
# ─────────────────────────────────────────────────────────────────────────────

class NotificationPriority(str, Enum):
    """
    Urgency tier of the dispatched notification.
    """
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class NotificationType(str, Enum):
    """
    Categorization based on the severity/semantic of the message.
    """
    INFO = "info"
    SUCCESS = "success"
    WARNING = "warning"
    ERROR = "error"
    CRITICAL = "critical"


class NotificationModule(str, Enum):
    """
    Core functional module from which the notification originated.
    """
    ATTENDANCE = "attendance"
    INVENTORY = "inventory"
    STOCK_REQUEST = "stock_request"
    TRANSFER = "transfer"
    AMBULANCE = "ambulance"
    SUPPLY = "supply"
    FOOTFALL = "footfall"
    LAB = "lab"
    BED = "bed"
    FORECAST = "forecast"
    REPORTS = "reports"
    SYSTEM = "system"


# ─────────────────────────────────────────────────────────────────────────────
# 7. Facility Health & Resource Status Enums
# ─────────────────────────────────────────────────────────────────────────────

class FacilityStatus(str, Enum):
    """
    State Health Ministry Auditor tracking categories (facility triage health scores).
    """
    GREEN = "green"
    YELLOW = "yellow"
    RED = "red"


class BedStatus(str, Enum):
    """
    Standard indicators for bed occupancy/readiness.
    """
    AVAILABLE = "available"
    LIMITED = "limited"
    FULL = "full"
    UNDER_MAINTENANCE = "under_maintenance"


class BedCategory(str, Enum):
    """
    Types of patient beds in PHCs/CHCs/Hospitals.
    """
    GENERAL = "general"
    EMERGENCY = "emergency"
    ICU = "icu"
    MATERNITY = "maternity"
    PEDIATRIC = "pediatric"
    OBSERVATION = "observation"


class LabStatus(str, Enum):
    """
    Availability status for diagnostic/pathology laboratories.
    """
    AVAILABLE = "available"
    LIMITED = "limited"
    OUT_OF_STOCK = "out_of_stock"
    UNDER_MAINTENANCE = "under_maintenance"


# ─────────────────────────────────────────────────────────────────────────────
# 8. Inventory Transactions & AI Engine Enums
# ─────────────────────────────────────────────────────────────────────────────

class InventoryTransactionType(str, Enum):
    """
    Every inventory modification trigger type.
    """
    PURCHASE = "purchase"
    RECEIVED = "received"
    ISSUED = "issued"
    TRANSFER_IN = "transfer_in"
    TRANSFER_OUT = "transfer_out"
    RETURN = "return"
    EXPIRED = "expired"
    DAMAGED = "damaged"
    ADJUSTMENT = "adjustment"


class AIAlertType(str, Enum):
    """
    Types of alarms generated by the AI predictive algorithms.
    """
    LOW_STOCK = "low_stock"
    CRITICAL_STOCK = "critical_stock"
    HIGH_PATIENT_FOOTFALL = "high_patient_footfall"
    LOW_DOCTOR_ATTENDANCE = "low_doctor_attendance"
    LOW_BED_AVAILABILITY = "low_bed_availability"
    LAB_SHORTAGE = "lab_shortage"
    OUTBREAK_DETECTED = "outbreak_detected"
    FACILITY_UNDERPERFORMING = "facility_underperforming"


class RecommendationStatus(str, Enum):
    """
    Status of the AI redistribution recommendations.
    """
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    EXPIRED = "expired"


# ─────────────────────────────────────────────────────────────────────────────
# 9. Language, CSV & Reporting Enums
# ─────────────────────────────────────────────────────────────────────────────

class SupportedLanguage(str, Enum):
    """
    System-wide supported languages.
    """
    ENGLISH = "english"
    HINDI = "hindi"
    TELUGU = "telugu"


class FileType(str, Enum):
    """
    Supported export, download, and processing file extensions.
    """
    CSV = "csv"
    PDF = "pdf"
    XLSX = "xlsx"
    JSON = "json"


class GovDatasetType(str, Enum):
    """
    National public health/datasets processed by the CSV Importer.
    """
    HMIS = "hmis"
    E_AUSHADHI = "e_aushadhi"
    HFR = "hfr"
    IDSP = "idsp"
    CUSTOM_UPLOAD = "custom_upload"


class ReportType(str, Enum):
    """
    System-generated analytical report intervals.
    """
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"
    YEARLY = "yearly"


# ─────────────────────────────────────────────────────────────────────────────
# Immutable Static Constant Classes
# ─────────────────────────────────────────────────────────────────────────────

class DashboardColors(metaclass=ImmutableMeta):
    """
    Standardized CSS/Tailwind-friendly colors and unicode icons for dashboards.
    """
    GREEN = "green"
    YELLOW = "yellow"
    RED = "red"
    BLUE = "blue"
    ORANGE = "orange"
    GRAY = "gray"

    # Unicode indicators for text/terminal/system reports
    GREEN_ICON = "🟢"
    YELLOW_ICON = "🟡"
    RED_ICON = "🔴"


class DefaultMessages(metaclass=ImmutableMeta):
    """
    Centralized repository of user-facing messages and confirmation prompts.
    """
    ATTENDANCE_SUCCESS = "Attendance marked successfully"
    ATTENDANCE_FAILED = "Attendance failed"
    FACE_VERIFICATION_SUCCESS = "Face verification successful"
    LOCATION_VERIFICATION_FAILED = "Location verification failed"
    STOCK_REQUEST_SUBMITTED = "Stock request submitted"
    STOCK_REQUEST_APPROVED = "Stock request approved"
    STOCK_REQUEST_REJECTED = "Stock request rejected"
    TRANSFER_REQUEST_GENERATED = "Transfer request generated"
    TRANSFER_REQUEST_APPROVED = "Transfer request approved"
    TRANSFER_REQUEST_REJECTED = "Transfer request rejected"
    TRANSFER_LETTER_GENERATED = "Transfer letter generated"
    GATE_PASS_GENERATED = "Gate pass generated"
    DRIVER_ASSIGNED = "Driver assigned"
    DELIVERY_COMPLETED = "Delivery completed"
    NOTIFICATION_SENT = "Notification sent"
    CSV_IMPORTED_SUCCESSFULLY = "CSV imported successfully"
    FORECAST_COMPLETED = "Forecast completed"
    OFFLINE_MODE_ENABLED = "Offline mode enabled"
    DATA_SYNCHRONIZED_SUCCESSFULLY = "Data synchronized successfully"


class RouteName(metaclass=ImmutableMeta):
    """
    Frontend routing configuration constants to maintain route consistency.
    """
    ROOT = "/"
    LOGIN = "/login"
    DASHBOARD_STATE_AUDITOR = "/dashboard/state-auditor"
    DASHBOARD_DMO = "/dashboard/dmo"
    DASHBOARD_SUPERINTENDENT = "/dashboard/superintendent"
    DASHBOARD_PHARMACIST = "/dashboard/pharmacist"
    DASHBOARD_STOREKEEPER = "/dashboard/storekeeper"
    DASHBOARD_MEDICAL_OFFICER = "/dashboard/medical-officer"
    DASHBOARD_DUTY_NURSE = "/dashboard/duty-nurse"
    DASHBOARD_LAB_TECHNICIAN = "/dashboard/lab-technician"
    DASHBOARD_DATA_ENTRY = "/dashboard/data-entry"
    DASHBOARD_REGISTRATION_CLERK = "/dashboard/registration-clerk"
    DASHBOARD_AMBULANCE_DRIVER = "/dashboard/ambulance-driver"
    DASHBOARD_SUPPLY_DRIVER = "/dashboard/supply-driver"


class APITag(metaclass=ImmutableMeta):
    """
    FastAPI/OpenAPI tags to cluster endpoints cleanly.
    """
    AUTHENTICATION = "Authentication"
    USERS = "Users"
    FACILITIES = "Facilities"
    ATTENDANCE = "Attendance"
    INVENTORY = "Inventory"
    STOCK_REQUESTS = "Stock Requests"
    TRANSFER_REQUESTS = "Transfer Requests"
    NOTIFICATIONS = "Notifications"
    FORECAST = "Forecast"
    REPORTS = "Reports"
    CSV_IMPORT = "CSV Import"
    DRIVERS = "Drivers"
    AMBULANCE = "Ambulance"
    SUPPLY_CHAIN = "Supply Chain"
    LAB_TESTS = "Lab Tests"
    BED_MANAGEMENT = "Bed Management"
    PATIENT_FOOTFALL = "Patient Footfall"
    DASHBOARD = "Dashboard"
