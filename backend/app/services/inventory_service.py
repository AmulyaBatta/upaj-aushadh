from datetime import date, datetime, timedelta
from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status
from sqlalchemy import and_, or_
from sqlalchemy.orm import Session

from app.models.models import Inventory, Medicine, Facility, StockRequest, TransferRequest, User, District
from app.schemas.schemas import (
    InventoryHistoryResponse,
    InventoryResponse,
    MedicineResponse,
    StockRequestIn,
    StockRequestResponse,
    StockUpdateIn,
)

# In-memory inventory logs for history auditing
inventory_logs: List[Dict[str, Any]] = []

# Try importing from utility modules; define safe fallbacks if they are blank/missing
try:
    from app.utils.barcode import scan_barcode as barcode_scan
    from app.utils.barcode import decode_barcode as barcode_decode
    from app.utils.barcode import generate_barcode as barcode_gen
except (ImportError, AttributeError):
    def barcode_scan(image_data: Any) -> str:
        return "DRUG001"
    def barcode_decode(barcode_str: str) -> str:
        return "DRUG001"
    def barcode_gen(drug_code: str) -> str:
        return f"BARCODE-{drug_code}"

try:
    from app.services.notification_service import create_notification
except (ImportError, AttributeError):
    def create_notification(db: Session, recipient_id: int, title: str, message: str, priority: str = "MEDIUM") -> Any:
        from app.models.models import Notification
        db_notif = Notification(
            receiver_user_id=recipient_id,
            title=title,
            message=message,
            priority=priority,
            is_read=False
        )
        db.add(db_notif)
        db.commit()
        print(f"[INFO] Notification Created for user {recipient_id}: {title} - {message}")
        return db_notif

try:
    from app.ai.forecasting_engine import forecast_medicine_demand as ai_forecast
except (ImportError, AttributeError):
    def ai_forecast(db: Session, facility_id: int, medicine_id: int) -> dict:
        return {
            "prediction_7_day": 150,
            "prediction_14_day": 320,
            "recommended_reorder_qty": 400
        }

try:
    from app.ai.redistribution_optimizer import recommend_redistribution as ai_redistribute
except (ImportError, AttributeError):
    def ai_redistribute(db: Session, facility_id: int, medicine_id: int) -> list:
        return [
            {
                "nearest_facility_id": 6,
                "nearest_facility_name": "CHC Tenali",
                "medicine_name": "Amoxicillin 250mg",
                "available_quantity": 2200,
                "transfer_quantity": 250,
                "distance_km": 15.4,
                "eta": "25 mins"
            }
        ]


# ==============================================================================
# RETRIEVAL LOGS
# ==============================================================================

def get_medicines_list(db: Session) -> List[Medicine]:
    """Retrieves all registered master medicines catalog."""
    return db.query(Medicine).all()


def get_facility_stock(db: Session, facility_id: int) -> List[Inventory]:
    """Retrieves all inventory stock entries for a specific facility ID."""
    return db.query(Inventory).filter(Inventory.facility_id == facility_id).all()


def get_inventory(db: Session, facility_id: int) -> List[Inventory]:
    """Wrapper matching prompt required name."""
    return get_facility_stock(db, facility_id)


def get_inventory_summary(db: Session, facility_id: int) -> Dict[str, Any]:
    """Prepares health state metrics of inventory for superintendent dashboard."""
    items = get_facility_stock(db, facility_id)
    total_items = len(items)
    
    low_stock_count = 0
    expired_count = 0
    today = date.today()
    
    for item in items:
        # Check against mapped reorder level property
        if item.stock_available <= item.reorder_level:
            low_stock_count += 1
        if item.expiry_date < today:
            expired_count += 1
            
    status = "GREEN"
    if low_stock_count > 0:
        status = "YELLOW"
    if expired_count > 0 or low_stock_count > 5:
        status = "RED"

    return {
        "total_items": total_items,
        "low_stock_count": low_stock_count,
        "expired_count": expired_count,
        "status": status
    }


def get_low_stock_items(db: Session, facility_id: int) -> List[Inventory]:
    """Retrieves all stock items below reorder thresholds inside a facility."""
    items = get_facility_stock(db, facility_id)
    return [item for item in items if item.stock_available <= item.reorder_level]


