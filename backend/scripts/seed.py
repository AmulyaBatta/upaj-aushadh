"""
UPAJ-AUSHADH Database Seeding Script.
Initializes the PostgreSQL database with realistic mock data for development and demonstration.
This script is fully idempotent, typed, uses SQLAlchemy 2.0 ORM, and uses transactions.
"""

import sys
import logging
import uuid
import random
from datetime import datetime, date, timedelta
from typing import Any, Dict, List, Tuple

from sqlalchemy import select, and_
from sqlalchemy.orm import Mapped, mapped_column, Session

from app.core.config import settings
from app.core.constants import (
    UserRole,
    FacilityWorkerRole,
    FacilityType,
    AttendanceStatus,
    AttendanceMethod,
    AttendanceVerificationStatus,
    StockRequestStatus,
    TransferRequestStatus,
    SupplyDeliveryStatus,
    AmbulanceTripStatus,
    NotificationPriority,
    NotificationType,
    NotificationModule,
    FacilityStatus,
    BedStatus,
    BedCategory,
    LabStatus,
    InventoryTransactionType,
    AIAlertType,
    RecommendationStatus,
    SupportedLanguage,
    FileType,
    GovDatasetType,
    ReportType
)
from app.core.security import hash_password
from app.database.connection import engine, SessionLocal, Base

# Setup logger for the seed execution
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("seed")


# ─────────────────────────────────────────────────────────────────────────────
# Inline Database Models (SQLAlchemy 2.0 mappings)
# Declared inline to guarantee script works even if backend model files are empty.
# ─────────────────────────────────────────────────────────────────────────────

from sqlalchemy import String, Integer, ForeignKey, DateTime, Date, Boolean, Numeric, JSON

class Role(Base):
    __tablename__ = "roles"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    description: Mapped[str] = mapped_column(String, nullable=True)

class Permission(Base):
    __tablename__ = "permissions"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    description: Mapped[str] = mapped_column(String, nullable=True)

class RolePermission(Base):
    __tablename__ = "role_permissions"
    role_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True)
    permission_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("permissions.id", ondelete="CASCADE"), primary_key=True)

class State(Base):
    __tablename__ = "states"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)

class District(Base):
    __tablename__ = "districts"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    state_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("states.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)

class Facility(Base):
    __tablename__ = "facilities"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    district_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("districts.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[str] = mapped_column(String(50), nullable=False)
    address: Mapped[str] = mapped_column(String, nullable=True)

class User(Base):
    __tablename__ = "users"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="SET NULL"), nullable=True)
    district_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("districts.id", ondelete="SET NULL"), nullable=True)
    state_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("states.id", ondelete="SET NULL"), nullable=True)
    role_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("roles.id", ondelete="RESTRICT"), nullable=False)
    username: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    first_name: Mapped[str] = mapped_column(String(100), nullable=True)
    last_name: Mapped[str] = mapped_column(String(100), nullable=True)
    phone: Mapped[str] = mapped_column(String(20), nullable=True)
    worker_role: Mapped[str] = mapped_column(String(100), nullable=True) # E.g. 'superintendent', 'pharmacist'
    deleted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)

class Attendance(Base):
    __tablename__ = "attendance"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    check_in: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    check_out: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    gps_lat_in: Mapped[float] = mapped_column(Numeric(9, 6), nullable=True)
    gps_lon_in: Mapped[float] = mapped_column(Numeric(9, 6), nullable=True)
    gps_lat_out: Mapped[float] = mapped_column(Numeric(9, 6), nullable=True)
    gps_lon_out: Mapped[float] = mapped_column(Numeric(9, 6), nullable=True)
    gps_verified_in: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    gps_verified_out: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    face_verified_in: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    face_verified_out: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    face_match_confidence_in: Mapped[float] = mapped_column(Numeric(5, 2), nullable=True)
    face_match_confidence_out: Mapped[float] = mapped_column(Numeric(5, 2), nullable=True)
    device_id_in: Mapped[str] = mapped_column(String(100), nullable=True)
    device_id_out: Mapped[str] = mapped_column(String(100), nullable=True)
    verification_status: Mapped[str] = mapped_column(String(50), default="PENDING", nullable=False)

class MedicineMaster(Base):
    __tablename__ = "medicine_master"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    generic_name: Mapped[str] = mapped_column(String(255), nullable=True)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    unit: Mapped[str] = mapped_column(String(50), nullable=False)
    hsn_code: Mapped[str] = mapped_column(String(20), nullable=True)

class MedicineInventory(Base):
    __tablename__ = "medicine_inventory"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    medicine_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("medicine_master.id", ondelete="RESTRICT"), nullable=False)
    batch_number: Mapped[str] = mapped_column(String(100), nullable=False)
    expiry_date: Mapped[date] = mapped_column(Date, nullable=False)
    quantity_available: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    min_threshold: Mapped[int] = mapped_column(Integer, default=10, nullable=False)

class InventoryTransaction(Base):
    __tablename__ = "inventory_transactions"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    medicine_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("medicine_master.id", ondelete="RESTRICT"), nullable=False)
    inventory_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("medicine_inventory.id", ondelete="SET NULL"), nullable=True)
    transaction_type: Mapped[str] = mapped_column(String(50), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    reference_id: Mapped[uuid.UUID] = mapped_column(nullable=True)
    performed_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    notes: Mapped[str] = mapped_column(String, nullable=True)

class BedStatusModel(Base):
    __tablename__ = "bed_status"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    bed_type: Mapped[str] = mapped_column(String(50), nullable=False)
    total_beds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    occupied_beds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

class PatientFootfall(Base):
    __tablename__ = "patient_footfall"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    opd_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    ipd_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    emergency_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

class LabTestsMaster(Base):
    __tablename__ = "lab_tests_master"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    test_name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=True)

class FacilityLabTest(Base):
    __tablename__ = "facility_lab_tests"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    lab_test_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("lab_tests_master.id", ondelete="RESTRICT"), nullable=False)
    is_available: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    daily_capacity: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

class StockRequest(Base):
    __tablename__ = "stock_requests"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    medicine_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("medicine_master.id", ondelete="RESTRICT"), nullable=False)
    quantity_requested: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="PENDING_SUPERINTENDENT", nullable=False)
    pharmacist_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    superintendent_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    superintendent_approved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    superintendent_remarks: Mapped[str] = mapped_column(String, nullable=True)
    dmo_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    dmo_approved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    dmo_remarks: Mapped[str] = mapped_column(String, nullable=True)
    supply_chain_dispatcher_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

