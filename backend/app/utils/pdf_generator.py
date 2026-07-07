import logging
import os
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List

logger = logging.getLogger(__name__)

try:
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import letter
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
    HAS_LIBS = True
except ImportError:
    HAS_LIBS = False
    logger.warning("reportlab not installed. Running in mock PDF writer mode.")


# ==============================================================================
# COMMON CORE PDF BUILDER
# ==============================================================================

def build_pdf_document(filename: str, title: str, subtitle: str, data_grid: List[List[str]]) -> str:
    """Core ReportLab template executing the layout grid to compile PDF files."""
    static_dir = Path("static/reports")
    static_dir.mkdir(parents=True, exist_ok=True)
    file_path = static_dir / filename

    if not HAS_LIBS:
        # Mock file fallback
        with open(file_path, "wb") as f:
            f.write(b"%PDF-1.4 Mock PDF Header\n")
            f.write(f"Title: {title}\n".encode())
            f.write(f"Subtitle: {subtitle}\n".encode())
            f.write(b"Generated: Department of Health, AP\n")
            for row in data_grid:
                f.write(f"{' | '.join(row)}\n".encode())
        return f"/static/reports/{filename}"

    try:
        doc = SimpleDocTemplate(str(file_path), pagesize=letter)
        styles = getSampleStyleSheet()
        
        # Define clean styling
        title_style = ParagraphStyle(
            'GovTitle',
            parent=styles['Heading1'],
            fontSize=16,
            textColor=colors.HexColor('#0F172A'),
            spaceAfter=6,
            alignment=1  # Centered
        )
        
        subtitle_style = ParagraphStyle(
            'GovSubtitle',
            parent=styles['Normal'],
            fontSize=10,
            textColor=colors.HexColor('#475569'),
            spaceAfter=15,
            alignment=1
        )

        body_style = ParagraphStyle(
            'GovBody',
            parent=styles['Normal'],
            fontSize=10,
            textColor=colors.HexColor('#1E293B'),
            spaceAfter=10
        )

        story = []

        # Government Header
        story.append(Paragraph("<b>GOVERNMENT OF ANDHRA PRADESH</b>", title_style))
        story.append(Paragraph("DEPARTMENT OF HEALTH, MEDICAL & FAMILY WELFARE", subtitle_style))
        story.append(Spacer(1, 10))

        # Certified Header Placeholder
        story.append(Paragraph(f"<b>Document Title:</b> {title}", body_style))
        story.append(Paragraph(f"<b>Certified Reference:</b> {subtitle}", body_style))
        story.append(Spacer(1, 15))

        # Grid Data Table
        # Wrap string cell elements in Paragraphs to prevent overflow
        flowable_grid = []
        for row in data_grid:
            flowable_row = []
            for cell in row:
                flowable_row.append(Paragraph(str(cell), styles['Normal']))
            flowable_grid.append(flowable_row)

        table = Table(flowable_grid, colWidths=[120] * len(data_grid[0]) if data_grid else None)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1E293B')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ]))
        story.append(table)
        story.append(Spacer(1, 40))

        # Signature Placeholder
        story.append(Paragraph("Authorized Certifying Signature: _______________________", body_style))
        story.append(Spacer(1, 10))
        story.append(Paragraph("Footer: This document is digitally certified by the UPAJ-AUSHADH management system.", styles['Italic']))

        doc.build(story)
        return f"/static/reports/{filename}"
    except Exception as e:
        logger.error(f"Error building PDF document {filename}: {str(e)}")
        return f"/static/reports/{filename}"


# ==============================================================================
# SPECIALIZED PDF CONVERTERS
# ==============================================================================

def generate_stock_request_pdf(request_id: int, data: Dict[str, Any]) -> str:
    """Generates certified Stock replenishment voucher."""
    grid = [
        ["Field", "Details"],
        ["Request ID", f"REQ-{request_id:05d}"],
        ["Medicine Requested", data.get("medicine_name", "Paracetamol")],
        ["Volume", str(data.get("requested_quantity", 100))],
        ["Reason", data.get("reason", "Replenishment")]
    ]
    return build_pdf_document(
        filename=f"stock_request_{request_id}.pdf",
        title="Stock Replenishment Request Voucher",
        subtitle=f"REQ-{datetime.now().year}-{request_id:05d}",
        data_grid=grid
    )


