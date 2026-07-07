"""
Central Role-Based Access Control (RBAC) permissions manager for UPAJ-AUSHADH.
Handles permission mapping, checks, authorization requirements, and location-scoped verification.
"""

from enum import Enum
from typing import Any, List, Optional, Set, Union
from app.core.constants import UserRole
from app.core.exceptions import AuthorizationError


class Permission(str, Enum):
    """
    Standard operational and resource permissions in UPAJ-AUSHADH.
    """
    # Dashboard & Generic Navigation
    ACCESS_DASHBOARD = "access_dashboard"
    VIEW_EVERYTHING = "view_everything"

    # Location & Administrative Scopes
    ACCESS_FACILITY = "access_facility"
    ACCESS_DISTRICT = "access_district"
    ACCESS_STATE = "access_state"

    # Attendance Module
    VIEW_ATTENDANCE = "view_attendance"
    RECORD_ATTENDANCE = "record_attendance"

    # Inventory Module
    VIEW_INVENTORY = "view_inventory"
    MANAGE_INVENTORY = "manage_inventory"

    # Stock Requests Workflow
    RAISE_STOCK_REQUEST = "raise_stock_request"
    APPROVE_STOCK_REQUEST = "approve_stock_request"

    # Transfers & AI Forecasting
    GENERATE_TRANSFER_LETTER = "generate_transfer_letter"
    APPROVE_TRANSFER_REQUEST = "approve_transfer_request"
    VIEW_AI_FORECAST = "view_ai_forecast"

    # Logistical & Support Fleet
    ASSIGN_DRIVERS = "assign_drivers"
    TRACK_ROUTE = "track_route"
    UPDATE_TRIP_STATUS = "update_trip_status"

    # Datasets & Auditing
    IMPORT_GOV_CSV = "import_gov_csv"
    GENERATE_REPORTS = "generate_reports"
    RECEIVE_NOTIFICATIONS = "receive_notifications"
    MANAGE_USERS = "manage_users"


# Role-permission mapping linking effective user roles directly to permissions.
# Effective roles comprise both top-level roles and specific facility worker sub-roles.
ROLE_PERMISSIONS: dict[str, Set[Permission]] = {
    "state_auditor": {
        Permission.ACCESS_DASHBOARD,
        Permission.ACCESS_STATE,
        Permission.ACCESS_DISTRICT,
        Permission.ACCESS_FACILITY,
        Permission.VIEW_EVERYTHING,
        Permission.GENERATE_REPORTS,
        Permission.VIEW_AI_FORECAST,
        Permission.RECEIVE_NOTIFICATIONS,
        Permission.VIEW_ATTENDANCE,
        Permission.VIEW_INVENTORY
    },
    "district_medical_officer": {
        Permission.ACCESS_DASHBOARD,
        Permission.ACCESS_DISTRICT,
        Permission.ACCESS_FACILITY,
        Permission.APPROVE_STOCK_REQUEST,
        Permission.GENERATE_TRANSFER_LETTER,
        Permission.APPROVE_TRANSFER_REQUEST,
        Permission.ASSIGN_DRIVERS,
        Permission.VIEW_AI_FORECAST,
        Permission.GENERATE_REPORTS,
        Permission.RECEIVE_NOTIFICATIONS,
        Permission.VIEW_ATTENDANCE,
        Permission.VIEW_INVENTORY
    },
    "superintendent": {
        Permission.ACCESS_DASHBOARD,
        Permission.ACCESS_FACILITY,
        Permission.APPROVE_STOCK_REQUEST,
        Permission.RAISE_STOCK_REQUEST,
        Permission.VIEW_ATTENDANCE,
        Permission.GENERATE_REPORTS,
        Permission.RECEIVE_NOTIFICATIONS,
        Permission.VIEW_INVENTORY,
        Permission.VIEW_AI_FORECAST
    },
    "pharmacist": {
        Permission.ACCESS_DASHBOARD,
        Permission.ACCESS_FACILITY,
        Permission.MANAGE_INVENTORY,
        Permission.VIEW_INVENTORY,
        Permission.RAISE_STOCK_REQUEST,
        Permission.VIEW_AI_FORECAST,
        Permission.RECEIVE_NOTIFICATIONS
    },
    "store_keeper": {
        Permission.ACCESS_DASHBOARD,
        Permission.ACCESS_FACILITY,
        Permission.MANAGE_INVENTORY,
        Permission.VIEW_INVENTORY,
        Permission.RECEIVE_NOTIFICATIONS
    },
    "medical_officer": {
        Permission.ACCESS_DASHBOARD,
        Permission.ACCESS_FACILITY,
        Permission.VIEW_INVENTORY,
        Permission.VIEW_ATTENDANCE,
        Permission.GENERATE_REPORTS,
        Permission.RECEIVE_NOTIFICATIONS
    },
    "duty_nurse": {
        Permission.ACCESS_DASHBOARD,
        Permission.ACCESS_FACILITY,
        Permission.RECORD_ATTENDANCE,
        Permission.VIEW_INVENTORY
    },
    "lab_technician": {
        Permission.ACCESS_DASHBOARD,
        Permission.ACCESS_FACILITY,
        Permission.RECORD_ATTENDANCE,
        Permission.MANAGE_INVENTORY
    },
    "registration_clerk": {
        Permission.ACCESS_DASHBOARD,
        Permission.ACCESS_FACILITY,
        Permission.RECORD_ATTENDANCE
    },
    "data_entry_operator": {
        Permission.ACCESS_DASHBOARD,
        Permission.ACCESS_FACILITY,
        Permission.RECORD_ATTENDANCE
    },
    "ambulance_driver": {
        Permission.ACCESS_DASHBOARD,
        Permission.UPDATE_TRIP_STATUS,
        Permission.TRACK_ROUTE,
        Permission.RECEIVE_NOTIFICATIONS
    },
    "supply_driver": {
        Permission.ACCESS_DASHBOARD,
        Permission.UPDATE_TRIP_STATUS,
        Permission.TRACK_ROUTE,
        Permission.RECEIVE_NOTIFICATIONS
    }
}


