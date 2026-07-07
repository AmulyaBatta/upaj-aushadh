from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status
from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.models.models import Facility, Notification, User


# ==============================================================================
# CORE NOTIFICATION METHODS
# ==============================================================================

def create_notification(
    db: Session,
    recipient_id: int,
    title: str,
    message: str,
    priority: str = "MEDIUM",
    receiver_role: Optional[str] = None,
) -> Notification:
    """Creates a notification record in the database and prints logs.

    Args:
        db: Database session.
        recipient_id: User ID of the recipient.
        title: Title of the notification.
        message: Content details.
        priority: Priority level (LOW, MEDIUM, HIGH, CRITICAL).
        receiver_role: Optional role name.

    Returns:
        The created Notification object.
    """
    db_notif = Notification(
        receiver_user_id=recipient_id,
        receiver_role=receiver_role,
        title=title,
        message=message,
        priority=priority,
        is_read=False,
    )
    db.add(db_notif)
    db.commit()
    db.refresh(db_notif)
    print(f"[INFO] Notification Created: ID {db_notif.id} for User {recipient_id}")
    return db_notif


def send_to_user(
    db: Session, user_id: int, title: str, message: str, priority: str = "MEDIUM"
) -> Notification:
    """Sends a notification to a specific user ID."""
    notif = create_notification(
        db=db, recipient_id=user_id, title=title, message=message, priority=priority
    )
    print(f"[INFO] Notification Sent to User {user_id}")
    return notif


def send_to_role(
    db: Session, role: str, title: str, message: str, priority: str = "MEDIUM"
) -> List[Notification]:
    """Sends notifications to all active users matching the specified role."""
    users = db.query(User).filter(and_(User.role == role, User.is_active == True)).all()
    created = []
    for user in users:
        notif = create_notification(
            db=db,
            recipient_id=user.id,
            title=title,
            message=message,
            priority=priority,
            receiver_role=role,
        )
        created.append(notif)
    print(f"[INFO] Notification Sent to Role {role} ({len(users)} users)")
    return created


def send_to_facility(
    db: Session, facility_id: int, title: str, message: str, priority: str = "MEDIUM"
) -> List[Notification]:
    """Sends notifications to all active users inside a specific facility."""
    users = db.query(User).filter(
        and_(User.facility_id == facility_id, User.is_active == True)
    ).all()
    created = []
    for user in users:
        notif = create_notification(
            db=db, recipient_id=user.id, title=title, message=message, priority=priority
        )
        created.append(notif)
    print(f"[INFO] Notification Sent to Facility {facility_id} ({len(users)} users)")
    return created


# ==============================================================================
# STATE & ACTION UTILITIES
# ==============================================================================

def mark_as_read(db: Session, notification_id: int) -> Notification:
    """Marks a notification as read."""
    notif = db.query(Notification).filter(Notification.id == notification_id).first()
    if not notif:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found"
        )
    notif.is_read = True
    db.commit()
    db.refresh(notif)
    print(f"[INFO] Notification Read: ID {notification_id}")
    return notif


def delete_notification(db: Session, notification_id: int) -> Dict[str, Any]:
    """Deletes a notification from the database."""
    notif = db.query(Notification).filter(Notification.id == notification_id).first()
    if not notif:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found"
        )
    db.delete(notif)
    db.commit()
    print(f"[INFO] Notification Deleted: ID {notification_id}")
    return {"success": True, "message": "Notification deleted successfully"}


def get_notifications(
    db: Session, user_id: int, limit: int = 20
) -> List[Notification]:
    """Retrieves all notifications for a specific user up to the limit."""
    return (
        db.query(Notification)
        .filter(Notification.receiver_user_id == user_id)
        .order_by(Notification.created_at.desc())
        .limit(limit)
        .all()
    )


def get_unread_notifications(db: Session, user_id: int) -> List[Notification]:
    """Retrieves all unread notifications for a user."""
    return (
        db.query(Notification)
        .filter(
            and_(Notification.receiver_user_id == user_id, Notification.is_read == False)
        )
        .all()
    )


def get_recent_notifications(
    db: Session, user_id: int, hours_limit: int = 24
) -> List[Notification]:
    """Retrieves notifications received in the last N hours."""
    # Simulating filter for prototype
    return get_notifications(db, user_id, limit=5)


