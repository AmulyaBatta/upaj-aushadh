import logging
import random
import sys
import time
from datetime import date, datetime, timedelta
from decimal import Decimal
from typing import Dict

from sqlalchemy import and_
from sqlalchemy.orm import Session

# Add project root directory to path for CLI execution
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from app.database.connection import SessionLocal
from app.models.models import (
    Attendance,
    Bed,
    DiseaseTrend,
    Facility,
    Inventory,
    LabTest,
    PatientFootfall,
    User,
)

logger = logging.getLogger(__name__)


# ==============================================================================
# INDIVIDUAL SYNTHETIC GENERATORS
# ==============================================================================

def generate_patient_data(db: Session, facility_id: int, date_val: date, disease_factors: Dict[str, float]) -> None:
    """Generates or updates patient footfall data, scaling counts during simulated outbreaks."""
    # Check if footfall record exists for today
    ff = db.query(PatientFootfall).filter(
        and_(PatientFootfall.facility_id == facility_id, PatientFootfall.date == date_val)
    ).first()

    dengue_factor = disease_factors.get("Dengue", 1.0)
    diarrhea_factor = disease_factors.get("Diarrhea", 1.0)

    # Base patient counts
    new_fever = int(random.randint(1, 5) * dengue_factor)
    new_diarrhea = int(random.randint(0, 3) * diarrhea_factor)
    new_respiratory = random.randint(1, 4)
    new_pregnancy = random.randint(0, 2)
    new_children = random.randint(1, 4)
    new_total = new_fever + new_diarrhea + new_respiratory + new_pregnancy

    if ff:
        ff.total_patients += new_total
        ff.fever_cases += new_fever
        ff.diarrhea_cases += new_diarrhea
        ff.respiratory_cases += new_respiratory
        ff.pregnancy_cases += new_pregnancy
        ff.children_cases += new_children
        print(f"[LIVE] Incremented footfall at facility {facility_id}: +{new_total} patients")
    else:
        ff = PatientFootfall(
            facility_id=facility_id,
            date=date_val,
            total_patients=new_total,
            fever_cases=new_fever,
            respiratory_cases=new_respiratory,
            diarrhea_cases=new_diarrhea,
            pregnancy_cases=new_pregnancy,
            children_cases=new_children,
            male_patients=int(new_total * 0.4),
            female_patients=int(new_total * 0.4),
            senior_citizens=int(new_total * 0.2)
        )
        db.add(ff)
        print(f"[LIVE] Created footfall at facility {facility_id}: {new_total} patients")
    db.commit()


def generate_inventory_usage(db: Session, facility_id: int, disease_factors: Dict[str, float]) -> None:
    """Simulates daily medicine consumption, accelerating stock depletion during outbreaks."""
    items = db.query(Inventory).filter(Inventory.facility_id == facility_id).all()
    
    dengue_factor = disease_factors.get("Dengue", 1.0)
    diarrhea_factor = disease_factors.get("Diarrhea", 1.0)

    for item in items:
        med_name = item.medicine.medicine_name.upper()
        
        # Base consumption logic
        usage = random.randint(2, 8)
        if "PARACETAMOL" in med_name:
            usage = int(random.randint(15, 30) * dengue_factor)
        elif "ORS" in med_name or "ZINC" in med_name:
            usage = int(random.randint(10, 20) * diarrhea_factor)
        elif "AMOXICILLIN" in med_name:
            usage = random.randint(5, 12)

        # Deplete stock safely
        prev = item.stock_available
        new_stock = max(0, prev - usage)
        item.stock_available = new_stock
        item.available_stock = new_stock
        
        if usage > 0:
            print(f"[LIVE] Medicine consumed at facility {facility_id}: {item.medicine.medicine_name} -{usage} units (stock: {new_stock})")
    db.commit()


def generate_lab_usage(db: Session, facility_id: int, disease_factors: Dict[str, float]) -> None:
    """Simulates diagnostic kit usage (CBC, Malaria, Dengue) and triggers stock drops."""
    tests = db.query(LabTest).filter(LabTest.facility_id == facility_id).all()
    
    dengue_factor = disease_factors.get("Dengue", 1.0)
    
    for t in tests:
        name = t.test_name.upper()
        usage = random.randint(0, 2)
        
        if "CBC" in name or "DENGUE" in name:
            usage = int(random.randint(2, 6) * dengue_factor)
            
        t.kits_available = max(0, t.kits_available - usage)
        if t.kits_available == 0:
            t.status = "Unavailable"
        if usage > 0:
            print(f"[LIVE] Lab kit used at facility {facility_id}: {t.test_name} -{usage} kits")
    db.commit()


