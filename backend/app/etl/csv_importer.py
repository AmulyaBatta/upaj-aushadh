import logging
import os
from datetime import datetime, time
from decimal import Decimal
from pathlib import Path
from typing import Any, Dict

import pandas as pd
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.models import (
    Attendance,
    District,
    DiseaseTrend,
    Facility,
    Inventory,
    LabTest,
    Medicine,
    PatientFootfall,
    State,
    User,
)

logger = logging.getLogger(__name__)

# Base path configuration relative to the workspace root
BASE_DIR = Path(__file__).resolve().parent.parent.parent.parent
CSV_FOLDER = BASE_DIR / "database" / "csv"


def get_or_create_state_district(db: Session) -> tuple[int, int]:
    """Ensures Andhra Pradesh state and Guntur district exist for foreign keys."""
    state = db.query(State).filter(State.name == "Andhra Pradesh").first()
    if not state:
        state = State(name="Andhra Pradesh")
        db.add(state)
        db.commit()
        db.refresh(state)

    district = db.query(District).filter(District.name == "Guntur").first()
    if not district:
        district = District(name="Guntur", state_id=state.id)
        db.add(district)
        db.commit()
        db.refresh(district)

    return state.id, district.id


# ==============================================================================
# INDIVIDUAL IMPORT FUNCTIONS
# ==============================================================================

def import_facilities(db: Session, csv_path: str) -> Dict[str, int]:
    """Imports PHC/CHC facilities into the PostgreSQL table."""
    imported, skipped, failed = 0, 0, 0
    try:
        df = pd.read_csv(csv_path)
        state_id, district_id = get_or_create_state_district(db)

        for _, row in df.iterrows():
            try:
                fac_id = int(row["facility_id"])
                existing = db.query(Facility).filter(Facility.id == fac_id).first()
                if existing:
                    skipped += 1
                    continue

                fac = Facility(
                    id=fac_id,
                    facility_code=f"FAC-{fac_id:03d}",
                    facility_name=str(row["facility_name"]),
                    facility_type=str(row["facility_type"]),
                    state_id=state_id,
                    district_id=district_id,
                    latitude=Decimal(str(row["latitude"])),
                    longitude=Decimal(str(row["longitude"])),
                    total_beds=int(row["total_beds"]),
                    status=str(row["status"]).upper()
                )
                db.add(fac)
                imported += 1
            except Exception as e:
                logger.error(f"Failed to parse facility row {row.to_dict()}: {str(e)}")
                failed += 1
        db.commit()
    except Exception as e:
        logger.error(f"Error reading facilities CSV: {str(e)}")
        db.rollback()
    return {"imported": imported, "skipped": skipped, "failed": failed}


def import_inventory(db: Session, csv_path: str) -> Dict[str, int]:
    """Imports initial medicine stock and registers master catalog entries."""
    imported, skipped, failed = 0, 0, 0
    try:
        df = pd.read_csv(csv_path)
        for _, row in df.iterrows():
            try:
                inv_id = int(row["inventory_id"])
                existing = db.query(Inventory).filter(Inventory.id == inv_id).first()
                if existing:
                    skipped += 1
                    continue

                med_name = str(row["medicine_name"])
                # Catalog check
                med = db.query(Medicine).filter(Medicine.medicine_name == med_name).first()
                if not med:
                    med = Medicine(
                        drug_code=f"DRG-{med_name[:3].upper()}-{inv_id:03d}",
                        medicine_name=med_name,
                        category="General",
                        unit="Tablet",
                        reorder_level=int(row.get("reorder_level", 100))
                    )
                    db.add(med)
                    db.commit()
                    db.refresh(med)

                expiry = pd.to_datetime(row["expiry_date"]).date()
                inv = Inventory(
                    id=inv_id,
                    facility_id=int(row["facility_id"]),
                    medicine_id=med.id,
                    batch_number=str(row["batch_number"]),
                    expiry_date=expiry,
                    stock_available=int(row["stock_available"]),
                    reserved_stock=0,
                    available_stock=int(row["stock_available"])
                )
                db.add(inv)
                imported += 1
            except Exception as e:
                logger.error(f"Failed to parse inventory row {row.to_dict()}: {str(e)}")
                failed += 1
        db.commit()
    except Exception as e:
        logger.error(f"Error reading inventory CSV: {str(e)}")
        db.rollback()
    return {"imported": imported, "skipped": skipped, "failed": failed}


