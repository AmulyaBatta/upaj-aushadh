from datetime import date, datetime, time
from decimal import Decimal
from typing import List, Optional

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    DECIMAL,
    ForeignKey,
    Integer,
    String,
    Text,
    Time,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class State(Base):
    """SQLAlchemy model for states table."""

    __tablename__ = "states"

    id: Mapped[int] = mapped_column("state_id", Integer, primary_key=True)
    name: Mapped[str] = mapped_column("state_name", String(100), unique=True, nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    districts: Mapped[List["District"]] = relationship(back_populates="state", cascade="all, delete-orphan")


class District(Base):
    """SQLAlchemy model for districts table."""

    __tablename__ = "districts"

    id: Mapped[int] = mapped_column("district_id", Integer, primary_key=True)
    state_id: Mapped[int] = mapped_column(Integer, ForeignKey("states.state_id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column("district_name", String(100), nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    state: Mapped[State] = relationship(back_populates="districts")
    facilities: Mapped[List["Facility"]] = relationship(back_populates="district", cascade="all, delete-orphan")
    disease_trends: Mapped[List["DiseaseTrend"]] = relationship(back_populates="district", cascade="all, delete-orphan")


class Facility(Base):
    """SQLAlchemy model for facilities table."""

    __tablename__ = "facilities"

    id: Mapped[int] = mapped_column("facility_id", Integer, primary_key=True)
    facility_code: Mapped[str] = mapped_column("facility_code", String(100), unique=True, nullable=False, index=True)
    facility_name: Mapped[str] = mapped_column("facility_name", String(255), nullable=False)
    facility_type: Mapped[str] = mapped_column("facility_type", String(10), nullable=False)  # 'PHC' or 'CHC'
    state_id: Mapped[int] = mapped_column(Integer, ForeignKey("states.state_id", ondelete="CASCADE"), nullable=False)
    district_id: Mapped[int] = mapped_column(Integer, ForeignKey("districts.district_id", ondelete="CASCADE"), nullable=False)
    address: Mapped[Optional[str]] = mapped_column(Text)
    latitude: Mapped[Decimal] = mapped_column(DECIMAL(9, 6), nullable=False)
    longitude: Mapped[Decimal] = mapped_column(DECIMAL(9, 6), nullable=False)
    contact_number: Mapped[Optional[str]] = mapped_column("contact_number", String(20))
    email: Mapped[Optional[str]] = mapped_column(String(255))
    total_beds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="GREEN")  # 'GREEN', 'YELLOW', 'RED'
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    district: Mapped[District] = relationship(back_populates="facilities")
    users: Mapped[List["User"]] = relationship(back_populates="facility")
    inventories: Mapped[List["Inventory"]] = relationship(back_populates="facility", cascade="all, delete-orphan")
    patient_footfalls: Mapped[List["PatientFootfall"]] = relationship(back_populates="facility", cascade="all, delete-orphan")
    lab_tests: Mapped[List["LabTest"]] = relationship(back_populates="facility", cascade="all, delete-orphan")
    ambulance_trips: Mapped[List["AmbulanceTrip"]] = relationship(back_populates="destination_facility")
    beds: Mapped[List["Bed"]] = relationship(back_populates="facility", cascade="all, delete-orphan")
    reports: Mapped[List["Report"]] = relationship(back_populates="facility", cascade="all, delete-orphan")


class User(Base):
    """SQLAlchemy model for users table."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column("user_id", Integer, primary_key=True)
    facility_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("facilities.facility_id", ondelete="SET NULL"), nullable=True)
    name: Mapped[str] = mapped_column("full_name", String(255), nullable=False)
    email: Mapped[Optional[str]] = mapped_column(String(255), unique=True, index=True)
    phone_number: Mapped[Optional[str]] = mapped_column("phone", String(20), unique=True, index=True)
    password_hash: Mapped[Optional[str]] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(50), nullable=False)  # 'STATE_AUDITOR', etc.
    preferred_language: Mapped[str] = mapped_column("preferred_language", String(50), default="English")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    facility: Mapped[Optional[Facility]] = relationship(back_populates="users")
    attendance_records: Mapped[List["Attendance"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    stock_requests: Mapped[List["StockRequest"]] = relationship(foreign_keys="[StockRequest.requested_by]", back_populates="requester")


class Attendance(Base):
    """SQLAlchemy model for attendance table."""

    __tablename__ = "attendance"

    id: Mapped[int] = mapped_column("attendance_id", Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    facility_id: Mapped[int] = mapped_column(Integer, ForeignKey("facilities.facility_id", ondelete="CASCADE"), nullable=False)
    attendance_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    check_in_time: Mapped[Optional[time]] = mapped_column(Time)
    check_out_time: Mapped[Optional[time]] = mapped_column(Time)
    attendance_status: Mapped[str] = mapped_column("attendance_status", String(20), nullable=False)  # 'Present', 'Absent', 'Late'
    face_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    location_verified: Mapped[bool] = mapped_column("gps_verified", Boolean, default=False)
    latitude: Mapped[Optional[Decimal]] = mapped_column(DECIMAL(9, 6))
    longitude: Mapped[Optional[Decimal]] = mapped_column(DECIMAL(9, 6))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    user: Mapped[User] = relationship(back_populates="attendance_records")
    facility: Mapped[Facility] = relationship()


class Medicine(Base):
    """SQLAlchemy model for medicines table."""

    __tablename__ = "medicines"

    id: Mapped[int] = mapped_column("medicine_id", Integer, primary_key=True)
    drug_code: Mapped[str] = mapped_column("drug_code", String(100), unique=True, nullable=False, index=True)
    medicine_name: Mapped[str] = mapped_column("medicine_name", String(255), nullable=False)
    category: Mapped[str] = mapped_column("category", String(100), nullable=False)
    unit: Mapped[str] = mapped_column("unit", String(50), nullable=False)
    reorder_level: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class Inventory(Base):
    """SQLAlchemy model for inventory table."""

    __tablename__ = "inventory"

    id: Mapped[int] = mapped_column("inventory_id", Integer, primary_key=True)
    facility_id: Mapped[int] = mapped_column(Integer, ForeignKey("facilities.facility_id", ondelete="CASCADE"), nullable=False)
    medicine_id: Mapped[int] = mapped_column(Integer, ForeignKey("medicines.medicine_id", ondelete="CASCADE"), nullable=False)
    batch_number: Mapped[str] = mapped_column(String(100), nullable=False)
    expiry_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    stock_available: Mapped[int] = mapped_column("current_stock", Integer, default=0, nullable=False)
    reserved_stock: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    available_stock: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_updated: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    facility: Mapped[Facility] = relationship(back_populates="inventories")
    medicine: Mapped[Medicine] = relationship()

    @property
    def medicine_name(self) -> str:
        """Helper to get medicine name from relationship."""
        return self.medicine.medicine_name if self.medicine else ""

    @property
    def reorder_level(self) -> int:
        """Helper to get reorder level from relationship."""
        return self.medicine.reorder_level if self.medicine else 0


class PatientFootfall(Base):
    """SQLAlchemy model for patient_footfall table."""

    __tablename__ = "patient_footfall"

    id: Mapped[int] = mapped_column("footfall_id", Integer, primary_key=True)
    facility_id: Mapped[int] = mapped_column(Integer, ForeignKey("facilities.facility_id", ondelete="CASCADE"), nullable=False)
    date: Mapped[date] = mapped_column("entry_date", Date, nullable=False, index=True)
    total_patients: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    male_patients: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    female_patients: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    children_cases: Mapped[int] = mapped_column("children", Integer, default=0, nullable=False)
    senior_citizens: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    fever_cases: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    respiratory_cases: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    diarrhea_cases: Mapped[int] = mapped_column("gastro_cases", Integer, default=0, nullable=False)
    pregnancy_cases: Mapped[int] = mapped_column("other_cases", Integer, default=0, nullable=False)  # Mapped for compatibility
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    facility: Mapped[Facility] = relationship(back_populates="patient_footfalls")


class Bed(Base):
    """SQLAlchemy model for beds table."""

    __tablename__ = "beds"

    id: Mapped[int] = mapped_column("bed_id", Integer, primary_key=True)
    facility_id: Mapped[int] = mapped_column(Integer, ForeignKey("facilities.facility_id", ondelete="CASCADE"), nullable=False)
    general_beds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    emergency_beds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    icu_beds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    occupied_beds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    available_beds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_updated: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    facility: Mapped[Facility] = relationship(back_populates="beds")


class LabTest(Base):
    """SQLAlchemy model for lab_tests table."""

    __tablename__ = "lab_tests"

    id: Mapped[int] = mapped_column("test_id", Integer, primary_key=True)
    facility_id: Mapped[int] = mapped_column(Integer, ForeignKey("facilities.facility_id", ondelete="CASCADE"), nullable=False)
    test_name: Mapped[str] = mapped_column(String(255), nullable=False)
    kits_available: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    machine_status: Mapped[str] = mapped_column(String(50), default="Working")  # 'Working', 'Maintenance', 'Faulty'
    status: Mapped[str] = mapped_column("availability", String(20), default="Available")  # 'Available', 'Unavailable'
    last_updated: Mapped[datetime] = mapped_column("updated_at", DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    facility: Mapped[Facility] = relationship(back_populates="lab_tests")


class StockRequest(Base):
    """SQLAlchemy model for stock_requests table."""

    __tablename__ = "stock_requests"

    id: Mapped[int] = mapped_column("request_id", Integer, primary_key=True)
    facility_id: Mapped[int] = mapped_column(Integer, ForeignKey("facilities.facility_id", ondelete="CASCADE"), nullable=False)
    requested_by: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.user_id", ondelete="SET NULL"), nullable=True)
    approved_by: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.user_id", ondelete="SET NULL"), nullable=True)
    medicine_id: Mapped[int] = mapped_column(Integer, ForeignKey("medicines.medicine_id", ondelete="CASCADE"), nullable=False)
    requested_quantity: Mapped[int] = mapped_column("quantity_requested", Integer, nullable=False)
    reason: Mapped[Optional[str]] = mapped_column("request_reason", Text)
    status: Mapped[str] = mapped_column(String(50), default="Pending")  # 'Pending', 'Approved', 'Rejected'
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime)

    # Relationships
    requester: Mapped[Optional[User]] = relationship(foreign_keys=[requested_by], back_populates="stock_requests")
    approver: Mapped[Optional[User]] = relationship(foreign_keys=[approved_by])
    facility: Mapped[Facility] = relationship()
    medicine: Mapped[Medicine] = relationship()

    @property
    def medicine_name(self) -> str:
        """Helper to get medicine name from relationship."""
        return self.medicine.medicine_name if self.medicine else ""


class TransferRequest(Base):
    """SQLAlchemy model for transfer_requests table."""

    __tablename__ = "transfer_requests"

    id: Mapped[int] = mapped_column("transfer_id", Integer, primary_key=True)
    source_facility_id: Mapped[int] = mapped_column("from_facility", Integer, ForeignKey("facilities.facility_id", ondelete="CASCADE"), nullable=False)
    destination_facility_id: Mapped[int] = mapped_column("to_facility", Integer, ForeignKey("facilities.facility_id", ondelete="CASCADE"), nullable=False)
    medicine_id: Mapped[int] = mapped_column(Integer, ForeignKey("medicines.medicine_id", ondelete="CASCADE"), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    ai_predicted_demand: Mapped[Optional[int]] = mapped_column(Integer)
    generated_letter_path: Mapped[Optional[str]] = mapped_column("approval_letter_path", String(512))
    status: Mapped[str] = mapped_column(String(50), default="Pending")  # 'Pending', 'Approved', 'Rejected'
    approved_by_dmo: Mapped[Optional[int]] = mapped_column("approved_by", Integer, ForeignKey("users.user_id", ondelete="SET NULL"), nullable=True)
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    source_facility: Mapped[Facility] = relationship(foreign_keys=[source_facility_id])
    destination_facility: Mapped[Facility] = relationship(foreign_keys=[destination_facility_id])
    medicine: Mapped[Medicine] = relationship()
    approver_dmo: Mapped[Optional[User]] = relationship(foreign_keys=[approved_by_dmo])

    @property
    def medicine_name(self) -> str:
        """Helper to get medicine name from relationship."""
        return self.medicine.medicine_name if self.medicine else ""


class Notification(Base):
    """SQLAlchemy model for notifications table."""

    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column("notification_id", Integer, primary_key=True)
    receiver_user_id: Mapped[int] = mapped_column("recipient_id", Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    receiver_role: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)  # Field for prototype roles
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    priority: Mapped[str] = mapped_column(String(20), default="MEDIUM")  # 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class AmbulanceTrip(Base):
    """SQLAlchemy model for ambulance_trips table."""

    __tablename__ = "ambulance_trips"

    id: Mapped[int] = mapped_column("trip_id", Integer, primary_key=True)
    driver_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.user_id", ondelete="SET NULL"), nullable=True)
    pickup_latitude: Mapped[Decimal] = mapped_column("pickup_latitude", DECIMAL(9, 6), nullable=False)  # Mapped to match database schema
    pickup_longitude: Mapped[Decimal] = mapped_column("pickup_longitude", DECIMAL(9, 6), nullable=False)  # Mapped to match database schema
    destination_facility_id: Mapped[Optional[int]] = mapped_column("destination_facility", Integer, ForeignKey("facilities.facility_id", ondelete="SET NULL"), nullable=True)
    trip_status: Mapped[str] = mapped_column(String(50), default="Assigned")  # 'Assigned', 'En Route', 'Patient Picked', 'Completed'
    started_at: Mapped[Optional[datetime]] = mapped_column("start_time", DateTime)
    completed_at: Mapped[Optional[datetime]] = mapped_column("end_time", DateTime)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    driver: Mapped[Optional[User]] = relationship(foreign_keys=[driver_id])
    destination_facility: Mapped[Optional[Facility]] = relationship(foreign_keys=[destination_facility_id], back_populates="ambulance_trips")


class DiseaseTrend(Base):
    """SQLAlchemy model for disease_cases table."""

    __tablename__ = "disease_cases"

    id: Mapped[int] = mapped_column("case_id", Integer, primary_key=True)
    facility_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("facilities.facility_id", ondelete="CASCADE"), nullable=True)
    district_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("districts.district_id", ondelete="CASCADE"), nullable=True)  # District fallback for aggregated reports
    disease_name: Mapped[str] = mapped_column(String(255), nullable=False)
    reported_cases: Mapped[int] = mapped_column("cases_count", Integer, default=0, nullable=False)
    date: Mapped[date] = mapped_column("reported_date", Date, nullable=False, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    district: Mapped[Optional[District]] = relationship(back_populates="disease_trends")
    facility: Mapped[Optional[Facility]] = relationship()


class Report(Base):
    """SQLAlchemy model for reports table."""

    __tablename__ = "reports"

    id: Mapped[int] = mapped_column("report_id", Integer, primary_key=True)
    generated_by: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.user_id", ondelete="SET NULL"), nullable=True)
    facility_id: Mapped[int] = mapped_column(Integer, ForeignKey("facilities.facility_id", ondelete="CASCADE"), nullable=False)
    report_type: Mapped[str] = mapped_column(String(100), nullable=False)
    file_path: Mapped[str] = mapped_column(String(512), nullable=False)
    generated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    facility: Mapped[Facility] = relationship(back_populates="reports")
    generator: Mapped[Optional[User]] = relationship()