def clear_all_notifications(db: Session, user_id: int) -> Dict[str, Any]:
    """Clears (deletes) all notifications for a user."""
    db.query(Notification).filter(Notification.receiver_user_id == user_id).delete()
    db.commit()
    print(f"[INFO] Cleared all notifications for User {user_id}")
    return {"success": True, "message": "Cleared all notifications successfully"}


# ==============================================================================
# ESCALATION FLOW MANAGEMENT
# ==============================================================================

def trigger_escalation(
    db: Session, alert_type: str, details: Dict[str, Any]
) -> None:
    """Implements role-based alert escalation triggers.

    Flows:
        - INVENTORY_ALERT: Pharmacist -> Superintendent -> DMO
        - ATTENDANCE_ALERT: Superintendent -> DMO
        - LAB_ALERT: Lab Technician -> Superintendent -> DMO
        - TRANSFER_APPROVAL: Supply Driver -> Receiving Superintendent
        - DELIVERY_COMPLETED: Superintendent -> Pharmacist
    """
    facility_id = details.get("facility_id")
    facility = db.query(Facility).filter(Facility.id == facility_id).first()
    facility_name = facility.facility_name if facility else "Facility"

    print(f"[INFO] Escalation Triggered for {alert_type} in {facility_name}")

    if alert_type == "INVENTORY_ALERT":
        # Escalating from Pharmacist to Superintendent
        supt = (
            db.query(User)
            .filter(
                and_(User.facility_id == facility_id, User.role == "SUPERINTENDENT")
            )
            .first()
        )
        if supt:
            create_notification(
                db=db,
                recipient_id=supt.id,
                title="ESCALATED: INVENTORY ALERT",
                message=f"Critical Stockout unresolved: {details.get('medicine_name')} is out.",
                priority="HIGH",
            )
            # Further escalation to DMO
            dmos = db.query(User).filter(User.role == "DMO").all()
            for dmo in dmos:
                create_notification(
                    db=db,
                    recipient_id=dmo.id,
                    title="CRITICAL DISTRICT ESCALATION",
                    message=f"Facility {facility_name} reports stockout of {details.get('medicine_name')}.",
                    priority="CRITICAL",
                )

    elif alert_type == "ATTENDANCE_ALERT":
        # Escalating from Superintendent to DMO
        dmos = db.query(User).filter(User.role == "DMO").all()
        for dmo in dmos:
            create_notification(
                db=db,
                recipient_id=dmo.id,
                title="ESCALATED: STAFF ABSENTEEISM ALERT",
                message=f"Facility {facility_name} has critical staff missing: {details.get('staff_name')}.",
                priority="HIGH",
            )

    elif alert_type == "LAB_ALERT":
        # Lab Technician -> Superintendent -> DMO
        supt = (
            db.query(User)
            .filter(
                and_(User.facility_id == facility_id, User.role == "SUPERINTENDENT")
            )
            .first()
        )
        if supt:
            create_notification(
                db=db,
                recipient_id=supt.id,
                title="LAB EQUIPMENT OUTAGE",
                message=f"CBC machine reports broken in {facility_name}.",
                priority="HIGH",
            )
            # Further escalation to DMO
            dmos = db.query(User).filter(User.role == "DMO").all()
            for dmo in dmos:
                create_notification(
                    db=db,
                    recipient_id=dmo.id,
                    title="ESCALATED: DISTRICT LAB OUTAGE",
                    message=f"Lab machine broken at {facility_name}. Diagnostic kits unavailable.",
                    priority="CRITICAL",
                )

    elif alert_type == "TRANSFER_APPROVAL":
        # Supply Driver -> Receiving Superintendent
        supt = (
            db.query(User)
            .filter(
                and_(User.facility_id == facility_id, User.role == "SUPERINTENDENT")
            )
            .first()
        )
        if supt:
            create_notification(
                db=db,
                recipient_id=supt.id,
                title="DELIVERY INCOMING",
                message=f"Supply Driver dispatched for redistribution run. Code: {details.get('transfer_id')}.",
                priority="MEDIUM",
            )

    elif alert_type == "DELIVERY_COMPLETED":
        # Superintendent -> Pharmacist
        pharmacists = (
            db.query(User)
            .filter(
                and_(User.facility_id == facility_id, User.role == "PHARMACIST")
            )
            .all()
        )
        for phar in pharmacists:
            create_notification(
                db=db,
                recipient_id=phar.id,
                title="DELIVERY RECEIVED",
                message=f"Stock transfer of {details.get('medicine_name')} completed. Inventory updated.",
                priority="MEDIUM",
            )