def generate_transfer_letter(transfer_id: int, data: Dict[str, Any]) -> str:
    """Generates official DMO Transfer Approval letter."""
    grid = [
        ["Voucher Field", "Parameters Description"],
        ["Transfer ID", f"TRF-{transfer_id:05d}"],
        ["From Facility", data.get("source_facility", "CHC Tenali")],
        ["To Facility", data.get("destination_facility", "PHC Pedanandipadu")],
        ["Medicine", data.get("medicine_name", "Amoxicillin")],
        ["Quantity", str(data.get("quantity", 500))],
        ["Gate Pass Details", data.get("gate_pass_information", "GP-TEMP-01")]
    ]
    return build_pdf_document(
        filename=f"transfer_approval_letter_{transfer_id}.pdf",
        title="Official Redistribution Transfer Letter",
        subtitle=f"TRF-{datetime.now().year}-{transfer_id:05d}",
        data_grid=grid
    )


def generate_gate_pass(transfer_id: int, data: Dict[str, Any]) -> str:
    """Generates Gate Pass authorizing supply driver dispatch out of facility."""
    grid = [
        ["Gate Pass Field", "Log Summary Details"],
        ["Transfer Code", f"TRF-{transfer_id:05d}"],
        ["Dispatched From", data.get("source_facility", "CHC Tenali")],
        ["Target Destination", data.get("destination_facility", "PHC Pedanandipadu")],
        ["Authorization Code", data.get("gate_pass_information", "GP-OUT-001")],
        ["Cold Chain Required", "Yes" if data.get("cold_chain_requirement") else "No"]
    ]
    return build_pdf_document(
        filename=f"gate_pass_{transfer_id}.pdf",
        title="Certified Outward Gate Pass Voucher",
        subtitle=f"GP-{datetime.now().year}-{transfer_id:05d}",
        data_grid=grid
    )


def generate_inventory_report(facility_id: int, data: Dict[str, Any]) -> str:
    """Generates medicine inventory audit logs."""
    grid = [["Medicine Name", "Batch Number", "Stock Available", "Status"]]
    for item in data.get("items", []):
        grid.append([
            item.get("medicine_name", "-"),
            item.get("batch", "-"),
            str(item.get("stock", 0)),
            item.get("status", "OK")
        ])
    return build_pdf_document(
        filename=f"inventory_report_{facility_id}.pdf",
        title="Inventory Audit Log Summary Report",
        subtitle=f"FAC-INV-AUD-{facility_id}",
        data_grid=grid
    )


def generate_attendance_report(facility_id: int, data: Dict[str, Any]) -> str:
    """Generates facility check-in compliance logs."""
    grid = [["Worker Name", "Role", "Log Status", "Check-in"]]
    for log in data.get("logs", []):
        grid.append([
            log.get("worker_name", "-"),
            log.get("role", "-"),
            log.get("status", "-"),
            log.get("check_in_time", "-")
        ])
    return build_pdf_document(
        filename=f"attendance_report_{facility_id}.pdf",
        title="Attendance Check-in Compliance Audit Report",
        subtitle=f"FAC-ATT-AUD-{facility_id}",
        data_grid=grid
    )


def generate_facility_report(facility_id: int, data: Dict[str, Any]) -> str:
    """Generates high level overview audit logs of CHC/PHC centers."""
    att = data.get("attendance", {})
    inv = data.get("inventory", {})
    grid = [
        ["Section Summary Area", "Metrics Status Output"],
        ["Attendance Compliance", f"{att.get('percentage', 100.0)}% present rate"],
        ["Inventory Health State", inv.get("status", "GREEN")],
        ["Low Stock Medicines Count", str(inv.get("low_stock_count", 0))],
        ["Expired Items Detected", str(inv.get("expired_count", 0))]
    ]
    return build_pdf_document(
        filename=f"facility_audit_report_{facility_id}.pdf",
        title="Facility Health Overview Audit Report",
        subtitle=f"FAC-AUDIT-{facility_id}",
        data_grid=grid
    )
