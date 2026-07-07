from datetime import date, datetime, timedelta
from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status
from sqlalchemy import and_, or_
from sqlalchemy.orm import Session

from app.models.models import (
    AmbulanceTrip,
    Attendance,
    Bed,
    District,
    Facility,
    Inventory,
    LabTest,
    Notification,
    PatientFootfall,
    Report,
    StockRequest,
    TransferRequest,
    User,
)
from app.services import attendance_service, inventory_service


# ==============================================================================
# COMMON HELPERS FOR DASHBOARDS
# ==============================================================================

def get_notifications(db: Session, user_id: int) -> List[Dict[str, Any]]:
    """Gathers unread, critical, and recent system notifications for a user."""
    notifs = db.query(Notification).filter(Notification.receiver_user_id == user_id).order_by(
        Notification.created_at.desc()
    ).limit(10).all()

    serialized = []
    for n in notifs:
        serialized.append({
            "id": n.id,
            "title": n.title,
            "message": n.message,
            "priority": n.priority,
            "is_read": n.is_read,
            "created_at": n.created_at.strftime("%Y-%m-%d %H:%M:%S")
        })
    return serialized


def get_recent_activity(role: str, user_id: int, db: Session) -> List[Dict[str, Any]]:
    """Retrieves generic transaction activity logs matching the user's role profile."""
    # Simplified mock query based on database records
    activity = []
    if role == "PHARMACIST":
        logs = inventory_service.get_history_logs(db)
        for log in logs[:5]:
            activity.append({
                "time": log.timestamp.strftime("%H:%M:%S"),
                "action": f"{log.action} - {log.medicine_name}",
                "detail": f"Changed by {log.quantity_changed} units"
            })
    else:
        activity = [
            {"time": "10:30", "action": "Shift Check-in", "detail": "GPS & Face verified"},
            {"time": "09:15", "action": "System Sync", "detail": "Local data uploaded to server"}
        ]
    return activity


def get_quick_actions(role: str) -> List[Dict[str, Any]]:
    """Returns shortcuts of quick dashboard operations for a given role."""
    actions = {
        "STATE_AUDITOR": [
            {"label": "Generate Report", "icon": "file-text", "path": "/reports/generate"},
            {"label": "Download PDF", "icon": "download", "path": "/reports/download"},
            {"label": "Compare Districts", "icon": "bar-chart-2", "path": "/districts/compare"}
        ],
        "DMO": [
            {"label": "Approve Transfer", "icon": "check-square", "path": "/transfers/approve"},
            {"label": "View Inventory", "icon": "package", "path": "/inventory/view"},
            {"label": "Generate Letter", "icon": "file-plus", "path": "/letters/new"}
        ],
        "SUPERINTENDENT": [
            {"label": "Approve Stock Request", "icon": "check", "path": "/requests/approve"},
            {"label": "Manage Attendance", "icon": "users", "path": "/attendance/manage"},
            {"label": "Facility Status Report", "icon": "activity", "path": "/reports/facility"}
        ],
        "PHARMACIST": [
            {"label": "Add Medicine", "icon": "plus", "path": "/inventory/add"},
            {"label": "Scan Barcode", "icon": "maximize", "path": "/inventory/scan"},
            {"label": "Request Stock", "icon": "send", "path": "/inventory/request"}
        ],
        "DOCTOR": [
            {"label": "Mark Attendance", "icon": "user-check", "path": "/attendance/mark"},
            {"label": "Register Patient", "icon": "user-plus", "path": "/patients/register"},
            {"label": "View Lab Reports", "icon": "clipboard", "path": "/reports/lab"}
        ],
        "NURSE": [
            {"label": "Mark Attendance", "icon": "user-check", "path": "/attendance/mark"},
            {"label": "Update Bed Status", "icon": "grid", "path": "/beds/update"},
            {"label": "Update Ward Status", "icon": "layers", "path": "/wards/update"}
        ],
        "REGISTRATION_CLERK": [
            {"label": "Register Patient", "icon": "user-plus", "path": "/patients/register"},
            {"label": "Mark Attendance", "icon": "user-check", "path": "/attendance/mark"},
            {"label": "Update Footfall", "icon": "trending-up", "path": "/footfall/update"}
        ],
        "LAB_TECHNICIAN": [
            {"label": "Update Lab Tests", "icon": "sliders", "path": "/lab/tests/update"},
            {"label": "Add Test Kits", "icon": "package", "path": "/lab/kits/add"},
            {"label": "Mark Attendance", "icon": "user-check", "path": "/attendance/mark"}
        ],
        "AMBULANCE_DRIVER": [
            {"label": "Start Trip", "icon": "play", "path": "/trips/start"},
            {"label": "Reached Patient", "icon": "map-pin", "path": "/trips/reached"},
            {"label": "Complete Trip", "icon": "check-circle", "path": "/trips/complete"}
        ],
        "SUPPLY_DRIVER": [
            {"label": "Start Delivery", "icon": "play", "path": "/deliveries/start"},
            {"label": "Reached Pickup", "icon": "map-pin", "path": "/deliveries/pickup"},
            {"label": "Delivery Completed", "icon": "check-circle", "path": "/deliveries/complete"}
        ]
    }
    return actions.get(role, [])