class PermissionManager:
    """
    Central permission validation class for UPAJ-AUSHADH endpoints and services.
    """

    @staticmethod
    def get_user_role_key(user: Any) -> Optional[str]:
        """
        Extracts the effective role key from a user object.
        If the top-level role is 'facility_worker', checks the worker sub-role.
        """
        if not user:
            return None

        # Extract role name string from SQLAlchemy model relation if available
        top_role = None
        if hasattr(user, "role") and user.role:
            top_role = getattr(user.role, "name", None)
        elif hasattr(user, "role_id") and user.role_id:
            # Fallback to direct attribute
            top_role = getattr(user, "role_id", None)

        if str(top_role) == UserRole.FACILITY_WORKER.value:
            worker_role = getattr(user, "worker_role", None)
            if worker_role:
                return str(worker_role)

        return str(top_role) if top_role else None

    @classmethod
    def has_permission(cls, user: Any, permission: Permission) -> bool:
        """
        Validates if the user's effective role has the requested permission.
        State Health Auditor acts as a superuser for view-only permissions.
        """
        role_key = cls.get_user_role_key(user)
        if not role_key:
            return False

        # State Auditor enjoys full viewing rights across all features
        if role_key == "state_auditor" and permission.value.startswith("view"):
            return True

        allowed_permissions = ROLE_PERMISSIONS.get(role_key, set())
        return permission in allowed_permissions

    @classmethod
    def require_permission(cls, user: Any, permission: Permission) -> None:
        """
        Raises AuthorizationError if the user lacks the requested permission.
        """
        if not cls.has_permission(user, permission):
            raise AuthorizationError(f"Access denied: Missing required permission '{permission.value}'")

    @classmethod
    def has_any_permission(cls, user: Any, *permissions: Permission) -> bool:
        """
        Returns True if the user possesses at least one of the specified permissions.
        """
        return any(cls.has_permission(user, perm) for perm in permissions)

    @classmethod
    def has_all_permissions(cls, user: Any, *permissions: Permission) -> bool:
        """
        Returns True if the user possesses all of the specified permissions.
        """
        return all(cls.has_permission(user, perm) for perm in permissions)

    # Location-based Access Validations
    @classmethod
    def can_access_facility(cls, user: Any, facility_id: Any) -> bool:
        """
        Determines if a user has clearance to access a specific facility.
        Exempts auditors. DMOs are checked against their district-level clearance.
        """
        role_key = cls.get_user_role_key(user)
        if not role_key:
            return False

        if role_key == "state_auditor":
            return True

        # DMOs can access facilities in their assigned district
        if role_key == "district_medical_officer":
            return cls.has_permission(user, Permission.ACCESS_FACILITY)

        assigned_facility_id = getattr(user, "facility_id", None)
        return str(assigned_facility_id) == str(facility_id)

    @classmethod
    def can_access_district(cls, user: Any, district_id: Any) -> bool:
        """
        Determines if a user has clearance to access a specific district.
        Exempts auditors.
        """
        role_key = cls.get_user_role_key(user)
        if not role_key:
            return False

        if role_key == "state_auditor":
            return True

        assigned_district_id = getattr(user, "district_id", None)
        return str(assigned_district_id) == str(district_id)

    @classmethod
    def can_access_state(cls, user: Any, state_id: Any) -> bool:
        """
        Determines if a user has clearance to access a specific state.
        """
        assigned_state_id = getattr(user, "state_id", None)
        return str(assigned_state_id) == str(state_id)

    # Domain specific workflow permissions
    @classmethod
    def can_approve_stock_request(cls, user: Any, stock_request: Any = None) -> bool:
        """
        Checks if the user has approval permissions for stock requests.
        """
        return cls.has_permission(user, Permission.APPROVE_STOCK_REQUEST)

    @classmethod
    def can_generate_transfer_letter(cls, user: Any) -> bool:
        """
        Checks if the user is authorized to generate formal transfer letters (DMO).
        """
        return cls.has_permission(user, Permission.GENERATE_TRANSFER_LETTER)

    @classmethod
    def can_assign_supply_driver(cls, user: Any) -> bool:
        """
        Checks if the user has logistical dispatch permissions (DMO).
        """
        return cls.has_permission(user, Permission.ASSIGN_DRIVERS)

    @classmethod
    def can_view_attendance(cls, user: Any) -> bool:
        """
        Checks if the user can view attendance records (Superintendent, DMO, Auditor).
        """
        return cls.has_permission(user, Permission.VIEW_ATTENDANCE)

    @classmethod
    def can_manage_inventory(cls, user: Any) -> bool:
        """
        Checks if the user is authorized to edit stock inventory (Pharmacist, Store Keeper).
        """
        return cls.has_permission(user, Permission.MANAGE_INVENTORY)

    @classmethod
    def can_view_ai_forecasts(cls, user: Any) -> bool:
        """
        Checks if the user has clearance to view predictive stock forecasting.
        """
        return cls.has_permission(user, Permission.VIEW_AI_FORECAST)

    @classmethod
    def can_manage_users(cls, user: Any) -> bool:
        """
        Checks if the user can perform administrative user operations.
        """
        return cls.has_permission(user, Permission.MANAGE_USERS)

    @classmethod
    def can_import_government_csv(cls, user: Any) -> bool:
        """
        Checks if the user has permission to upload HMIS/HFR/e-Aushadhi/IDSP datasets.
        """
        return cls.has_permission(user, Permission.IMPORT_GOV_CSV)

    @classmethod
    def can_generate_reports(cls, user: Any) -> bool:
        """
        Checks if the user can compile PDF/XLSX analytics reports.
        """
        return cls.has_permission(user, Permission.GENERATE_REPORTS)

    @classmethod
    def can_receive_notifications(cls, user: Any) -> bool:
        """
        Checks if the user receives operational alerts.
        """
        return cls.has_permission(user, Permission.RECEIVE_NOTIFICATIONS)

    @classmethod
    def can_access_dashboard(cls, user: Any, dashboard_type: str) -> bool:
        """
        Checks if the user can access a specific role-based dashboard.
        """
        role_key = cls.get_user_role_key(user)
        if not role_key:
            return False

        clean_type = dashboard_type.strip().lower()

        if role_key == "state_auditor" and clean_type == "state_auditor":
            return True
        if role_key == "district_medical_officer" and clean_type == "dmo":
            return True
        if role_key == clean_type:
            return True

        return False