def import_footfall(db: Session, csv_path: str) -> Dict[str, int]:
    """Imports historical patient registries data."""
    imported, skipped, failed = 0, 0, 0
    try:
        df = pd.read_csv(csv_path)
        for _, row in df.iterrows():
            try:
                ff_id = int(row["footfall_id"])
                existing = db.query(PatientFootfall).filter(PatientFootfall.id == ff_id).first()
                if existing:
                    skipped += 1
                    continue

                entry_date = pd.to_datetime(row["date"]).date()
                ff = PatientFootfall(
                    id=ff_id,
                    facility_id=int(row["facility_id"]),
                    date=entry_date,
                    total_patients=int(row["total_patients"]),
                    fever_cases=int(row["fever_cases"]),
                    respiratory_cases=int(row["respiratory_cases"]),
                    diarrhea_cases=int(row["diarrhea_cases"]),
                    pregnancy_cases=int(row["pregnancy_cases"]),
                    children_cases=int(row["children_cases"])
                )
                db.add(ff)
                imported += 1
            except Exception as e:
                logger.error(f"Failed to parse footfall row {row.to_dict()}: {str(e)}")
                failed += 1
        db.commit()
    except Exception as e:
        logger.error(f"Error reading footfall CSV: {str(e)}")
        db.rollback()
    return {"imported": imported, "skipped": skipped, "failed": failed}


def import_lab_tests(db: Session, csv_path: str) -> Dict[str, int]:
    """Imports diagnostic lab capabilities and stock levels."""
    imported, skipped, failed = 0, 0, 0
    try:
        df = pd.read_csv(csv_path)
        for _, row in df.iterrows():
            try:
                lab_id = int(row["lab_id"])
                existing = db.query(LabTest).filter(LabTest.id == lab_id).first()
                if existing:
                    skipped += 1
                    continue

                stat = str(row["status"]).title() # 'Available', 'Unavailable'
                test = LabTest(
                    id=lab_id,
                    facility_id=int(row["facility_id"]),
                    test_name=str(row["test_name"]),
                    kits_available=int(row["kits_available"]),
                    machine_status="Working" if stat == "Available" else "Maintenance",
                    status=stat
                )
                db.add(test)
                imported += 1
            except Exception as e:
                logger.error(f"Failed to parse lab row {row.to_dict()}: {str(e)}")
                failed += 1
        db.commit()
    except Exception as e:
        logger.error(f"Error reading lab CSV: {str(e)}")
        db.rollback()
    return {"imported": imported, "skipped": skipped, "failed": failed}