# ==============================================================================
# ROLE DASHBOARD AGGREGATORS
# ==============================================================================

def get_state_auditor_dashboard(db: Session, user_id: int) -> Dict[str, Any]:
    """Prepares payload data for the State Auditor Dashboard."""
    # Summary calculations
    districts_count = db.query(District).count()
    phc_count = db.query(Facility).filter(Facility.facility_type == "PHC").count()
    chc_count = db.query(Facility).filter(Facility.facility_type == "CHC").count()
    
    # Calculate critical facilities (RED status)
    critical_centers = db.query(Facility).filter(Facility.status == "RED").all()
    critical_count = len(critical_centers)

    summary = {
        "total_districts": districts_count,
        "total_phcs": phc_count,
        "total_chcs": chc_count,
        "critical_centers_count": critical_count
    }

    # Group facilities under GREEN, YELLOW, RED
    all_facilities = db.query(Facility).all()
    grouped_facilities = {"GREEN": [], "YELLOW": [], "RED": []}
    
    for fac in all_facilities:
        dist = db.query(District).filter(District.id == fac.district_id).first()
        dist_name = dist.name if dist else "Guntur"
        
        # Determine reason dynamically if RED/YELLOW
        reason = "All metrics normal"
        if fac.status == "RED":
            reason = "Critical stockouts and high worker absenteeism"
        elif fac.status == "YELLOW":
            reason = "Low stock levels detected"
            
        grouped_facilities[fac.status].append({
            "facility_name": fac.facility_name,
            "district": dist_name,
            "reason": reason
        })

    # AI redistribution/operational recommendations
    ai_recommendations = [
        {"recommendation": "Shift ORS and Amoxicillin from CHC Tenali to PHC Pedanandipadu (Overstock vs Out of stock)", "priority": "HIGH"},
        {"recommendation": "Recruit or redeploy Doctor to PHC Pendurthi (Dr. Rajesh Kumar absent for 2 consecutive shifts)", "priority": "MEDIUM"},
        {"recommendation": "Investigate absenteeism trends at Guntur district PHCs", "priority": "LOW"},
        {"recommendation": "Deploy Dengue Test Kits to Amaravathi PHC due to seasonal trend forecast warnings", "priority": "HIGH"}
    ]

    return {
        "summary": summary,
        "cards": {
            "total_districts": districts_count,
            "total_phcs": phc_count,
            "total_chcs": chc_count,
            "critical_centers": critical_count
        },
        "grouped_facilities": grouped_facilities,
        "alerts": [{"type": "warning", "message": f"{critical_count} facilities reporting CRITICAL status!"}],
        "ai_recommendations": ai_recommendations,
        "notifications": get_notifications(db, user_id),
        "quick_actions": get_quick_actions("STATE_AUDITOR"),
        "recent_activity": get_recent_activity("STATE_AUDITOR", user_id, db)
    }