class TransferRequest(Base):
    __tablename__ = "transfer_requests"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    source_facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    destination_facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    medicine_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("medicine_master.id", ondelete="RESTRICT"), nullable=False)
    batch_number: Mapped[str] = mapped_column(String(100), nullable=True)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="PENDING", nullable=False)
    requested_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    approved_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    approval_letter_url: Mapped[str] = mapped_column(String(1000), nullable=True)
    gate_pass_url: Mapped[str] = mapped_column(String(1000), nullable=True)
    assigned_driver_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    vehicle_details: Mapped[str] = mapped_column(String(255), nullable=True)
    delivery_status: Mapped[str] = mapped_column(String(50), default="NOT_STARTED", nullable=False)
    dispatched_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    delivered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)

class SupplyDelivery(Base):
    __tablename__ = "supply_deliveries"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    transfer_request_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("transfer_requests.id", ondelete="SET NULL"), nullable=True)
    stock_request_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("stock_requests.id", ondelete="SET NULL"), nullable=True)
    driver_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    vehicle_number: Mapped[str] = mapped_column(String(50), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="SCHEDULED", nullable=False)
    dispatched_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    delivered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)

class AmbulanceTrip(Base):
    __tablename__ = "ambulance_trips"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    driver_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    vehicle_number: Mapped[str] = mapped_column(String(50), nullable=False)
    patient_name: Mapped[str] = mapped_column(String(100), nullable=True)
    start_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    end_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    start_location: Mapped[str] = mapped_column(String(255), nullable=True)
    end_location: Mapped[str] = mapped_column(String(255), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="ACTIVE", nullable=False)

class Notification(Base):
    __tablename__ = "notifications"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    sender_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    receiver_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="SET NULL"), nullable=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(String, nullable=False)
    priority: Mapped[str] = mapped_column(String(20), default="LOW", nullable=False)
    escalation_level: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    module: Mapped[str] = mapped_column(String(50), nullable=False)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    read_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)

class ForecastResult(Base):
    __tablename__ = "forecast_results"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    medicine_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("medicine_master.id", ondelete="RESTRICT"), nullable=False)
    forecast_date: Mapped[date] = mapped_column(Date, nullable=False)
    predicted_demand: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False)
    confidence_lower: Mapped[float] = mapped_column(Numeric(10, 2), nullable=True)
    confidence_upper: Mapped[float] = mapped_column(Numeric(10, 2), nullable=True)
    model_version: Mapped[str] = mapped_column(String(50), nullable=False)
    run_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)

class FacilityScore(Base):
    __tablename__ = "facility_scores"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    facility_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False)
    evaluation_date: Mapped[date] = mapped_column(Date, nullable=False)
    performance_score: Mapped[float] = mapped_column(Numeric(5, 2), nullable=False)
    stockout_risk_score: Mapped[float] = mapped_column(Numeric(5, 2), nullable=False)
    reporting_compliance_score: Mapped[float] = mapped_column(Numeric(5, 2), nullable=False)
    details: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=True)

class CSVImportHistory(Base):
    __tablename__ = "csv_import_history"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    imported_by: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    dataset_type: Mapped[str] = mapped_column(String(100), nullable=False)
    imported_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    row_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)
    error_log: Mapped[str] = mapped_column(String, nullable=True)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    action: Mapped[str] = mapped_column(String(255), nullable=False)
    table_name: Mapped[str] = mapped_column(String(100), nullable=False)
    record_id: Mapped[uuid.UUID] = mapped_column(nullable=False)
    old_values: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=True)
    new_values: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=True)
    ip_address: Mapped[str] = mapped_column(String(45), nullable=True)


# ─────────────────────────────────────────────────────────────────────────────
# Seeding Logic Definition
# ─────────────────────────────────────────────────────────────────────────────

def seed_database() -> None:
    """Main database seeding orchestration function."""
    logger.info("Initializing database schema...")
    Base.metadata.create_all(bind=engine)
    
    db: Session = SessionLocal()
    try:
        # 1. Roles
        print("Seeding Roles...")
        roles_map = seed_roles(db)
        print("✓ Completed")

        # 2. Permissions
        print("Seeding Permissions...")
        permissions_map = seed_permissions(db)
        print("✓ Completed")

        # 3. Role-Permissions
        print("Seeding Role-Permissions...")
        seed_role_permissions(db, roles_map, permissions_map)
        print("✓ Completed")

        # 4. States
        print("Seeding States...")
        state_ap = seed_states(db)
        print("✓ Completed")

        # 5. Districts
        print("Seeding Districts...")
        districts_map = seed_districts(db, state_ap.id)
        print("✓ Completed")

        # 6. Facilities
        print("Seeding Facilities...")
        facilities_list = seed_facilities(db, districts_map)
        print("✓ Completed")

        # 7. Users
        print("Seeding Users...")
        users_list, drivers_map = seed_users(db, roles_map, state_ap, districts_map, facilities_list)
        print("✓ Completed")

        # 8. Medicine Master
        print("Seeding Medicine Master...")
        medicines_list = seed_medicines(db)
        print("✓ Completed")

        # 9. Lab Test Master
        print("Seeding Lab Test Master...")
        lab_tests_list = seed_lab_tests(db)
        print("✓ Completed")

        # 10. Facility Lab Tests
        print("Seeding Facility Lab Tests...")
        seed_facility_lab_tests(db, facilities_list, lab_tests_list)
        print("✓ Completed")

        # 11. Bed Status
        print("Seeding Bed Status...")
        seed_beds(db, facilities_list)
        print("✓ Completed")

        # 12. Medicine Inventory
        print("Seeding Medicine Inventory...")
        inventory_list = seed_inventory(db, facilities_list, medicines_list)
        print("✓ Completed")

        # 13. Inventory Transactions
        print("Seeding Inventory Transactions...")
        seed_inventory_transactions(db, facilities_list, medicines_list, inventory_list, users_list)
        print("✓ Completed")

        # 14. Patient Footfall
        print("Seeding Patient Footfall...")
        seed_patient_footfall(db, facilities_list)
        print("✓ Completed")

        # 15. Facility Scores
        print("Seeding Facility Scores...")
        seed_facility_scores(db, facilities_list)
        print("✓ Completed")

        # 16. Forecast Results
        print("Seeding Forecast Results...")
        seed_forecast_results(db, facilities_list, medicines_list)
        print("✓ Completed")

        # 17. Attendance Records
        print("Seeding Attendance Records...")
        seed_attendance(db, facilities_list, users_list)
        print("✓ Completed")

        # 18. Notifications
        print("Seeding Notifications...")
        seed_notifications(db, facilities_list, users_list)
        print("✓ Completed")

        # 19. Stock Requests
        print("Seeding Stock Requests...")
        stock_reqs_list = seed_stock_requests(db, facilities_list, medicines_list, users_list)
        print("✓ Completed")

        # 20. Transfer Requests
        print("Seeding Transfer Requests...")
        transfer_reqs_list = seed_transfer_requests(db, facilities_list, medicines_list, users_list, drivers_map)
        print("✓ Completed")

        # 21. Ambulance Trips
        print("Seeding Ambulance Trips...")
        seed_ambulance_trips(db, facilities_list, drivers_map)
        print("✓ Completed")

        # 22. Supply Deliveries
        print("Seeding Supply Deliveries...")
        seed_supply_deliveries(db, stock_reqs_list, transfer_reqs_list, drivers_map)
        print("✓ Completed")

        # 23. CSV Import History
        print("Seeding CSV Import History...")
        seed_csv_imports(db, users_list)
        print("✓ Completed")

        db.commit()
        print("\nDatabase seeded successfully.")

    except Exception as e:
        db.rollback()
        logger.error(f"Seeding failed and transaction was rolled back: {e}", exc_info=True)
        sys.exit(1)
    finally:
        db.close()


