import random
import uuid
from datetime import date, datetime
from typing import Any, Dict, List, Optional, Tuple


def generate_uuid() -> str:
    """Generates a random unique string identifier."""
    return str(uuid.uuid4())


def current_timestamp() -> datetime:
    """Returns the current date and time."""
    return datetime.utcnow()


def today() -> date:
    """Returns the current date representation."""
    return date.today()


def success_response(data: Any, message: str = "Request processed successfully") -> Dict[str, Any]:
    """Wraps positive outputs into a standardized dictionary response."""
    return {
        "success": True,
        "message": message,
        "data": data
    }


def error_response(error_message: str, details: Optional[Any] = None) -> Dict[str, Any]:
    """Wraps negative errors into a standardized dictionary response."""
    return {
        "success": False,
        "error": error_message,
        "details": details
    }


def paginate(items: List[Any], page: int = 1, page_size: int = 10) -> Tuple[List[Any], Dict[str, Any]]:
    """Generic pagination helper. Returns sliced list and page details metadata."""
    page = max(1, page)
    page_size = max(1, page_size)
    
    total_items = len(items)
    total_pages = max(1, (total_items + page_size - 1) // page_size)
    
    start_idx = (page - 1) * page_size
    end_idx = min(start_idx + page_size, total_items)
    
    sliced = items[start_idx:end_idx]
    
    meta = {
        "total_items": total_items,
        "total_pages": total_pages,
        "current_page": page,
        "page_size": page_size,
        "has_next": page < total_pages,
        "has_prev": page > 1
    }
    return sliced, meta


def safe_division(numerator: float, denominator: float, fallback: float = 0.0) -> float:
    """Performs division, returning fallback if denominator is zero."""
    if denominator == 0.0:
        return fallback
    return float(numerator / denominator)


def calculate_percentage(part: float, total: float) -> float:
    """Calculates percentage and rounds to 1 decimal place. Caps at 100%."""
    val = safe_division(part, total) * 100.0
    return round(min(100.0, max(0.0, val)), 1)


def calculate_stock_status(available: float, reorder_level: float) -> str:
    """Determines medicine stock levels state: RED, YELLOW, or GREEN."""
    if reorder_level <= 0:
        return "GREEN"
    pct = safe_division(available, reorder_level)
    
    if pct <= 0.2:  # 0-20% of reorder level
        return "RED"
    elif pct <= 0.5:  # 20-50% of reorder level
        return "YELLOW"
    return "GREEN"


def calculate_bed_percentage(occupied: int, total: int) -> float:
    """Calculates bed occupancy percentage."""
    return calculate_percentage(occupied, total)


def calculate_attendance_percentage(present: int, total: int) -> float:
    """Calculates worker check-in compliance percentage."""
    return calculate_percentage(present, total)


def format_datetime(dt: datetime, fmt: str = "%Y-%m-%d %H:%M:%S") -> str:
    """Formats datetime objects to string format representations."""
    return dt.strftime(fmt)


def capitalize_words(text: str) -> str:
    """Capitalizes the first character of each word in the string."""
    return text.title()


def remove_duplicates(items: List[Any]) -> List[Any]:
    """Removes duplicate items from list preserving order."""
    seen = set()
    return [x for x in items if not (x in seen or seen.add(x))]


def days_remaining(expiry_date: date) -> int:
    """Calculates number of days left until expiry date."""
    diff = expiry_date - date.today()
    return max(0, diff.days)


def generate_reference_number(prefix: str, sequence_number: int) -> str:
    """Generates standardized serial codes.

    Format: PREFIX-YYYY-NNNNN (e.g. REQ-2026-00045, TRF-2026-00021).
    """
    year = datetime.now().year
    return f"{prefix.upper()}-{year}-{sequence_number:05d}"


def random_color_status() -> str:
    """Generates random mock status representation (GREEN, YELLOW, RED)."""
    return random.choice(["GREEN", "YELLOW", "RED"])