def get_dmo_dashboard(db: Session, user_id: int) -> Dict[str, Any]:
    """Prepares payload data for the DMO Dashboard."""
    # Resolve DMO Guntur context (default district ID = 1)
    district_id = 1
    dist = db.query(District).filter(District.id == district_id).first()
    dist_name = dist.name if dist else "Guntur"

    phc_count = db.query(Facility).filter(and_(Facility.district_id == district_id, Facility.facility_type == "PHC")).count()
    chc_count = db.query(Facility).filter(and_(Facility.district_id == district_id, Facility.facility_type == "CHC")).count()
    critical_count = db.query(Facility).filter(and_(Facility.district_id == district_id, Facility.status == "RED")).count()
    
    pending_transfers = db.query(TransferRequest).filter(TransferRequest.status == "Pending").all()
    pending_count = len(pending_transfers)

    summary = {
        "district_name": dist_name,
        "phcs_count": phc_count,
        "chcs_count": chc_count,
        "critical_facilities_count": critical_count,
        "pending_transfers_count": pending_count
    }

    # Gather live facility stats (Alerts)
    facility_status_list = attendance_service.get_facility_attendance_status(db, district_id)
    
    # Medicine alerts & stockout checks
    medicine_alerts = []
    crit_inv = inventory_service.get_critical_items(db)
    for item in crit_inv:
        if item.facility.district_id == district_id:
            medicine_alerts.append({
                "facility_name": item.facility.facility_name,
                "medicine_name": item.medicine_name,
                "stock": item.stock_available,
                "status": "CRITICAL" if item.stock_available == 0 else "LOW"
            })

    # AI Transfer Recommendations
    transfer_recs = []
    for trans in pending_transfers:
        from_fac = db.query(Facility).filter(Facility.id == trans.from_facility).first()
        to_fac = db.query(Facility).filter(Facility.id == trans.to_facility).first()
        transfer_recs.append({
            "id": trans.id,
            "sending_facility": from_fac.facility_name if from_fac else "CHC Tenali",
            "receiving_facility": to_fac.facility_name if to_fac else "PHC Pedanandipadu",
            "medicine": trans.medicine_name,
            "transfer_quantity": trans.quantity,
            "eta": "25 mins",
            "status": trans.status
        })

    return {
        "summary": summary,
        "cards": {
            "phcs": phc_count,
            "chcs": chc_count,
            "critical_centers": critical_count,
            "pending_transfers": pending_count
        },
        "facility_status": facility_status_list,
        "medicine_alerts": medicine_alerts,
        "alerts": [{"type": "info", "message": f"{pending_count} transfer requests require your approval."}],
        "ai_recommendations": transfer_recs,
        "notifications": get_notifications(db, user_id),
        "quick_actions": get_quick_actions("DMO"),
        "recent_activity": get_recent_activity("DMO", user_id, db)
    }


def prepare_transfer_letter_data(transfer_id: int, db: Session) -> Dict[str, Any]:
    """Helper to prepare structured metadata for official transfer voucher generation."""
    trans = db.query(TransferRequest).filter(TransferRequest.id == transfer_id).first()
    if not trans:
        raise HTTPException(status_code=404, detail="Transfer Request not found")

    from_fac = db.query(Facility).filter(Facility.id == trans.from_facility).first()
    to_fac = db.query(Facility).filter(Facility.id == trans.to_facility).first()

    return {
        "medical_justification": f"Redistribution of {trans.medicine_name} to fulfill stock shortages at {to_fac.facility_name if to_fac else 'PHC'} due to sudden disease count surge.",
        "jurisdiction_details": f"Issued under the authority of District Medical Office, Guntur District.",
        "book_transfer_code": f"BT-{trans.id:04d}",
        "gate_pass_information": f"GP-TEN-{trans.id:04d}-OUT",
        "cold_chain_requirement": trans.medicine_name.lower() == "insulin",
        "transport_notes": "Handle with care. Transport by designated medical supply vehicle."
    }