# ─────────────────────────────────────────────────────────────────────────────
# Seeding Step Functions
# ─────────────────────────────────────────────────────────────────────────────

def seed_roles(db: Session) -> Dict[str, Role]:
    roles_map = {}
    for role_enum in UserRole:
        role_name = role_enum.value
        role = db.query(Role).filter(Role.name == role_name).first()
        if not role:
            role = Role(
                name=role_name,
                description=f"System access level for {role_name.replace('_', ' ').title()}"
            )
            db.add(role)
            db.flush()
        roles_map[role_name] = role
    return roles_map


def seed_permissions(db: Session) -> Dict[str, Permission]:
    from app.core.permissions import Permission as PermissionEnum
    permissions_map = {}
    for perm_enum in PermissionEnum:
        perm_name = perm_enum.value
        perm = db.query(Permission).filter(Permission.name == perm_name).first()
        if not perm:
            perm = Permission(
                name=perm_name,
                description=f"Permission to {perm_name.replace('_', ' ')}"
            )
            db.add(perm)
            db.flush()
        permissions_map[perm_name] = perm
    return permissions_map


def seed_role_permissions(db: Session, roles_map: Dict[str, Role], permissions_map: Dict[str, Permission]) -> None:
    from app.core.permissions import ROLE_PERMISSIONS
    for role_name, perms_set in ROLE_PERMISSIONS.items():
        # Maps user-facing role_permissions to parent UserRole
        parent_role_name = role_name
        if role_name in [r.value for r in FacilityWorkerRole]:
            parent_role_name = UserRole.FACILITY_WORKER.value

        role_obj = roles_map.get(parent_role_name)
        if not role_obj:
            continue

        for perm_enum in perms_set:
            perm_obj = permissions_map.get(perm_enum.value)
            if not perm_obj:
                continue

            # Verify if relation already exists
            exists = db.query(RolePermission).filter(
                and_(RolePermission.role_id == role_obj.id, RolePermission.permission_id == perm_obj.id)
            ).first()
            if not exists:
                role_perm = RolePermission(role_id=role_obj.id, permission_id=perm_obj.id)
                db.add(role_perm)
    db.flush()


def seed_states(db: Session) -> State:
    state_name = "Andhra Pradesh"
    state = db.query(State).filter(State.name == state_name).first()
    if not state:
        state = State(name=state_name)
        db.add(state)
        db.flush()
    return state


def seed_districts(db: Session, state_id: uuid.UUID) -> Dict[str, District]:
    districts = ["Visakhapatnam", "Guntur", "Krishna", "Anakapalli", "NTR", "Kakinada", "East Godavari", "West Godavari"]
    districts_map = {}
    for dist_name in districts:
        dist = db.query(District).filter(and_(District.state_id == state_id, District.name == dist_name)).first()
        if not dist:
            dist = District(state_id=state_id, name=dist_name)
            db.add(dist)
            db.flush()
        districts_map[dist_name] = dist
    return districts_map


def seed_facilities(db: Session, districts_map: Dict[str, District]) -> List[Facility]:
    facilities_list = []
    # Seed 1 PHC and 1 CHC per district
    for dist_name, dist_obj in districts_map.items():
        # PHC
        phc_name = f"{dist_name} Primary Health Centre"
        phc = db.query(Facility).filter(Facility.name == phc_name).first()
        if not phc:
            phc = Facility(
                district_id=dist_obj.id,
                name=phc_name,
                type=FacilityType.PHC.value,
                address=f"Rural Main Road, {dist_name} District, Andhra Pradesh"
            )
            db.add(phc)
            db.flush()
        facilities_list.append(phc)

        # CHC
        chc_name = f"{dist_name} Community Health Centre"
        chc = db.query(Facility).filter(Facility.name == chc_name).first()
        if not chc:
            chc = Facility(
                district_id=dist_obj.id,
                name=chc_name,
                type=FacilityType.CHC.value,
                address=f"National Highway Junction, {dist_name} District, Andhra Pradesh"
            )
            db.add(chc)
            db.flush()
        facilities_list.append(chc)
    return facilities_list