def generate_attendance(db: Session, facility_id: int, date_val: date) -> None:
    """Logs daily check-in logs for duty staff if not registered."""
    staff = db.query(User).filter(
        and_(
            User.facility_id == facility_id,
            User.role.in_(["DOCTOR", "NURSE", "PHARMACIST", "SUPERINTENDENT", "REGISTRATION_CLERK", "LAB_TECHNICIAN"])
        )
    ).all()

    for member in staff:
        existing = db.query(Attendance).filter(
            and_(Attendance.user_id == member.id, Attendance.attendance_date == date_val)
        ).first()

        if not existing:
            # Check-in time simulation (e.g. around 09:00 AM)
            hour = random.choice([8, 9])
            minute = random.randint(0, 59)
            status_val = "Present"
            if hour == 9 and minute > 30:
                status_val = "Late"
                
            att = Attendance(
                user_id=member.id,
                facility_id=facility_id,
                attendance_date=date_val,
                check_in_time=datetime.strptime(f"{hour:02d}:{minute:02d}:00", "%H:%M:%S").time(),
                check_out_time=None,
                attendance_status=status_val,
                face_verified=True,
                gps_verified=True,
                latitude=Decimal("16.3067"),
                longitude=Decimal("80.4365")
            )
            db.add(att)
            print(f"[LIVE] Attendance check-in logged: {member.name} ({member.role}) marked {status_val}")
    db.commit()


def generate_disease_cases(db: Session, facility_id: int, date_val: date, disease_factors: Dict[str, float]) -> None:
    """Simulates outbreak case loads reported in disease_cases trends table."""
    dengue_factor = disease_factors.get("Dengue", 1.0)
    diarrhea_factor = disease_factors.get("Diarrhea", 1.0)

    outbreaks = [
        ("Dengue", int(random.randint(1, 4) * dengue_factor)),
        ("Diarrhea", int(random.randint(1, 3) * diarrhea_factor)),
        ("Seasonal Fever", random.randint(5, 15))
    ]

    for name, count in outbreaks:
        # Aggregate or insert district-level disease trends
        dt = db.query(DiseaseTrend).filter(
            and_(DiseaseTrend.disease_name == name, DiseaseTrend.date == date_val)
        ).first()
        
        if dt:
            dt.reported_cases += count
            print(f"[LIVE] Disease cases incremented: {name} +{count}")
        else:
            dt = DiseaseTrend(
                disease_name=name,
                reported_cases=count,
                date=date_val,
                district_id=1
            )
            db.add(dt)
            print(f"[LIVE] Disease cases logged: {name} {count} cases")
    db.commit()


def simulate_bed_occupancy(db: Session, facility_id: int) -> None:
    """Randomly fluctuates general and emergency occupied beds status."""
    bed = db.query(Bed).filter(Bed.facility_id == facility_id).first()
    if bed:
        total = bed.general_beds + bed.emergency_beds + bed.icu_beds
        # Fluctuate occupied beds between 10% and 90% of total capacity
        bed.occupied_beds = random.randint(int(total * 0.1), int(total * 0.9))
        bed.available_beds = total - bed.occupied_beds
        db.commit()
        print(f"[LIVE] Bed occupancy updated at facility {facility_id}: occupied {bed.occupied_beds}, available {bed.available_beds}")


# ==============================================================================
# DEMO STREAM RUNNER
# ==============================================================================

def run_demo_stream(db: Session, iterations: int = 5, sleep_sec: float = 2.0) -> None:
    """Triggers periodic database updates to simulate live hospital operations."""
    print(f"=== Starting Live Demo Stream simulation ({iterations} cycles) ===")
    
    facilities = db.query(Facility).all()
    if not facilities:
        print("[WARNING] No facilities found in database. Seed data first.")
        return

    today = date.today()

    for i in range(iterations):
        print(f"\n--- Demo Stream Cycle {i + 1}/{iterations} ---")
        
        # Outbreak toggle simulation
        dengue_outbreak = random.choice([True, False, False])
        disease_factors = {
            "Dengue": 4.5 if dengue_outbreak else 1.0,
            "Diarrhea": random.choice([1.0, 1.0, 2.5])
        }

        if dengue_outbreak:
            print("[ALERT] Simulated DENGUE outbreak surge active!")

        for fac in facilities:
            generate_patient_data(db, fac.id, today, disease_factors)
            generate_inventory_usage(db, fac.id, disease_factors)
            generate_lab_usage(db, fac.id, disease_factors)
            generate_attendance(db, fac.id, today)
            generate_disease_cases(db, fac.id, today, disease_factors)
            simulate_bed_occupancy(db, fac.id)

        time.sleep(sleep_sec)
        
    print("\n=== Live Demo Stream finished ===")


# ==============================================================================
# COMMAND LINE INTERFACE
# ==============================================================================

if __name__ == "__main__":
    db = SessionLocal()
    try:
        # Default run: 5 cycles, 2 seconds delay
        run_demo_stream(db, iterations=5, sleep_sec=2.0)
    except KeyboardInterrupt:
        print("\nDemo stream interrupted by operator.")
    finally:
        db.close()
