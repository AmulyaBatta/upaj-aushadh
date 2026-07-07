import io
import logging
from typing import Any, Dict, Optional

from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.models.models import Inventory

logger = logging.getLogger(__name__)

try:
    from PIL import Image
    from pyzbar import pyzbar
    import qrcode
    HAS_LIBS = True
except (ImportError, OSError):
    HAS_LIBS = False
    logger.warning("pyzbar, qrcode, or Pillow not installed or missing DLL dependencies. Running in mock mode.")


# ==============================================================================
# DECODING & SCANNING WORKFLOWS
# ==============================================================================

def scan_barcode(image_bytes: bytes) -> str:
    """Decodes scanned QR/Barcode image bytes to extract payload string."""
    if not HAS_LIBS:
        # Return fallback mock code for demo
        return "PARACETAMOL|B_PCM_01|2027-12-31|AP_Gov"
    try:
        image = Image.open(io.BytesIO(image_bytes))
        decoded = pyzbar.decode(image)
        if decoded:
            return decoded[0].data.decode("utf-8")
        return ""
    except Exception as e:
        logger.error(f"Error scanning barcode: {str(e)}")
        return ""


def decode_barcode(barcode_str: str) -> str:
    """Decodes string and returns it (acts as alias or validator)."""
    return barcode_str


# ==============================================================================
# GENERATION & DATABASE SYNC
# ==============================================================================

def generate_barcode(drug_code: str) -> bytes:
    """Generates QR Code PNG bytes representing the given drug/batch code."""
    if not HAS_LIBS:
        logger.info(f"[MOCK] Generating QR Code bytes for {drug_code}")
        return b"MOCK_QR_CODE_PNG_BYTES"
    try:
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        qr.add_data(drug_code)
        qr.make(fit=True)
        img = qr.make_image(fill_color="black", back_color="white")
        
        byte_arr = io.BytesIO()
        img.save(byte_arr, format="PNG")
        return byte_arr.getvalue()
    except Exception as e:
        logger.error(f"Error generating barcode QR: {str(e)}")
        return b""


def extract_medicine_details(barcode_str: str) -> Dict[str, str]:
    """Parses barcode metadata.

    Supports structured formats (e.g. 'Name|Batch|Expiry|Manuf')
    or defaults to standard fallback keys.
    """
    try:
        parts = barcode_str.split("|")
        if len(parts) >= 3:
            return {
                "medicine_name": parts[0],
                "batch_number": parts[1],
                "expiry": parts[2],
                "manufacturer": parts[3] if len(parts) > 3 else "AP Med Supplies",
                "medicine_code": f"DRG-{parts[0][:3].upper()}"
            }
    except Exception as e:
        logger.warning(f"Barcode parse failed, using defaults: {str(e)}")
        
    return {
        "medicine_name": "Paracetamol",
        "batch_number": "B_PCM_01",
        "expiry": "2027-12-31",
        "manufacturer": "AP Government Medical Supplies",
        "medicine_code": "DRG-PAR-001"
    }


def verify_batch(db: Session, batch_number: str, medicine_id: int) -> bool:
    """Checks the database to verify if the specified batch exists in inventory."""
    inv = db.query(Inventory).filter(
        and_(Inventory.batch_number == batch_number, Inventory.medicine_id == medicine_id)
    ).first()
    return inv is not None