def seed_users(
    db: Session,
    roles_map: Dict[str, Role],
    state_ap: State,
    districts_map: Dict[str, District],
    facilities_list: List[Facility]
) -> Tuple[List[User], Dict[str, List[User]]]:
    users_list = []
    drivers_map = {"ambulance": [], "supply": []}
    default_password_hash = hash_password("password123")

    # 1. State Auditor
    auditor_username = "state_auditor_ap"
    auditor = db.query(User).filter(User.username == auditor_username).first()
    if not auditor:
        auditor = User(
            state_id=state_ap.id,
            role_id=roles_map[UserRole.STATE_AUDITOR.value].id,
            username=auditor_username,
            email="auditor.health@ap.gov.in",
            password_hash=default_password_hash,
            first_name="Srinivas",
            last_name="Rao",
            phone="9876543210"
        )
        db.add(auditor)
        db.flush()
    users_list.append(auditor)

    # 2. DMO for each District
    for dist_name, dist_obj in districts_map.items():
        dmo_username = f"dmo_{dist_name.lower()}"
        dmo = db.query(User).filter(User.username == dmo_username).first()
        if not dmo:
            dmo = User(
                district_id=dist_obj.id,
                state_id=state_ap.id,
                role_id=roles_map[UserRole.DISTRICT_MEDICAL_OFFICER.value].id,
                username=dmo_username,
                email=f"dmo.{dist_name.lower()}@ap.gov.in",
                password_hash=default_password_hash,
                first_name="Dr. Lakshmi",
                last_name="Prasad",
                phone="9876543211"
            )
            db.add(dmo)
            db.flush()
        users_list.append(dmo)

    # 3. Staff for every Facility (PHC and CHC)
    staff_roles = [
        FacilityWorkerRole.SUPERINTENDENT,
        FacilityWorkerRole.PHARMACIST,
        FacilityWorkerRole.MEDICAL_OFFICER,
        FacilityWorkerRole.DUTY_NURSE,
        FacilityWorkerRole.LAB_TECHNICIAN,
        FacilityWorkerRole.REGISTRATION_CLERK
    ]

    for facility in facilities_list:
        dist_obj = db.query(District).filter(District.id == facility.district_id).first()
        dist_name = dist_obj.name if dist_obj else "unknown"
        fac_slug = facility.name.lower().replace(" ", "_")

        for w_role in staff_roles:
            staff_username = f"{fac_slug}_{w_role.value}"
            staff = db.query(User).filter(User.username == staff_username).first()
            if not staff:
                staff = User(
                    facility_id=facility.id,
                    district_id=facility.district_id,
                    state_id=state_ap.id,
                    role_id=roles_map[UserRole.FACILITY_WORKER.value].id,
                    username=staff_username,
                    email=f"{staff_username}@ap.gov.in",
                    password_hash=default_password_hash,
                    first_name=w_role.value.replace("_", " ").title(),
                    last_name="Kumar",
                    phone="9876543212",
                    worker_role=w_role.value
                )
                db.add(staff)
                db.flush()
            users_list.append(staff)

    # 4. Ambulance & Supply Drivers (Seed 5 each)
    for i in range(1, 6):
        # Ambulance Driver
        amb_username = f"driver_ambulance_{i}"
        driver_amb = db.query(User).filter(User.username == amb_username).first()
        if not driver_amb:
            driver_amb = User(
                state_id=state_ap.id,
                role_id=roles_map[UserRole.AMBULANCE_DRIVER.value].id,
                username=amb_username,
                email=f"{amb_username}@ap.gov.in",
                password_hash=default_password_hash,
                first_name=f"Raju_{i}",
                last_name="Ambulance",
                phone=f"900000000{i}"
            )
            db.add(driver_amb)
            db.flush()
        users_list.append(driver_amb)
        drivers_map["ambulance"].append(driver_amb)

        # Supply Driver
        sup_username = f"driver_supply_{i}"
        driver_sup = db.query(User).filter(User.username == sup_username).first()
        if not driver_sup:
            driver_sup = User(
                state_id=state_ap.id,
                role_id=roles_map[UserRole.SUPPLY_DRIVER.value].id,
                username=sup_username,
                email=f"{sup_username}@ap.gov.in",
                password_hash=default_password_hash,
                first_name=f"Somu_{i}",
                last_name="Supply",
                phone=f"911111111{i}"
            )
            db.add(driver_sup)
            db.flush()
        users_list.append(driver_sup)
        drivers_map["supply"].append(driver_sup)

    return users_list, drivers_map