def get_superintendent_dashboard(db: Session, user_id: int) -> Dict[str, Any]:
    """Prepares payload data for the facility Superintendent Dashboard."""
    user = db.query(User).filter(User.id == user_id).first()
    facility_id = user.facility_id if user else 1

    # Summaries
    att_summary = attendance_service.get_attendance_summary(db, facility_id)
    inv_summary = inventory_service.get_inventory_summary(db, facility_id)
    
    # Beds
    bed = db.query(Bed).filter(Bed.facility_id == facility_id).first()
    beds_avail = bed.available_beds if bed else 2

    # Lab status
    labs = db.query(LabTest).filter(LabTest.facility_id == facility_id).all()
    lab_avail = len([l for l in labs if l.status == "Available"])

    # Pending Stock requests
    pending_reqs = db.query(StockRequest).filter(
        and_(StockRequest.facility_id == facility_id, StockRequest.status == "Pending")
    ).all()

    requests_list = []
    for req in pending_reqs:
        requester_user = db.query(User).filter(User.id == req.requested_by).first()
        requests_list.append({
            "id": req.id,
            "medicine": req.medicine_name,
            "requested_quantity": req.quantity_requested,
            "requested_by": requester_user.name if requester_user else "Pharmacist",
            "priority": "HIGH" if req.quantity_requested > 100 else "MEDIUM"
        })

    return {
        "summary": {
            "attendance": f"{att_summary['percentage']}% present",
            "inventory": inv_summary["status"],
            "beds_available": beds_avail,
            "lab_status": f"{lab_avail} tests available"
        },
        "cards": {
            "attendance_rate": att_summary["percentage"],
            "low_stock_medicines": inv_summary["low_stock_count"],
            "beds_available": beds_avail,
            "pending_requests": len(pending_reqs)
        },
        "pending_stock_requests": requests_list,
        "alerts": [{"type": "warning", "message": "Low stock alert detected!"}] if inv_summary["low_stock_count"] > 0 else [],
        "notifications": get_notifications(db, user_id),
        "quick_actions": get_quick_actions("SUPERINTENDENT"),
        "recent_activity": get_recent_activity("SUPERINTENDENT", user_id, db)
    }


def get_pharmacist_dashboard(db: Session, user_id: int) -> Dict[str, Any]:
    """Prepares payload data for the Pharmacist Dashboard."""
    user = db.query(User).filter(User.id == user_id).first()
    facility_id = user.facility_id if user else 1

    inv_summary = inventory_service.get_inventory_summary(db, facility_id)
    all_inventory = inventory_service.get_inventory(db, facility_id)
    low_stock = inventory_service.get_low_stock_items(db, facility_id)
    expiring = inventory_service.get_expiring_items(db, facility_id)

    pending_reqs = db.query(StockRequest).filter(
        and_(StockRequest.facility_id == facility_id, StockRequest.requested_by == user_id)
    ).all()

    inv_list = []
    for item in all_inventory:
        inv_list.append({
            "medicine_name": item.medicine_name,
            "batch_number": item.batch_number,
            "stock": item.stock_available,
            "expiry": item.expiry_date.strftime("%Y-%m-%d")
        })

    crit_list = []
    for item in low_stock:
        crit_list.append({
            "medicine_name": item.medicine_name,
            "current_stock": item.stock_available,
            "reorder_level": item.reorder_level,
            "status": "CRITICAL" if item.stock_available == 0 else "LOW"
        })

    reqs_list = []
    for req in pending_reqs:
        reqs_list.append({
            "medicine_name": req.medicine_name,
            "quantity": req.quantity_requested,
            "status": req.status
        })

    return {
        "summary": {
            "total_items": len(all_inventory),
            "low_stock": len(low_stock),
            "expiring": len(expiring)
        },
        "cards": {
            "medicine_count": len(all_inventory),
            "low_stock": len(low_stock),
            "critical_stock": len([i for i in low_stock if i.stock_available == 0]),
            "expiring_medicines": len(expiring)
        },
        "medicine_inventory": inv_list,
        "critical_medicines": crit_list,
        "pending_requests": reqs_list,
        "alerts": [{"type": "error", "message": "Critical medicine stockout!"}] if len([i for i in low_stock if i.stock_available == 0]) > 0 else [],
        "notifications": get_notifications(db, user_id),
        "quick_actions": get_quick_actions("PHARMACIST"),
        "recent_activity": get_recent_activity("PHARMACIST", user_id, db)
    }


def get_doctor_dashboard(db: Session, user_id: int) -> Dict[str, Any]:
    """Prepares payload data for the Doctor Dashboard."""
    user = db.query(User).filter(User.id == user_id).first()
    facility_id = user.facility_id if user else 1

    # Check today's checkin status
    today = date.today()
    log = db.query(Attendance).filter(and_(Attendance.user_id == user_id, Attendance.attendance_date == today)).first()
    attendance_status = log.attendance_status if log else "Absent"

    # Simulated patient load
    patients = [
        {"token": "TK-001", "name": "Appa Rao", "symptoms": "High fever, chills", "time": "09:45"},
        {"token": "TK-002", "name": "Sita Devi", "symptoms": "Severe stomach ache", "time": "10:15"},
        {"token": "TK-003", "name": "K. Venkatesh", "symptoms": "Dry cough", "time": "10:30"}
    ]

    return {
        "summary": {
            "attendance": attendance_status,
            "today_patients": len(patients),
            "emergency_cases": 1
        },
        "cards": {
            "attendance_status": attendance_status,
            "today_patients_count": len(patients),
            "emergency_cases": 1,
            "lab_pending": 3
        },
        "appointments": patients,
        "alerts": [],
        "notifications": get_notifications(db, user_id),
        "quick_actions": get_quick_actions("DOCTOR"),
        "recent_activity": get_recent_activity("DOCTOR", user_id, db)
    }