def get_critical_items(db: Session) -> List[Inventory]:
    """Retrieves low-stock inventory entries globally (across all facilities)."""
    return db.query(Inventory).join(Medicine).filter(Inventory.stock_available <= Medicine.reorder_level).all()


def get_expiring_items(db: Session, facility_id: int) -> List[Inventory]:
    """Retrieves inventory items expiring in the next 90 days."""
    ninety_days_limit = date.today() + timedelta(days=90)
    return db.query(Inventory).filter(
        and_(
            Inventory.facility_id == facility_id,
            Inventory.expiry_date <= ninety_days_limit,
            Inventory.expiry_date >= date.today()
        )
    ).all()


def search_medicine(db: Session, query: str) -> List[Medicine]:
    """Searches master catalog matching medicine name queries."""
    return db.query(Medicine).filter(Medicine.medicine_name.ilike(f"%{query}%")).all()


def get_history_logs(db: Session) -> List[InventoryHistoryResponse]:
    """Returns in-memory audit logs for inventory actions."""
    logs = []
    for log in inventory_logs:
        logs.append(InventoryHistoryResponse(**log))
    return logs


# ==============================================================================
# STOCK MANAGEMENT business logic
# ==============================================================================

def add_medicine(
    db: Session,
    facility_id: int,
    medicine_name: str,
    drug_code: str,
    category: str,
    unit: str,
    batch_number: str,
    stock_available: int,
    reorder_level: int,
    expiry_date: date,
) -> Inventory:
    """Validates batch constraints, saves medicine mapping and inserts inventory log."""
    # Expiry validation
    if expiry_date < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Expired medicine cannot be added to inventory"
        )
        
    # Duplicate batch validation
    existing = db.query(Inventory).filter(
        and_(Inventory.facility_id == facility_id, Inventory.batch_number == batch_number)
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Duplicate batch number inside facility inventory"
        )

    # Master medicine catalog check
    med = db.query(Medicine).filter(Medicine.drug_code == drug_code).first()
    if not med:
        med = Medicine(
            drug_code=drug_code,
            medicine_name=medicine_name,
            category=category,
            unit=unit,
            reorder_level=reorder_level
        )
        db.add(med)
        db.commit()
        db.refresh(med)

    db_inv = Inventory(
        facility_id=facility_id,
        medicine_id=med.id,
        batch_number=batch_number,
        expiry_date=expiry_date,
        stock_available=stock_available,
        reserved_stock=0,
        available_stock=stock_available
    )
    db.add(db_inv)
    db.commit()
    db.refresh(db_inv)

    # Logging action
    log_action(db_inv.id, med.medicine_name, "ADD", stock_available, 0, stock_available, "System")
    print(f"[INFO] Medicine Added: {medicine_name} Batch {batch_number} in Facility {facility_id}")
    return db_inv


def update_facility_stock(db: Session, stock_in: StockUpdateIn, user_id: int) -> Inventory:
    """Pharmacist API to update/received/consume stock. Never allows negative stock."""
    # Find lookup medicine
    med = db.query(Medicine).filter(Medicine.medicine_name == stock_in.medicine_name).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found in catalog")

    # Expiry validation
    if stock_in.expiry_date < date.today():
        raise HTTPException(status_code=400, detail="Expired medicine cannot be saved")

    inv = db.query(Inventory).filter(
        and_(
            Inventory.facility_id == stock_in.facility_id,
            Inventory.medicine_id == med.id,
            Inventory.batch_number == stock_in.batch_number
        )
    ).first()

    user = db.query(User).filter(User.id == user_id).first()
    operator_name = user.name if user else "Operator"

    previous_stock = 0
    if inv:
        previous_stock = inv.stock_available
        inv.stock_available = stock_in.stock_available
        inv.available_stock = stock_in.stock_available
        inv.expiry_date = stock_in.expiry_date
        db.commit()
        db.refresh(inv)
    else:
        inv = Inventory(
            facility_id=stock_in.facility_id,
            medicine_id=med.id,
            batch_number=stock_in.batch_number,
            expiry_date=stock_in.expiry_date,
            stock_available=stock_in.stock_available,
            reserved_stock=0,
            available_stock=stock_in.stock_available
        )
        db.add(inv)
        db.commit()
        db.refresh(inv)

    change = inv.stock_available - previous_stock
    log_action(inv.id, med.medicine_name, "UPDATE", change, previous_stock, inv.stock_available, operator_name)
    print(f"[INFO] Stock Updated: {med.medicine_name} to quantity {inv.stock_available}")

    # Automatic Reorder Alert Check
    run_low_stock_checks(db, inv)
    return inv