def seed_medicines(db: Session) -> List[MedicineMaster]:
    # 55 Essential Medicines covering EML
    medicines_data = [
        ("MED-001", "Paracetamol 500mg", "Paracetamol", "Analgesic/Antipyretic", "tablet", "30049011", 500),
        ("MED-002", "Amoxicillin 500mg", "Amoxicillin", "Antibiotic", "strip", "30041010", 200),
        ("MED-003", "Metformin 500mg", "Metformin", "Antidiabetic", "tablet", "30049081", 400),
        ("MED-004", "Amlodipine 5mg", "Amlodipine", "Antihypertensive", "tablet", "30049099", 300),
        ("MED-005", "Ibuprofen 400mg", "Ibuprofen", "NSAID/Analgesic", "tablet", "30049012", 200),
        ("MED-006", "Cetirizine 10mg", "Cetirizine", "Antihistamine", "tablet", "30049039", 150),
        ("MED-007", "Azithromycin 500mg", "Azithromycin", "Antibiotic", "strip", "30042019", 100),
        ("MED-008", "Ciprofloxacin 500mg", "Ciprofloxacin", "Antibiotic", "tablet", "30042013", 150),
        ("MED-009", "Oral Rehydration Salts (ORS)", "ORS", "Oral Rehydration", "sachet", "30049019", 1000),
        ("MED-010", "Zinc Sulfate 20mg", "Zinc Sulfate", "Mineral Supplement", "tablet", "30049099", 500),
        ("MED-011", "Albendazole 400mg", "Albendazole", "Anthelmintic", "tablet", "30049099", 100),
        ("MED-012", "Pantoprazole 40mg", "Pantoprazole", "Proton Pump Inhibitor", "tablet", "30049099", 300),
        ("MED-013", "Domperidone 10mg", "Domperidone", "Antiemetic", "tablet", "30049099", 200),
        ("MED-014", "Salbutamol 2mg", "Salbutamol", "Bronchodilator", "tablet", "30049032", 150),
        ("MED-015", "Atorvastatin 10mg", "Atorvastatin", "Lipid Lowering", "tablet", "30049099", 250),
        ("MED-016", "Losartan 50mg", "Losartan", "Antihypertensive", "tablet", "30049099", 200),
        ("MED-017", "Glibenclamide 5mg", "Glibenclamide", "Antidiabetic", "tablet", "30049081", 150),
        ("MED-018", "Folic Acid 5mg", "Folic Acid", "Anemia Supplement", "tablet", "30049099", 500),
        ("MED-019", "Iron & Folic Acid", "Iron + Folic Acid", "Anemia Supplement", "tablet", "30049099", 1000),
        ("MED-020", "Calcium & Vitamin D3", "Calcium + Vit D3", "Mineral Supplement", "tablet", "30049099", 800),
        ("MED-021", "Levothyroxine 50mcg", "Levothyroxine", "Thyroid Hormone", "tablet", "30049099", 150),
        ("MED-022", "Ranitidine 150mg", "Ranitidine", "H2 Blocker", "tablet", "30049099", 350),
        ("MED-023", "Diclofenac 50mg", "Diclofenac", "Analgesic", "tablet", "30049012", 300),
        ("MED-024", "Doxycycline 100mg", "Doxycycline", "Antibiotic", "strip", "30042012", 100),
        ("MED-025", "Erythromycin 250mg", "Erythromycin", "Antibiotic", "tablet", "30042011", 100),
        ("MED-026", "Metronidazole 400mg", "Metronidazole", "Antiprotozoal", "tablet", "30049099", 200),
        ("MED-027", "Artesunate 60mg", "Artesunate", "Antimalarial", "vial", "30049099", 50),
        ("MED-028", "Chloroquine 150mg", "Chloroquine", "Antimalarial", "tablet", "30049099", 300),
        ("MED-029", "Primaquine 7.5mg", "Primaquine", "Antimalarial", "tablet", "30049099", 200),
        ("MED-030", "Oseltamivir 75mg", "Oseltamivir", "Antiviral", "strip", "30049099", 50),
        ("MED-031", "Multivitamin Supplement", "Multivitamin", "Vitamin Supplement", "tablet", "30049099", 1000),
        ("MED-032", "Vitamin C 500mg", "Ascorbic Acid", "Vitamin Supplement", "tablet", "30049099", 500),
        ("MED-033", "Vitamin B-Complex", "B-Complex", "Vitamin Supplement", "tablet", "30049099", 1000),
        ("MED-034", "Atenolol 50mg", "Atenolol", "Antihypertensive", "tablet", "30049099", 200),
        ("MED-035", "Enalapril 5mg", "Enalapril", "Antihypertensive", "tablet", "30049099", 200),
        ("MED-036", "Spironolactone 25mg", "Spironolactone", "Diuretic", "tablet", "30049099", 100),
        ("MED-037", "Furosemide 40mg", "Furosemide", "Diuretic", "tablet", "30049099", 150),
        ("MED-038", "Hydrochlorothiazide 12.5mg", "Hydrochlorothiazide", "Diuretic", "tablet", "30049099", 150),
        ("MED-039", "Insulin Human 40IU/ml", "Insulin Human", "Antidiabetic", "vial", "30043110", 30),
        ("MED-040", "Hydrocortisone 100mg", "Hydrocortisone", "Corticosteroid", "vial", "30043912", 40),
        ("MED-041", "Dexamethasone 0.5mg", "Dexamethasone", "Corticosteroid", "tablet", "30043912", 200),
        ("MED-042", "Prednisolone 5mg", "Prednisolone", "Corticosteroid", "tablet", "30043912", 300),
        ("MED-043", "Salbutamol Inhaler 100mcg", "Salbutamol", "Bronchodilator", "inhaler", "30049032", 50),
        ("MED-044", "Montelukast 10mg", "Montelukast", "Antiasthmatic", "tablet", "30049099", 150),
        ("MED-045", "Ambroxol Cough Syrup", "Ambroxol", "Mucolytic", "bottle", "30049039", 100),
        ("MED-046", "Paracetamol Syrup", "Paracetamol", "Analgesic/Antipyretic", "bottle", "30049011", 200),
        ("MED-047", "Amoxicillin Dry Syrup", "Amoxicillin", "Antibiotic", "bottle", "30041010", 150),
        ("MED-048", "Benzylpenicillin 10Lakh IU", "Penicillin G", "Antibiotic", "vial", "30041090", 100),
        ("MED-049", "Gentamicin 80mg", "Gentamicin", "Antibiotic", "vial", "30042014", 100),
        ("MED-050", "Ceftriaxone 1g", "Ceftriaxone", "Antibiotic", "vial", "30042016", 150),
        ("MED-051", "Tetanus Toxoid Vaccine", "Tetanus Vaccine", "Vaccine", "vial", "30022013", 100),
        ("MED-052", "BCG Vaccine", "BCG Vaccine", "Vaccine", "vial", "30022011", 50),
        ("MED-053", "Oral Polio Vaccine", "OPV", "Vaccine", "vial", "30022015", 200),
        ("MED-054", "Hepatitis B Vaccine", "Hep B Vaccine", "Vaccine", "vial", "30022019", 100),
        ("MED-055", "Rabies Vaccine", "Rabies Vaccine", "Vaccine", "vial", "30022019", 50)
    ]

    medicines_list = []
    for code, name, generic, category, unit, hsn, min_t in medicines_data:
        med = db.query(MedicineMaster).filter(MedicineMaster.name == name).first()
        if not med:
            med = MedicineMaster(
                name=name,
                generic_name=generic,
                category=category,
                unit=unit,
                hsn_code=hsn
            )
            db.add(med)
            db.flush()
        medicines_list.append(med)
    return medicines_list


def seed_lab_tests(db: Session) -> List[LabTestsMaster]:
    lab_tests_data = [
        ("Complete Blood Count (CBC)", "Hematology"),
        ("Blood Sugar (Fasting & Post-Prandial)", "Biochemistry"),
        ("Malaria Antigen Test", "Parasitology"),
        ("Dengue NS1 Antigen Test", "Serology"),
        ("Widal Test (Typhoid)", "Serology"),
        ("Hemoglobin Estimation", "Hematology"),
        ("Urine Routine & Microscopy", "Urinalysis"),
        ("Urine Pregnancy Test", "Clinical Pathology")
    ]

    lab_tests_list = []
    for name, cat in lab_tests_data:
        test = db.query(LabTestsMaster).filter(LabTestsMaster.test_name == name).first()
        if not test:
            test = LabTestsMaster(test_name=name, category=cat)
            db.add(test)
            db.flush()
        lab_tests_list.append(test)
    return lab_tests_list


def seed_facility_lab_tests(db: Session, facilities_list: List[Facility], lab_tests_list: List[LabTestsMaster]) -> None:
    for facility in facilities_list:
        for test in lab_tests_list:
            exists = db.query(FacilityLabTest).filter(
                and_(FacilityLabTest.facility_id == facility.id, FacilityLabTest.lab_test_id == test.id)
            ).first()
            if not exists:
                facility_test = FacilityLabTest(
                    facility_id=facility.id,
                    lab_test_id=test.id,
                    is_available=True,
                    daily_capacity=random.choice([20, 30, 50, 100])
                )
                db.add(facility_test)
    db.flush()