def get_nurse_dashboard(db: Session, user_id: int) -> Dict[str, Any]:
    """Prepares payload data for the Duty Nurse Dashboard."""
    user = db.query(User).filter(User.id == user_id).first()
    facility_id = user.facility_id if user else 1

    # Check today's checkin status
    today = date.today()
    log = db.query(Attendance).filter(and_(Attendance.user_id == user_id, Attendance.attendance_date == today)).first()
    attendance_status = log.attendance_status if log else "Absent"

    # Bed details
    bed = db.query(Bed).filter(Bed.facility_id == facility_id).first()
    avail = bed.available_beds if bed else 2
    occupied = bed.occupied_beds if bed else 4

    tasks = [
        {"time": "09:30", "task": "Check vitals - Bed 2", "status": "Completed"},
        {"time": "10:00", "task": "Administer Insulin - Bed 4", "status": "Pending"},
        {"time": "11:00", "task": "IV fluid change - Bed 1", "status": "Pending"}
    ]

    return {
        "summary": {
            "beds_available": avail,
            "beds_occupied": occupied
        },
        "cards": {
            "attendance_status": attendance_status,
            "beds_available": avail,
            "beds_occupied": occupied,
            "critical_patients": 1
        },
        "today_tasks": tasks,
        "alerts": [],
        "notifications": get_notifications(db, user_id),
        "quick_actions": get_quick_actions("NURSE"),
        "recent_activity": get_recent_activity("NURSE", user_id, db)
    }


def get_clerk_dashboard(db: Session, user_id: int) -> Dict[str, Any]:
    """Prepares payload data for the Registration Clerk Dashboard."""
    user = db.query(User).filter(User.id == user_id).first()
    facility_id = user.facility_id if user else 1

    # Simulated registrations
    registrations = 28
    
    # Check footfall log
    today = date.today()
    foot = db.query(PatientFootfall).filter(
        and_(PatientFootfall.facility_id == facility_id, PatientFootfall.date == today)
    ).first()
    footfall_count = foot.total_patients if foot else 35

    return {
        "summary": {
            "registered_patients": registrations,
            "daily_footfall": footfall_count
        },
        "cards": {
            "registered_patients": registrations,
            "daily_footfall": footfall_count,
            "pending_registrations": 2
        },
        "alerts": [],
        "notifications": get_notifications(db, user_id),
        "quick_actions": get_quick_actions("REGISTRATION_CLERK"),
        "recent_activity": get_recent_activity("REGISTRATION_CLERK", user_id, db)
    }


def get_lab_dashboard(db: Session, user_id: int) -> Dict[str, Any]:
    """Prepares payload data for the Lab Technician Dashboard."""
    user = db.query(User).filter(User.id == user_id).first()
    facility_id = user.facility_id if user else 1

    # Lab tests
    tests = db.query(LabTest).filter(LabTest.facility_id == facility_id).all()
    available = [t.test_name for t in tests if t.status == "Available"]
    unavailable = [t.test_name for t in tests if t.status == "Unavailable"]
    low_kits = [t.test_name for t in tests if t.kits_available < 10]

    return {
        "summary": {
            "available_count": len(available),
            "unavailable_count": len(unavailable)
        },
        "cards": {
            "tests_available": len(available),
            "tests_conducted": 14,
            "low_kits_count": len(low_kits),
            "pending_lab_reports": 2
        },
        "available_tests": [{"name": t} for t in available],
        "unavailable_tests": [{"name": t} for t in unavailable],
        "low_stock_kits": [{"name": t} for t in low_kits],
        "alerts": [{"type": "error", "message": f"Kits depleted: {', '.join(unavailable)}!"}] if unavailable else [],
        "notifications": get_notifications(db, user_id),
        "quick_actions": get_quick_actions("LAB_TECHNICIAN"),
        "recent_activity": get_recent_activity("LAB_TECHNICIAN", user_id, db)
    }