def import_doctors(db: Session, csv_path: str) -> Dict[str, int]:
    """Imports employee credentials as Users and seeds initial attendance logs."""
    imported, skipped, failed = 0, 0, 0
    try:
        df = pd.read_csv(csv_path)
        default_pwd = hash_password("ApHealth123")

        for _, row in df.iterrows():
            try:
                emp_id = int(row["employee_id"])
                user_ex = db.query(User).filter(User.id == emp_id).first()
                if not user_ex:
                    user_ex = User(
                        id=emp_id,
                        facility_id=int(row["facility_id"]),
                        name=str(row["employee_name"]),
                        email=str(row["email"]),
                        phone_number=str(row["phone"]),
                        password_hash=default_pwd,
                        role=str(row["role"]).upper(),
                        preferred_language="English",
                        is_active=True
                    )
                    db.add(user_ex)
                    imported += 1
                    # Ensure changes are flushed so attendance constraint checks resolve
                    db.flush()
                else:
                    skipped += 1

                # Log attendance if check-in or status specified
                status_raw = str(row.get("attendance_status", "ABSENT")).title()
                if status_raw in ["Present", "Absent", "Late"]:
                    today = datetime.now().date()
                    att_ex = db.query(Attendance).filter(
                        and_(Attendance.user_id == emp_id, Attendance.attendance_date == today)
                    ).first()

                    if not att_ex:
                        ch_in = None
                        ch_out = None
                        if pd.notna(row.get("check_in_time")) and row["check_in_time"]:
                            t_parts = [int(x) for x in str(row["check_in_time"]).split(":")]
                            ch_in = time(t_parts[0], t_parts[1], t_parts[2])
                        if pd.notna(row.get("check_out_time")) and row["check_out_time"]:
                            t_parts = [int(x) for x in str(row["check_out_time"]).split(":")]
                            ch_out = time(t_parts[0], t_parts[1], t_parts[2])

                        att = Attendance(
                            user_id=emp_id,
                            facility_id=int(row["facility_id"]),
                            attendance_date=today,
                            check_in_time=ch_in,
                            check_out_time=ch_out,
                            attendance_status=status_raw,
                            face_verified=True,
                            location_verified=True,
                            latitude=Decimal("16.3067"),
                            longitude=Decimal("80.4365")
                        )
                        db.add(att)
            except Exception as e:
                logger.error(f"Failed to parse doctor/user row {row.to_dict()}: {str(e)}")
                failed += 1
        db.commit()
    except Exception as e:
        logger.error(f"Error reading doctors CSV: {str(e)}")
        db.rollback()
    return {"imported": imported, "skipped": skipped, "failed": failed}


def import_disease_cases(db: Session, csv_path: str) -> Dict[str, int]:
    """Imports historical seasonal outbreak cases count logs."""
    imported, skipped, failed = 0, 0, 0
    try:
        df = pd.read_csv(csv_path)
        state_id, district_id = get_or_create_state_district(db)

        for _, row in df.iterrows():
            try:
                case_id = int(row["case_id"])
                existing = db.query(DiseaseTrend).filter(DiseaseTrend.id == case_id).first()
                if existing:
                    skipped += 1
                    continue

                rep_date = pd.to_datetime(row["date"]).date()
                dt = DiseaseTrend(
                    id=case_id,
                    district_id=district_id,
                    disease_name=str(row["disease_name"]),
                    reported_cases=int(row["reported_cases"]),
                    date=rep_date
                )
                db.add(dt)
                imported += 1
            except Exception as e:
                logger.error(f"Failed to parse disease trend row {row.to_dict()}: {str(e)}")
                failed += 1
        db.commit()
    except Exception as e:
        logger.error(f"Error reading disease cases CSV: {str(e)}")
        db.rollback()
    return {"imported": imported, "skipped": skipped, "failed": failed}


# ==============================================================================
# MASTER RUNNER
# ==============================================================================

def master_import(db: Session) -> Dict[str, Any]:
    """Runs all data import routines sequentially and returns performance details."""
    logger.info("Initializing Master ETL Import workflow...")
    
    summary = {}
    
    # 1. Facilities
    path = CSV_FOLDER / "facilities.csv"
    summary["facilities"] = import_facilities(db, str(path))
    
    # 2. Inventory
    path = CSV_FOLDER / "medicine_inventory.csv"
    summary["inventory"] = import_inventory(db, str(path))
    
    # 3. Patient Footfall
    path = CSV_FOLDER / "patient_footfall.csv"
    summary["footfall"] = import_footfall(db, str(path))
    
    # 4. Lab Tests
    path = CSV_FOLDER / "lab_tests.csv"
    summary["lab_tests"] = import_lab_tests(db, str(path))
    
    # 5. Employees / Doctors
    path = CSV_FOLDER / "doctors.csv"
    summary["doctors"] = import_doctors(db, str(path))
    
    # 6. Disease Cases
    path = CSV_FOLDER / "disease_cases.csv"
    summary["disease_cases"] = import_disease_cases(db, str(path))
    
    logger.info("Master ETL Import completed successfully.")
    return summary