def seed_beds(db: Session, facilities_list: List[Facility]) -> None:
    categories = [
        (BedCategory.GENERAL, 30, 15),
        (BedCategory.EMERGENCY, 10, 4),
        (BedCategory.MATERNITY, 15, 6),
        (BedCategory.ICU, 5, 2)
    ]

    for facility in facilities_list:
        for cat, total, occ in categories:
            # CHCs get the full count, PHCs get about 30% of it
            scale = 1.0 if facility.type == FacilityType.CHC.value else 0.3
            total_scaled = max(1, int(total * scale))
            occ_scaled = min(total_scaled, int(occ * scale))

            exists = db.query(BedStatusModel).filter(
                and_(BedStatusModel.facility_id == facility.id, BedStatusModel.bed_type == cat.value)
            ).first()
            if not exists:
                bed_status = BedStatusModel(
                    facility_id=facility.id,
                    bed_type=cat.value,
                    total_beds=total_scaled,
                    occupied_beds=occ_scaled
                )
                db.add(bed_status)
    db.flush()


def seed_inventory(db: Session, facilities_list: List[Facility], medicines_list: List[MedicineMaster]) -> List[MedicineInventory]:
    inventory_list = []
    # Seed inventory for each facility
    for facility in facilities_list:
        # Determine facility health color randomly to showcase Green, Yellow, Red
        health_roll = random.choice([FacilityStatus.GREEN, FacilityStatus.YELLOW, FacilityStatus.RED])
        
        for idx, medicine in enumerate(medicines_list):
            batch_num = f"B-{1000 + idx}"
            expiry = date.today() + timedelta(days=random.randint(180, 730))

            # Modify seed quantities based on mock health status
            if health_roll == FacilityStatus.GREEN:
                qty = random.randint(100, 500)
                min_t = 50
            elif health_roll == FacilityStatus.YELLOW:
                # Yellow: Borderline or low on some items
                qty = random.choice([random.randint(10, 40), random.randint(150, 300)])
                min_t = 50
            else:
                # Red: Out of stock or critically low
                qty = random.choice([0, random.randint(1, 9)])
                min_t = 50

            exists = db.query(MedicineInventory).filter(
                and_(
                    MedicineInventory.facility_id == facility.id,
                    MedicineInventory.medicine_id == medicine.id,
                    MedicineInventory.batch_number == batch_num
                )
            ).first()
            if not exists:
                inv = MedicineInventory(
                    facility_id=facility.id,
                    medicine_id=medicine.id,
                    batch_number=batch_num,
                    expiry_date=expiry,
                    quantity_available=qty,
                    min_threshold=min_t
                )
                db.add(inv)
                db.flush()
                inventory_list.append(inv)
            else:
                inventory_list.append(exists)
    return inventory_list


def seed_inventory_transactions(
    db: Session,
    facilities_list: List[Facility],
    medicines_list: List[MedicineMaster],
    inventory_list: List[MedicineInventory],
    users_list: List[User]
) -> None:
    # Get a pharmacist
    pharmacist = next((u for u in users_list if u.worker_role == FacilityWorkerRole.PHARMACIST.value), users_list[0])

    # Add transactions for first 5 inventories
    for i in range(min(5, len(inventory_list))):
        inv = inventory_list[i]
        
        # Transaction 1: Initial Receive
        rx_tx = db.query(InventoryTransaction).filter(
            and_(
                InventoryTransaction.inventory_id == inv.id,
                InventoryTransaction.transaction_type == InventoryTransactionType.RECEIVED.value
            )
        ).first()
        if not rx_tx:
            rx_tx = InventoryTransaction(
                facility_id=inv.facility_id,
                medicine_id=inv.medicine_id,
                inventory_id=inv.id,
                transaction_type=InventoryTransactionType.RECEIVED.value,
                quantity=200,
                performed_by=pharmacist.id,
                notes="Initial seeding stock received from central warehouse"
            )
            db.add(rx_tx)

        # Transaction 2: Dispense
        dispense_tx = db.query(InventoryTransaction).filter(
            and_(
                InventoryTransaction.inventory_id == inv.id,
                InventoryTransaction.transaction_type == InventoryTransactionType.ISSUED.value
            )
        ).first()
        if not dispense_tx:
            dispense_tx = InventoryTransaction(
                facility_id=inv.facility_id,
                medicine_id=inv.medicine_id,
                inventory_id=inv.id,
                transaction_type=InventoryTransactionType.ISSUED.value,
                quantity=15,
                performed_by=pharmacist.id,
                notes="Dispensed to OPD pharmacy patients"
            )
            db.add(dispense_tx)
    db.flush()


def seed_patient_footfall(db: Session, facilities_list: List[Facility]) -> None:
    for facility in facilities_list:
        for i in range(90):
            day = date.today() - timedelta(days=i)
            # Check if footfall already exists
            exists = db.query(PatientFootfall).filter(
                and_(PatientFootfall.facility_id == facility.id, PatientFootfall.date == day)
            ).first()
            if not exists:
                # CHCs get more patients than PHCs
                mult = 3.0 if facility.type == FacilityType.CHC.value else 1.0
                footfall = PatientFootfall(
                    facility_id=facility.id,
                    date=day,
                    opd_count=int(random.randint(50, 150) * mult),
                    ipd_count=int(random.randint(5, 20) * mult),
                    emergency_count=int(random.randint(2, 10) * mult)
                )
                db.add(footfall)
    db.flush()


def seed_facility_scores(db: Session, facilities_list: List[Facility]) -> None:
    for facility in facilities_list:
        eval_date = date.today() - timedelta(days=1)
        exists = db.query(FacilityScore).filter(
            and_(FacilityScore.facility_id == facility.id, FacilityScore.evaluation_date == eval_date)
        ).first()
        if not exists:
            score = FacilityScore(
                facility_id=facility.id,
                evaluation_date=eval_date,
                performance_score=random.randint(65, 95),
                stockout_risk_score=random.randint(10, 45),
                reporting_compliance_score=random.randint(80, 99),
                details={"last_audit_duration": "4 hours", "compliance_flags": []}
            )
            db.add(score)
    db.flush()


def seed_forecast_results(db: Session, facilities_list: List[Facility], medicines_list: List[MedicineMaster]) -> None:
    for facility in facilities_list:
        for i in range(1, 8):  # 7-day forecast
            forecast_date = date.today() + timedelta(days=i)
            for med in medicines_list[:5]:  # Forecast first 5 medicines
                exists = db.query(ForecastResult).filter(
                    and_(
                        ForecastResult.facility_id == facility.id,
                        ForecastResult.medicine_id == med.id,
                        ForecastResult.forecast_date == forecast_date
                    )
                ).first()
                if not exists:
                    forecast = ForecastResult(
                        facility_id=facility.id,
                        medicine_id=med.id,
                        forecast_date=forecast_date,
                        predicted_demand=random.randint(20, 80),
                        confidence_lower=random.randint(10, 40),
                        confidence_upper=random.randint(50, 100),
                        model_version="demand_forecasting_v1",
                        run_date=datetime.now()
                    )
                    db.add(forecast)
    db.flush()