def get_ambulance_dashboard(db: Session, driver_id: int) -> Dict[str, Any]:
    """Prepares payload data for the Ambulance Driver Dashboard."""
    # Find active emergency run for driver (trip_status in Assigned, En Route, Patient Picked)
    active_trip = db.query(AmbulanceTrip).filter(
        and_(
            AmbulanceTrip.driver_id == driver_id,
            AmbulanceTrip.trip_status.in_(["Assigned", "En Route", "Patient Picked"])
        )
    ).first()

    pickup = "Not assigned"
    dest_name = "Not assigned"
    coords = "-"
    eta = "-"
    status_str = "Idle"

    if active_trip:
        pickup = f"Lat: {active_trip.pickup_latitude}, Lng: {active_trip.pickup_longitude}"
        coords = f"{active_trip.pickup_latitude},{active_trip.pickup_longitude}"
        status_str = active_trip.trip_status
        
        # Load hospital destination name silently
        dest_fac = db.query(Facility).filter(Facility.id == active_trip.destination_facility_id).first()
        dest_name = dest_fac.facility_name if dest_fac else "Guntur General Hospital"
        eta = "15 mins"

    completed_count = db.query(AmbulanceTrip).filter(
        and_(AmbulanceTrip.driver_id == driver_id, AmbulanceTrip.trip_status == "Completed")
    ).count()

    # Get driver details
    driver = db.query(User).filter(User.id == driver_id).first()

    return {
        "summary": {
            "driver_name": driver.name if driver else "Driver",
            "active_trip": status_str,
            "completed_trips": completed_count
        },
        "cards": {
            "today_trips": completed_count + (1 if active_trip else 0),
            "completed_trips": completed_count,
            "active_trip_status": status_str
        },
        "active_trip": {
            "pickup_address": pickup,
            "destination": dest_name,
            "route_map_coordinates": coords,
            "eta": eta,
            "status": status_str
        } if active_trip else None,
        "alerts": [{"type": "info", "message": "New emergency trip assigned!"}] if active_trip and status_str == "Assigned" else [],
        "notifications": get_notifications(db, driver_id),
        "quick_actions": get_quick_actions("AMBULANCE_DRIVER"),
        "recent_activity": get_recent_activity("AMBULANCE_DRIVER", driver_id, db)
    }


def get_supply_driver_dashboard(db: Session, driver_id: int) -> Dict[str, Any]:
    """Prepares payload data for the Supply Driver Dashboard."""
    # Find deliveries where status is In Transit or Approved (Assigned)
    active_deliveries = db.query(TransferRequest).filter(
        TransferRequest.status.in_(["Approved", "In Transit"])
    ).all()

    deliveries_list = []
    pending_count = 0
    completed_count = 0

    for trans in active_deliveries:
        from_fac = db.query(Facility).filter(Facility.id == trans.from_facility).first()
        to_fac = db.query(Facility).filter(Facility.id == trans.to_facility).first()
        
        deliveries_list.append({
            "id": trans.id,
            "pickup_facility": from_fac.facility_name if from_fac else "CHC Tenali",
            "destination_facility": to_fac.facility_name if to_fac else "PHC Pedanandipadu",
            "medicine": trans.medicine_name,
            "quantity": trans.quantity,
            "eta": "25 mins",
            "status": trans.status
        })
        if trans.status == "Approved":
            pending_count += 1

    completed_transfers = db.query(TransferRequest).filter(TransferRequest.status == "Completed").all()
    completed_count = len(completed_transfers)

    return {
        "summary": {
            "deliveries_assigned": len(deliveries_list),
            "completed": completed_count
        },
        "cards": {
            "today_deliveries": len(deliveries_list) + completed_count,
            "pending_deliveries": pending_count,
            "completed_deliveries": completed_count
        },
        "deliveries": deliveries_list,
        "alerts": [{"type": "info", "message": f"{pending_count} deliveries pending pickup."}] if pending_count > 0 else [],
        "notifications": get_notifications(db, driver_id),
        "quick_actions": get_quick_actions("SUPPLY_DRIVER"),
        "recent_activity": get_recent_activity("SUPPLY_DRIVER", driver_id, db)
    }


def get_supply_dashboard(db: Session, user_id: int) -> Dict[str, Any]:
    """Wrapper mapping to get_supply_driver_dashboard."""
    return get_supply_driver_dashboard(db, user_id)
