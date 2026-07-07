#!/usr/bin/env python
"""UPAJ-AUSHADH CSV Importer script.

Imports mock CSV dataset values into PostgreSQL table targets using pandas.
"""

import logging
import os
import sys
from pathlib import Path
from typing import Dict, Any

import pandas as pd
from sqlalchemy import create_engine, text

# Setup Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger("csv_importer")

# Project Directory Resolution
PROJECT_ROOT = Path(__file__).resolve().parent.parent
CSV_DIR = PROJECT_ROOT / "database" / "csv"

# Resolve PostgreSQL Database URL from Environment
DB_USER = os.environ.get("DB_USER", "postgres")
DB_PASSWORD = os.environ.get("DB_PASSWORD", "postgres")
DB_HOST = os.environ.get("DB_HOST", "localhost")
DB_PORT = os.environ.get("DB_PORT", "5432")
DB_NAME = os.environ.get("DB_NAME", "upaj_aushadh")

DATABASE_URL = f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"


def get_db_engine():
    """Initializes and returns a SQLAlchemy connection engine."""
    try:
        engine = create_engine(DATABASE_URL, future=True)
        # Test connection
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return engine
    except Exception as e:
        logger.error(f"Failed to connect to Database URL: {DATABASE_URL}. Error: {str(e)}")
        sys.exit(1)


def read_csv_safely(file_path: Path) -> pd.DataFrame:
    """Reads a CSV file into a pandas DataFrame with validation checks."""
    if not file_path.exists():
        logger.warning(f"CSV file not found: {file_path}. Skipping.")
        return pd.DataFrame()
    
    try:
        df = pd.read_csv(file_path)
        if df.empty:
            logger.warning(f"CSV file is empty: {file_path}. Skipping.")
            return pd.DataFrame()
        return df
    except Exception as e:
        logger.error(f"Error reading CSV {file_path}: {str(e)}")
        return pd.DataFrame()


def load_facilities(engine, summary: Dict[str, int]):
    """Loads facilities.csv into the 'facilities' table."""
    file_path = CSV_DIR / "facilities.csv"
    logger.info("Loading facilities.csv...")
    df = read_csv_safely(file_path)
    if df.empty:
        return

    # Clean datasets
    df.drop_duplicates(subset=["facility_code"], keep="first", inplace=True)
    df.fillna({
        "address": "Not Available",
        "contact_number": "Not Available",
        "email": "info@facility.in",
        "total_beds": 0,
        "status": "GREEN"
    }, inplace=True)

    # Insert
    try:
        df.to_sql("facilities", con=engine, if_exists="append", index=False)
        count = len(df)
        logger.info(f"{count} facilities imported.")
        summary["facilities"] = count
    except Exception as e:
        logger.error(f"Database insertion failed for facilities: {str(e)}")


def load_inventory(engine, summary: Dict[str, int]):
    """Loads medicine_inventory.csv into the 'inventory' table."""
    file_path = CSV_DIR / "medicine_inventory.csv"
    logger.info("Loading medicine_inventory.csv...")
    df = read_csv_safely(file_path)
    if df.empty:
        return

    # Fill defaults
    df.fillna({
        "current_stock": 0,
        "reserved_stock": 0,
        "available_stock": 0
    }, inplace=True)

    try:
        df.to_sql("inventory", con=engine, if_exists="append", index=False)
        count = len(df)
        logger.info(f"{count} medicine records imported.")
        summary["inventory"] = count
    except Exception as e:
        logger.error(f"Database insertion failed for inventory: {str(e)}")


def load_patient_footfall(engine, summary: Dict[str, int]):
    """Loads patient_footfall.csv into the 'patient_footfall' table."""
    file_path = CSV_DIR / "patient_footfall.csv"
    logger.info("Loading patient_footfall.csv...")
    df = read_csv_safely(file_path)
    if df.empty:
        return

    df.fillna(0, inplace=True)

    try:
        df.to_sql("patient_footfall", con=engine, if_exists="append", index=False)
        count = len(df)
        logger.info(f"{count} patient records imported.")
        summary["patient_footfall"] = count
    except Exception as e:
        logger.error(f"Database insertion failed for patient_footfall: {str(e)}")