def seed_attendance(db: Session, facilities_list: List[Facility], users_list: List[User]) -> None:
    for user in users_list:
        # Only record attendance for workers with facility_id
        if not user.facility_id:
            continue
            
        for i in range(30):
            day = date.today() - timedelta(days=i)
            # Create timestamp at 9:00 AM IST on that day
            checkin_time = datetime(day.year, day.month, day.day, 9, random.randint(0, 15))
            
            exists = db.query(Attendance).filter(
                and_(
                    Attendance.user_id == user.id,
                    Attendance.facility_id == user.facility_id,
                    Attendance.check_in >= datetime(day.year, day.month, day.day, 0, 0),
                    Attendance.check_in <= datetime(day.year, day.month, day.day, 23, 59)
                )
            ).first()
            if not exists:
                att_status = random.choice([
                    AttendanceVerificationStatus.VERIFIED.value,
                    AttendanceVerificationStatus.VERIFIED.value,
                    AttendanceVerificationStatus.VERIFIED.value,
                    AttendanceVerificationStatus.FACE_MISMATCH.value,
                    AttendanceVerificationStatus.OUTSIDE_GEOFENCE.value
                ])
                gps_v = att_status == AttendanceVerificationStatus.VERIFIED.value
                face_v = att_status == AttendanceVerificationStatus.VERIFIED.value
                
                attendance = Attendance(
                    user_id=user.id,
                    facility_id=user.facility_id,
                    check_in=checkin_time,
                    check_out=checkin_time + timedelta(hours=8),
                    gps_lat_in=17.6868,
                    gps_lon_in=83.2185,
                    gps_verified_in=gps_v,
                    face_verified_in=face_v,
                    face_match_confidence_in=random.uniform(70.0, 99.0),
                    device_id_in=f"DEV-{user.username[:4].upper()}",
                    verification_status="VERIFIED" if att_status == AttendanceVerificationStatus.VERIFIED.value else "REJECTED"
                )
                db.add(attendance)
    db.flush()


def seed_notifications(db: Session, facilities_list: List[Facility], users_list: List[User]) -> None:
    dmos = [u for u in users_list if u.role_id == db.query(Role).filter(Role.name == UserRole.DISTRICT_MEDICAL_OFFICER.value).first().id]
    superintendents = [u for u in users_list if u.worker_role == FacilityWorkerRole.SUPERINTENDENT.value]

    if dmos and superintendents:
        for idx, super_user in enumerate(superintendents[:5]):
            dmo_user = dmos[0] # Dispatch DMO as receiver
            exists = db.query(Notification).filter(
                and_(Notification.sender_id == super_user.id, Notification.receiver_id == dmo_user.id)
            ).first()
            if not exists:
                notif = Notification(
                    sender_id=super_user.id,
                    receiver_id=dmo_user.id,
                    facility_id=super_user.facility_id,
                    title="Critical Stock Warning",
                    message="AI models predict severe stockout of Paracetamol 500mg within the next 3 days.",
                    priority=NotificationPriority.CRITICAL.value,
                    module=NotificationModule.FORECAST.value
                )
                db.add(notif)
    db.flush()


def seed_stock_requests(
    db: Session,
    facilities_list: List[Facility],
    medicines_list: List[MedicineMaster],
    users_list: List[User]
) -> List[StockRequest]:
    stock_reqs_list = []
    
    # Get staff members from a sample facility
    target_facility = facilities_list[0]
    pharmacist = next((u for u in users_list if u.facility_id == target_facility.id and u.worker_role == FacilityWorkerRole.PHARMACIST.value), None)
    superintendent = next((u for u in users_list if u.facility_id == target_facility.id and u.worker_role == FacilityWorkerRole.SUPERINTENDENT.value), None)
    dmo = next((u for u in users_list if u.district_id == target_facility.district_id and u.role_id == db.query(Role).filter(Role.name == UserRole.DISTRICT_MEDICAL_OFFICER.value).first().id), None)

    if pharmacist and superintendent and dmo:
        statuses = [
            (StockRequestStatus.PENDING_SUPERINTENDENT_APPROVAL.value, 150),
            (StockRequestStatus.APPROVED_BY_DMO.value, 300),
            (StockRequestStatus.REJECTED_BY_SUPERINTENDENT.value, 100),
            (StockRequestStatus.FULFILLED.value, 500)
        ]
        
        for idx, (status, qty) in enumerate(statuses):
            med = medicines_list[idx % len(medicines_list)]
            exists = db.query(StockRequest).filter(
                and_(
                    StockRequest.pharmacist_id == pharmacist.id,
                    StockRequest.medicine_id == med.id,
                    StockRequest.quantity_requested == qty
                )
            ).first()
            if not exists:
                req = StockRequest(
                    facility_id=target_facility.id,
                    medicine_id=med.id,
                    quantity_requested=qty,
                    status=status,
                    pharmacist_id=pharmacist.id,
                    superintendent_id=superintendent.id,
                    superintendent_remarks="Approve request due to local shortages" if "APPROVED" in status or "FULFILLED" in status or "DMO" in status else "Denied: sufficient stock locally",
                    superintendent_approved_at=datetime.now() - timedelta(days=2),
                    dmo_id=dmo.id if "DMO" in status or "FULFILLED" in status else None,
                    dmo_remarks="Digital signature voucher issued" if "DMO" in status or "FULFILLED" in status else None,
                    dmo_approved_at=datetime.now() - timedelta(days=1) if "DMO" in status or "FULFILLED" in status else None
                )
                db.add(req)
                db.flush()
                stock_reqs_list.append(req)
            else:
                stock_reqs_list.append(exists)
    return stock_reqs_list