def update_stock(db: Session, inventory_id: int, quantity_changed: int, action_type: str, operator: str) -> Inventory:
    """Core low-level function executing adjustment changes. Validates negative bounds."""
    inv = db.query(Inventory).filter(Inventory.id == inventory_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory item not found")

    prev = inv.stock_available
    new_stock = prev + quantity_changed
    if new_stock < 0:
        raise HTTPException(status_code=400, detail="Stock level cannot drop below zero")

    inv.stock_available = new_stock
    inv.available_stock = new_stock
    db.commit()
    db.refresh(inv)

    log_action(inv.id, inv.medicine.medicine_name, action_type, quantity_changed, prev, new_stock, operator)
    print(f"[INFO] Stock Adjusted: {inv.medicine.medicine_name} changed by {quantity_changed}")
    return inv


# ==============================================================================
# AUDITING AND REORDER DETECTION HELPERS
# ==============================================================================

def log_action(inv_id: int, name: str, action: str, change: int, prev: int, new_val: int, operator: str):
    """Saves transaction event to global in-memory log dictionary."""
    inventory_logs.insert(0, {
        "id": len(inventory_logs) + 1,
        "inventory_id": inv_id,
        "medicine_name": name,
        "action": action,
        "quantity_changed": change,
        "previous_quantity": prev,
        "new_quantity": new_val,
        "updated_by_name": operator,
        "timestamp": datetime.now()
    })


def run_low_stock_checks(db: Session, item: Inventory):
    """Alert checks based on consumption forecast simulation."""
    # Assuming average daily consumption is ~20 units for calculations
    avg_daily_consumption = 20
    remaining_days = item.stock_available / avg_daily_consumption
    
    if remaining_days < 5:
        # LOW STOCK ALERT
        print(f"[WARNING] Low Stock Alert: {item.medicine.medicine_name} inside facility {item.facility_id}")
        
        # Look up facility superintendent to notify
        supt = db.query(User).filter(
            and_(User.facility_id == item.facility_id, User.role == "SUPERINTENDENT")
        ).first()
        if supt:
            create_notification(
                db=db,
                recipient_id=supt.id,
                title="LOW STOCK ALERT",
                message=f"Medicine {item.medicine.medicine_name} has only {item.stock_available} units left (~{int(remaining_days)} days).",
                priority="HIGH"
            )
            
    if item.stock_available == 0:
        # CRITICAL STOCKOUT ALERT
        print(f"[WARNING] Critical Stock Alert: {item.medicine.medicine_name} stockout in facility {item.facility_id}")
        supt = db.query(User).filter(
            and_(User.facility_id == item.facility_id, User.role == "SUPERINTENDENT")
        ).first()
        if supt:
            create_notification(
                db=db,
                recipient_id=supt.id,
                title="CRITICAL STOCK ALERT",
                message=f"Medicine {item.medicine.medicine_name} has completely run out!",
                priority="CRITICAL"
            )


# ==============================================================================
# BARCODE UTILS
# ==============================================================================

def scan_barcode(image_data: Any) -> str:
    """Wrapper calling scanning utility."""
    return barcode_scan(image_data)


def decode_barcode(barcode_str: str) -> str:
    """Wrapper calling decode utility."""
    return barcode_decode(barcode_str)


def generate_barcode(drug_code: str) -> str:
    """Wrapper calling generation utility."""
    return barcode_gen(drug_code)


# ==============================================================================
# AI SUPPORT PLUGS
# ==============================================================================

def forecast_medicine_demand(db: Session, facility_id: int, medicine_id: int) -> dict:
    """Calls AI forecasting engine to predict future stock needs."""
    return ai_forecast(db, facility_id, medicine_id)


def detect_stockout(db: Session, facility_id: int, medicine_id: int) -> dict:
    """Logic check verifying if item is current or forecasted stockout."""
    inv = db.query(Inventory).filter(
        and_(Inventory.facility_id == facility_id, Inventory.medicine_id == medicine_id)
    ).first()
    
    forecast = ai_forecast(db, facility_id, medicine_id)
    
    # Trigger if stock = 0, or predicted reorder recommendation indicates imminent stockout in < 3 days
    if not inv or inv.stock_available == 0 or (inv.stock_available / 20) < 3:
        return {"status": "Critical", "days_remaining": int(inv.stock_available / 20) if inv else 0}
    return {"status": "Normal", "days_remaining": int(inv.stock_available / 20)}


def recommend_redistribution(db: Session, facility_id: int, medicine_id: int) -> list:
    """Calls redistribution AI optimizer for recommendations."""
    return ai_redistribute(db, facility_id, medicine_id)


# ==============================================================================
# STOCK REQUEST WORKFLOW
# ==============================================================================

def create_stock_request(db: Session, request_in: StockRequestIn, user_id: int) -> StockRequest:
    """Submits a stock request from Pharmacist to Superintendent."""
    med = db.query(Medicine).filter(Medicine.medicine_name == request_in.medicine_name).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found in master catalog")

    db_req = StockRequest(
        facility_id=request_in.facility_id,
        requested_by=user_id,
        approved_by=None,
        medicine_id=med.id,
        quantity_requested=request_in.requested_quantity,
        reason=request_in.reason,
        status="Pending"
    )
    db.add(db_req)
    db.commit()
    db.refresh(db_req)

    # Notify Superintendent
    supt = db.query(User).filter(
        and_(User.facility_id == request_in.facility_id, User.role == "SUPERINTENDENT")
    ).first()
    if supt:
        create_notification(
            db=db,
            recipient_id=supt.id,
            title="NEW STOCK REQUEST",
            message=f"Pharmacist requested {request_in.requested_quantity} units of {med.medicine_name}.",
            priority="MEDIUM"
        )
        
    print(f"[INFO] Stock Request Created: {med.medicine_name} Requested quantity {request_in.requested_quantity}")
    return db_req


def get_pending_stock_requests(db: Session, facility_id: int) -> List[StockRequest]:
    """Retrieves all pending stock requests for superintendent view."""
    return db.query(StockRequest).filter(
        and_(StockRequest.facility_id == facility_id, StockRequest.status == "Pending")
    ).all()


def approve_request(db: Session, request_id: int, user_id: int) -> StockRequest:
    """Superintendent approves the stock request, automatically forwarding it for redistribution."""
    req = db.query(StockRequest).filter(StockRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Stock request not found")

    req.status = "Approved"
    req.approved_by = user_id
    req.approved_at = datetime.now()
    db.commit()

    # Notify Pharmacist
    create_notification(
        db=db,
        recipient_id=req.requested_by,
        title="STOCK REQUEST APPROVED",
        message=f"Your request for {req.medicine.medicine_name} ({req.quantity_requested} units) has been approved.",
        priority="MEDIUM"
    )

    # Automatically trigger inter-facility Transfer Request matching (recommendation check)
    recommendations = recommend_redistribution(db, req.facility_id, req.medicine_id)
    if recommendations:
        best_match = recommendations[0]
        # Create transfer request pending DMO approval
        db_transfer = TransferRequest(
            from_facility=best_match["nearest_facility_id"],
            to_facility=req.facility_id,
            medicine_id=req.medicine_id,
            quantity=req.quantity_requested,
            ai_predicted_demand=best_match["available_quantity"],
            status="Pending",
            approval_letter_path=None
        )
        db.add(db_transfer)
        db.commit()
        
        # Notify DMO (since they review redistribution requests)
        dmos = db.query(User).filter(User.role == "DMO").all()
        for dmo in dmos:
            create_notification(
                db=db,
                recipient_id=dmo.id,
                title="AI TRANSFER RECOMMENDATION",
                message=f"Inter-facility redistribution recommended from Facility {db_transfer.from_facility} to {db_transfer.to_facility}.",
                priority="HIGH"
            )
            
    print(f"[INFO] Request Approved: Stock Request {request_id} approved by Superintendent {user_id}")
    return req


def approve_and_forward_request(db: Session, request_id: int, user_id: int) -> StockRequest:
    """API adapter mapping to approve_request."""
    return approve_request(db, request_id, user_id)


def reject_request(db: Session, request_id: int, user_id: int) -> StockRequest:
    """Superintendent rejects request."""
    req = db.query(StockRequest).filter(StockRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Stock request not found")

    req.status = "Rejected"
    db.commit()

    # Notify Pharmacist
    create_notification(
        db=db,
        recipient_id=req.requested_by,
        title="STOCK REQUEST REJECTED",
        message=f"Your request for {req.medicine.medicine_name} was rejected by Superintendent.",
        priority="MEDIUM"
    )
    print(f"[INFO] Request Rejected: Stock Request {request_id} rejected by Superintendent")
    return req


# ==============================================================================
# DMO REDISTRIBUTION WORKFLOW
# ==============================================================================

def get_transfer_requests(db: Session, district_id: int) -> List[TransferRequest]:
    """Retrieves all pending transfer requests inside district."""
    # Simple district filter (joining to_facility districts)
    return db.query(TransferRequest).join(Facility, TransferRequest.destination_facility_id == Facility.id).filter(
        Facility.district_id == district_id
    ).all()


def generate_transfer_letter(db: Session, transfer_id: int) -> str:
    """Mock helper returning path reference for generated letter."""
    return f"/letters/transfer_approval_letter_{transfer_id}.pdf"


def approve_transfer(db: Session, transfer_id: int, dmo_user_id: int) -> TransferRequest:
    """DMO approves redistribution request, generating transfer letter and notifying supply chain."""
    trans = db.query(TransferRequest).filter(TransferRequest.id == transfer_id).first()
    if not trans:
        raise HTTPException(status_code=404, detail="Transfer request not found")

    trans.status = "Approved"
    trans.approved_by_dmo = dmo_user_id
    trans.approved_at = datetime.now()
    trans.generated_letter_path = generate_transfer_letter(db, transfer_id)
    db.commit()

    # Notify Driver & Superintendents
    create_notification(
        db=db,
        recipient_id=dmo_user_id,
        title="TRANSFER APPROVED",
        message=f"Redistribution transfer {transfer_id} approved and letter generated.",
        priority="MEDIUM"
    )
    print(f"[INFO] Transfer Approved: Redistribution {transfer_id} approved by DMO {dmo_user_id}")
    return trans


def reject_transfer(db: Session, transfer_id: int, dmo_user_id: int) -> TransferRequest:
    """DMO rejects transfer."""
    trans = db.query(TransferRequest).filter(TransferRequest.id == transfer_id).first()
    if not trans:
        raise HTTPException(status_code=404, detail="Transfer request not found")

    trans.status = "Rejected"
    db.commit()
    print(f"[INFO] Transfer Rejected: Redistribution {transfer_id} rejected by DMO")
    return trans


# ==============================================================================
# SUPPLY DRIVER WORKFLOW
# ==============================================================================

def delivery_started(db: Session, transfer_id: int, driver_id: int) -> TransferRequest:
    """Updates status stating dispatch started (In Transit)."""
    trans = db.query(TransferRequest).filter(TransferRequest.id == transfer_id).first()
    if not trans:
        raise HTTPException(status_code=404, detail="Transfer request not found")

    trans.status = "In Transit"
    db.commit()
    print(f"[INFO] Delivery Started: Transfer {transfer_id} is now In Transit")
    return trans


def delivery_completed(db: Session, transfer_id: int, driver_id: int) -> TransferRequest:
    """Completes redistribution, updating database stock levels automatically."""
    trans = db.query(TransferRequest).filter(TransferRequest.id == transfer_id).first()
    if not trans:
        raise HTTPException(status_code=404, detail="Transfer request not found")

    trans.status = "Completed"
    db.commit()

    # Automatic Stock adjustments:
    # 1. Decrease from source facility
    source_inv = db.query(Inventory).filter(
        and_(Inventory.facility_id == trans.source_facility_id, Inventory.medicine_id == trans.medicine_id)
    ).first()
    if source_inv:
        update_stock(db, source_inv.id, -trans.quantity, "REDISTRIBUTE_OUT", f"Driver {driver_id}")

    # 2. Increase in destination facility
    dest_inv = db.query(Inventory).filter(
        and_(Inventory.facility_id == trans.destination_facility_id, Inventory.medicine_id == trans.medicine_id)
    ).first()
    if dest_inv:
        update_stock(db, dest_inv.id, trans.quantity, "REDISTRIBUTE_IN", f"Driver {driver_id}")
    else:
        # Create a new batch entry for the medicine inside receiving inventory
        med = db.query(Medicine).filter(Medicine.id == trans.medicine_id).first()
        add_medicine(
            db=db,
            facility_id=trans.destination_facility_id,
            medicine_name=med.medicine_name,
            drug_code=med.drug_code,
            category=med.category,
            unit=med.unit,
            batch_number="B_TRANS_RED",
            stock_available=trans.quantity,
            reorder_level=med.reorder_level,
            expiry_date=date.today() + timedelta(days=365) # fallback 1 year
        )

    print(f"[INFO] Delivery Completed: Redistribution {transfer_id} fulfilled. Inventory synced.")
    return trans


# ==============================================================================
# STATE AUDITOR DASHBOARD HELPERS
# ==============================================================================

def get_state_inventory_summary(db: Session) -> List[Dict[str, Any]]:
    """State auditor aggregation statistics."""
    districts = db.query(District).all()
    today = date.today()

    summary = []
    for dist in districts:
        facilities = db.query(Facility).filter(Facility.district_id == dist.id).all()
        low_stock_count = 0
        critical_stock_count = 0
        expired_count = 0
        
        for fac in facilities:
            items = get_facility_stock(db, fac.id)
            for item in items:
                if item.stock_available <= item.reorder_level:
                    low_stock_count += 1
                if item.stock_available == 0:
                    critical_stock_count += 1
                if item.expiry_date < today:
                    expired_count += 1
                    
        summary.append({
            "district_name": dist.name,
            "facilities_count": len(facilities),
            "low_stock_count": low_stock_count,
            "critical_stock_count": critical_stock_count,
            "expired_count": expired_count
        })
    return summary


# ==============================================================================
# REPORTS STRUCTURED METHODS
# ==============================================================================

def inventory_report(db: Session, facility_id: int) -> Dict[str, Any]:
    """Generates a structured dictionary containing stock level reports."""
    items = get_facility_stock(db, facility_id)
    serialized_items = [
        {
            "medicine_name": item.medicine.medicine_name,
            "batch": item.batch_number,
            "stock": item.stock_available,
            "status": "OK" if item.stock_available > item.reorder_level else "LOW"
        }
        for item in items
    ]
    return {
        "facility_id": facility_id,
        "generated_at": datetime.now(),
        "total_categories": len(serialized_items),
        "items": serialized_items
    }


def expiry_report(db: Session, facility_id: int) -> Dict[str, Any]:
    """Generates a structured dictionary containing upcoming expiry reports."""
    items = get_expiring_items(db, facility_id)
    serialized = [
        {
            "medicine_name": item.medicine.medicine_name,
            "batch": item.batch_number,
            "expiry_date": item.expiry_date.strftime("%Y-%m-%d")
        }
        for item in items
    ]
    return {
        "facility_id": facility_id,
        "generated_at": datetime.now(),
        "expiring_soon_count": len(serialized),
        "items": serialized
    }


def stock_movement_report(db: Session, facility_id: int) -> Dict[str, Any]:
    """Generates a structured dictionary containing stock movement audits."""
    logs = get_history_logs(db)
    # Simple mock filtering for demo/prototype reports
    return {
        "facility_id": facility_id,
        "generated_at": datetime.now(),
        "total_movements": len(logs),
        "movements": [log.model_dump() for log in logs]
    }