def load_lab_tests(engine, summary: Dict[str, int]):
    """Loads lab_tests.csv into the 'lab_tests' table."""
    file_path = CSV_DIR / "lab_tests.csv"
    logger.info("Loading lab_tests.csv...")
    df = read_csv_safely(file_path)
    if df.empty:
        return

    df.fillna({
        "kits_available": 0,
        "machine_status": "Working",
        "availability": "Available"
    }, inplace=True)

    try:
        df.to_sql("lab_tests", con=engine, if_exists="append", index=False)
        count = len(df)
        logger.info(f"{count} lab records imported.")
        summary["lab_tests"] = count
    except Exception as e:
        logger.error(f"Database insertion failed for lab_tests: {str(e)}")


def load_doctors(engine, summary: Dict[str, int]):
    """Loads doctors.csv into the 'users' table (since doctors are stored as Users)."""
    file_path = CSV_DIR / "doctors.csv"
    logger.info("Loading doctors.csv...")
    df = read_csv_safely(file_path)
    if df.empty:
        return

    df.drop_duplicates(subset=["email"], keep="first", inplace=True)
    df.fillna({
        "phone": "Not Available",
        "password_hash": "mock_password_hash",
        "role": "DOCTOR",
        "preferred_language": "English",
        "is_active": True
      }, inplace=True)

    try:
        # Match table schema column names
        df.to_sql("users", con=engine, if_exists="append", index=False)
        count = len(df)
        logger.info(f"{count} doctors imported into users table.")
        summary["doctors"] = count
    except Exception as e:
        logger.error(f"Database insertion failed for doctors (users): {str(e)}")


def load_disease_cases(engine, summary: Dict[str, int]):
    """Loads disease_cases.csv into the 'disease_cases' table."""
    file_path = CSV_DIR / "disease_cases.csv"
    logger.info("Loading disease_cases.csv...")
    df = read_csv_safely(file_path)
    if df.empty:
        return

    df.fillna({"cases_count": 0}, inplace=True)

    try:
        df.to_sql("disease_cases", con=engine, if_exists="append", index=False)
        count = len(df)
        logger.info(f"{count} disease records imported.")
        summary["disease_cases"] = count
    except Exception as e:
        logger.error(f"Database insertion failed for disease_cases: {str(e)}")


def main():
    """Main execution sequence connecting to Postgres and performing sequential imports."""
    logger.info("Initializing database connections...")
    engine = get_db_engine()
    
    summary = {
        "facilities": 0,
        "inventory": 0,
        "patient_footfall": 0,
        "lab_tests": 0,
        "doctors": 0,
        "disease_cases": 0
    }

    logger.info("Starting batch import operations...")
    load_facilities(engine, summary)
    load_inventory(engine, summary)
    load_patient_footfall(engine, summary)
    load_lab_tests(engine, summary)
    load_doctors(engine, summary)
    load_disease_cases(engine, summary)

    # Print consolidated summary check
    logger.info("=" * 50)
    logger.info("IMPORT BATCH COMPLETE SUMMARY")
    logger.info("=" * 50)
    logger.info(f"Total facilities imported:      {summary['facilities']}")
    logger.info(f"Total medicines imported:       {summary['inventory']}")
    logger.info(f"Total doctors imported:         {summary['doctors']}")
    logger.info(f"Total patient records imported: {summary['patient_footfall']}")
    logger.info(f"Total lab records imported:     {summary['lab_tests']}")
    logger.info(f"Total disease records imported: {summary['disease_cases']}")
    logger.info("=" * 50)
    logger.info("Import completed successfully.")


if __name__ == "__main__":
    main()