def seed_transfer_requests(
    db: Session,
    facilities_list: List[Facility],
    medicines_list: List[MedicineMaster],
    users_list: List[User],
    drivers_map: Dict[str, List[User]]
) -> List[TransferRequest]:
    transfer_reqs_list = []
    if len(facilities_list) >= 2:
        src_fac = facilities_list[0]
        dest_fac = facilities_list[1]
        
        # Find pharmacist/MO for requester and DMO for approver
        pharmacist = next((u for u in users_list if u.facility_id == src_fac.id and u.worker_role == FacilityWorkerRole.PHARMACIST.value), None)
        dmo = next((u for u in users_list if u.district_id == src_fac.district_id and u.role_id == db.query(Role).filter(Role.name == UserRole.DISTRICT_MEDICAL_OFFICER.value).first().id), None)
        driver = drivers_map["supply"][0] if drivers_map["supply"] else None

        if pharmacist and dmo and driver:
            statuses = [
                (TransferRequestStatus.PENDING.value, 100),
                (TransferRequestStatus.COMPLETED.value, 200)
            ]
            
            for idx, (status, qty) in enumerate(statuses):
                med = medicines_list[idx % len(medicines_list)]
                exists = db.query(TransferRequest).filter(
                    and_(
                        TransferRequest.source_facility_id == src_fac.id,
                        TransferRequest.destination_facility_id == dest_fac.id,
                        TransferRequest.medicine_id == med.id,
                        TransferRequest.quantity == qty
                    )
                ).first()
                if not exists:
                    req = TransferRequest(
                        source_facility_id=src_fac.id,
                        destination_facility_id=dest_fac.id,
                        medicine_id=med.id,
                        batch_number=f"B-{1000 + idx}",
                        quantity=qty,
                        status=status,
                        requested_by=pharmacist.id,
                        approved_by=dmo.id if status == TransferRequestStatus.COMPLETED.value else None,
                        approval_letter_url="https://s3.ap-south-1.amazonaws.com/upaj-transfers/docs/letter-092.pdf" if status == TransferRequestStatus.COMPLETED.value else None,
                        gate_pass_url="https://s3.ap-south-1.amazonaws.com/upaj-transfers/docs/gatepass-092.pdf" if status == TransferRequestStatus.COMPLETED.value else None,
                        assigned_driver_id=driver.id if status == TransferRequestStatus.COMPLETED.value else None,
                        vehicle_details="TATA ACE - AP-31-TX-4452" if status == TransferRequestStatus.COMPLETED.value else None,
                        delivery_status="DELIVERED" if status == TransferRequestStatus.COMPLETED.value else "NOT_STARTED",
                        dispatched_at=datetime.now() - timedelta(hours=10) if status == TransferRequestStatus.COMPLETED.value else None,
                        delivered_at=datetime.now() - timedelta(hours=8) if status == TransferRequestStatus.COMPLETED.value else None
                    )
                    db.add(req)
                    db.flush()
                    transfer_reqs_list.append(req)
                else:
                    transfer_reqs_list.append(exists)
    return transfer_reqs_list


def seed_ambulance_trips(db: Session, facilities_list: List[Facility], drivers_map: Dict[str, List[User]]) -> None:
    amb_drivers = drivers_map["ambulance"]
    if amb_drivers and facilities_list:
        driver = amb_drivers[0]
        facility = facilities_list[0]
        
        statuses = [
            (AmbulanceTripStatus.ASSIGNED.value, "Suresh Kumar", "Highway Km 42"),
            (AmbulanceTripStatus.COMPLETED.value, "Rani Devi", "Crossroad Guntur")
        ]
        
        for status, patient, location in statuses:
            exists = db.query(AmbulanceTrip).filter(
                and_(
                    AmbulanceTrip.driver_id == driver.id,
                    AmbulanceTrip.patient_name == patient
                )
            ).first()
            if not exists:
                trip = AmbulanceTrip(
                    facility_id=facility.id,
                    driver_id=driver.id,
                    vehicle_number="AP-31-AM-1081",
                    patient_name=patient,
                    start_time=datetime.now() - timedelta(hours=2),
                    end_time=datetime.now() - timedelta(hours=1) if status == AmbulanceTripStatus.COMPLETED.value else None,
                    start_location=location,
                    end_location=facility.name,
                    status=status
                )
                db.add(trip)
    db.flush()


def seed_supply_deliveries(
    db: Session,
    stock_reqs_list: List[StockRequest],
    transfer_reqs_list: List[TransferRequest],
    drivers_map: Dict[str, List[User]]
) -> None:
    driver = drivers_map["supply"][0] if drivers_map["supply"] else None
    if driver:
        # Supply delivery from completed transfer request
        for req in transfer_reqs_list:
            if req.status == TransferRequestStatus.COMPLETED.value:
                exists = db.query(SupplyDelivery).filter(
                    SupplyDelivery.transfer_request_id == req.id
                ).first()
                if not exists:
                    delivery = SupplyDelivery(
                        transfer_request_id=req.id,
                        driver_id=driver.id,
                        vehicle_number="AP-31-TX-4452",
                        status=SupplyDeliveryStatus.DELIVERED.value,
                        dispatched_at=req.dispatched_at,
                        delivered_at=req.delivered_at
                    )
                    db.add(delivery)
                    
        # Supply delivery from completed stock request
        for req in stock_reqs_list:
            if req.status == StockRequestStatus.FULFILLED.value:
                exists = db.query(SupplyDelivery).filter(
                    SupplyDelivery.stock_request_id == req.id
                ).first()
                if not exists:
                    delivery = SupplyDelivery(
                        stock_request_id=req.id,
                        driver_id=driver.id,
                        vehicle_number="AP-31-TX-9908",
                        status=SupplyDeliveryStatus.DELIVERED.value,
                        dispatched_at=datetime.now() - timedelta(days=1),
                        delivered_at=datetime.now() - timedelta(hours=18)
                    )
                    db.add(delivery)
    db.flush()


def seed_csv_imports(db: Session, users_list: List[User]) -> None:
    # Find a DMO user
    dmo = next((u for u in users_list if u.role_id == db.query(Role).filter(Role.name == UserRole.DISTRICT_MEDICAL_OFFICER.value).first().id), users_list[0])
    
    datasets = [
        ("hmis_footfall_2026.csv", GovDatasetType.HMIS.value, 1500),
        ("hfr_facilities_ap.csv", GovDatasetType.HFR.value, 200),
        ("eaushadhi_stock_records.csv", GovDatasetType.E_AUSHADHI.value, 5000),
        ("idsp_weekly_outbreaks.csv", GovDatasetType.IDSP.value, 120)
    ]

    for filename, dstype, rows in datasets:
        exists = db.query(CSVImportHistory).filter(
            and_(CSVImportHistory.file_name == filename, CSVImportHistory.dataset_type == dstype)
        ).first()
        if not exists:
            log = CSVImportHistory(
                imported_by=dmo.id,
                file_name=filename,
                dataset_type=dstype,
                row_count=rows,
                status="SUCCESS",
                imported_at=datetime.now() - timedelta(days=5)
            )
            db.add(log)
    db.flush()


# ─────────────────────────────────────────────────────────────────────────────
# Execution Trigger
# ─────────────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    seed_database()
