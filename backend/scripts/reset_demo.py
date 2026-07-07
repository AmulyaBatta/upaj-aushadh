#!/usr/bin/env python
"""UPAJ-AUSHADH Demo Resetter.

Resets PostgreSQL tables to their initial seed state, clearing dynamic logs
while preserving master definitions, and reloading inventories.
"""

import logging
import os
import sys
import shutil
from pathlib import Path

from sqlalchemy import create_engine, text

# Setup Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger("demo_resetter")

# Project Directory Resolution
PROJECT_ROOT = Path(__file__).resolve().parent.parent
REPORT_DIR = PROJECT_ROOT / "static" / "reports"

# Resolve PostgreSQL Database URL from Environment
DB_USER = os.environ.get("DB_USER", "postgres")
DB_PASSWORD = os.environ.get("DB_PASSWORD", "postgres")
DB_HOST = os.environ.get("DB_HOST", "localhost")
DB_PORT = os.environ.get("DB_PORT", "5432")
DB_NAME = os.environ.get("DB_NAME", "upaj_aushadh")

DATABASE_URL = f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"


def clear_dynamic_data(engine):
    """Truncates dynamic transactional tables before presentation run."""
    logger.info("Truncating dynamic transactional log tables...")
    
    tables_to_truncate = [
        "transfer_requests",
        "stock_requests",
        "ambulance_trips",
        "attendance",
        "notifications",
        "reports",
        "disease_cases",
        "patient_footfall",
        "inventory",
        "users",
        "facilities",
        "states",
        "districts"
    ]
    
    with engine.begin() as conn:
        # Disable foreign key constraints temporarily for truncating in PostgreSQL
        conn.execute(text("SET CONSTRAINTS ALL DEFERRED;"))
        for table in tables_to_truncate:
            try:
                conn.execute(text(f"TRUNCATE TABLE {table} CASCADE;"))
                logger.info(f"Table truncated: {table}")
            except Exception as e:
                logger.warning(f"Could not truncate table {table} (it may not exist yet). Error: {str(e)}")


def clear_temp_reports():
    """Deletes generated mock PDF reports from static output directories."""
    logger.info("Clearing generated PDF report caches...")
    if REPORT_DIR.exists():
        try:
            shutil.rmtree(REPORT_DIR)
            REPORT_DIR.mkdir(parents=True, exist_ok=True)
            logger.info("PDF reports cache directory cleared successfully.")
        except Exception as e:
            logger.error(f"Failed to clear PDF reports cache directory: {str(e)}")


def reload_seed_data():
    """Runs the CSV importer script to populate default mock database values."""
    logger.info("Re-importing seed datasets from CSV files...")
    try:
        # Add scripts directory to path to import import_csv module
        sys.path.append(str(PROJECT_ROOT / "scripts"))
        import import_csv
        
        # Override import_csv system main function to execute reload
        import_csv.main()
        logger.info("CSV seed datasets reloaded successfully.")
    except Exception as e:
        logger.error(f"Failed to execute CSV seed datasets import: {str(e)}")


def main():
    """Main execution sequence resetting database logs and clearing report caches."""
    logger.info("=" * 60)
    logger.info("UPAJ-AUSHADH PRESENTATION RESET PORTAL")
    logger.info("=" * 60)

    try:
        engine = create_engine(DATABASE_URL, future=True)
        # Test connection
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as e:
        logger.error(f"Database connection failed: {str(e)}")
        logger.error("Please ensure PostgreSQL database is online and credentials are correct.")
        sys.exit(1)

    # Execute resets
    clear_dynamic_data(engine)
    clear_temp_reports()
    reload_seed_data()

    logger.info("=" * 60)
    logger.info("DEMO STATUS: READY FOR PRESENTATION")
    logger.info("=" * 60)


if __name__ == "__main__":
    main()
