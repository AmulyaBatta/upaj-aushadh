from typing import Any, List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.security import PHARMACIST, SUPERINTENDENT, get_current_user, require_roles
from app.database.connection import get_db
from app.schemas.schemas import (
    InventoryHistoryResponse,
    InventoryResponse,
    MedicineResponse,
    StockRequestIn,
    StockRequestResponse,
    StockUpdateIn,
)
from app.services import inventory_service

router = APIRouter(
    prefix="/api/inventory",
    tags=["Inventory"],
)


@router.get(
    "",
    response_model=List[MedicineResponse],
    status_code=status.HTTP_200_OK,
    summary="Get all medicines in master catalog",
)
def get_all_medicines(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Retrieves a list of all registered medicines from the master catalog."""
    return inventory_service.get_medicines_list(db=db)


@router.get(
    "/critical",
    response_model=List[InventoryResponse],
    status_code=status.HTTP_200_OK,
    summary="Get critical (low-stock) medicines",
)
def get_critical_inventory(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Retrieves all inventory items across facilities that are at or below

    their defined reorder thresholds.
    """
    return inventory_service.get_critical_items(db=db)


@router.get(
    "/history",
    response_model=List[InventoryHistoryResponse],
    status_code=status.HTTP_200_OK,
    summary="Get inventory transaction history logs",
)
def get_inventory_history(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Retrieves inventory transactions audit logs for historical tracking."""
    return inventory_service.get_history_logs(db=db)


@router.get(
    "/{facility_id}",
    response_model=List[InventoryResponse],
    status_code=status.HTTP_200_OK,
    summary="Get inventory levels for a facility",
)
def get_facility_inventory(
    facility_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Retrieves the complete medicine stock level details for a specific facility ID."""
    return inventory_service.get_facility_stock(db=db, facility_id=facility_id)


@router.post(
    "/update",
    response_model=InventoryResponse,
    status_code=status.HTTP_200_OK,
    summary="Update medicine stock level",
)
def update_stock(
    stock_in: StockUpdateIn,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(PHARMACIST, SUPERINTENDENT)),
):
    """Updates the medicine stock level for a facility.

    Restricted to Pharmacist and Superintendent roles.
    """
    return inventory_service.update_facility_stock(
        db=db, stock_in=stock_in, user_id=current_user["user_id"]
    )


@router.post(
    "/request",
    response_model=StockRequestResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Pharmacist requests stock replenishment",
)
def request_stock(
    request_in: StockRequestIn,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(PHARMACIST)),
):
    """Submits a stock request from a facility pharmacist to the facility superintendent.

    Restricted to Pharmacist role.
    """
    return inventory_service.create_stock_request(
        db=db, request_in=request_in, user_id=current_user["user_id"]
    )


@router.put(
    "/request/{request_id}/approve",
    response_model=StockRequestResponse,
    status_code=status.HTTP_200_OK,
    summary="Superintendent approves a stock request",
)
def approve_stock_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(SUPERINTENDENT)),
):
    """Approves an active stock request and forwards it to the supply chain/distributor.

    Restricted to Superintendent role.
    """
    return inventory_service.approve_and_forward_request(
        db=db, request_id=request_id, user_id=current_user["user_id"]
    )
