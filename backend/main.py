import logging
from contextlib import asynccontextmanager
from typing import Any, Dict

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.api.ambulance import router as ambulance_router
from app.api.attendance import router as attendance_router
from app.api.auth import router as auth_router
from app.api.dashboard import router as dashboard_router
from app.api.inventory import router as inventory_router
from app.api.reports import router as reports_router
from app.core.config import settings
from app.database.connection import Base, SessionLocal, engine

# Setup Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("main")


# ==============================================================================
# LIFESPAN EVENTS
# ==============================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager handling application startup and shutdown events."""
    # Startup
    logger.info("Initializing UPAJ-AUSHADH Backend Prototype...")
    try:
        # Import models inside startup to avoid circular dependency, and create tables
        from app.models import models
        Base.metadata.create_all(bind=engine)
        logger.info("Database schemas verified and initialized successfully.")
    except Exception as e:
        logger.error(f"Failed to initialize database tables on startup: {str(e)}")
        
    yield
    
    # Shutdown
    logger.info("Shutting down UPAJ-AUSHADH Backend Prototype...")


# ==============================================================================
# FASTAPI APP DEFINITION
# ==============================================================================

app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered multilingual healthcare management system for Indian PHCs/CHCs",
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
    lifespan=lifespan
)


# ==============================================================================
# MIDDLEWARE & CORS CONFIGURATION
# ==============================================================================

# Parse ALLOWED_ORIGINS dynamically from settings (handles list or comma-separated string)
origins = []
if hasattr(settings, "ALLOWED_ORIGINS") and settings.ALLOWED_ORIGINS:
    if isinstance(settings.ALLOWED_ORIGINS, list):
        origins = settings.ALLOWED_ORIGINS
    elif isinstance(settings.ALLOWED_ORIGINS, str):
        origins = [x.strip() for x in settings.ALLOWED_ORIGINS.split(",") if x.strip()]
else:
    origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==============================================================================
# EXCEPTION HANDLERS
# ==============================================================================

@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catches global errors and wraps them in standard JSON structure."""
    logger.error(f"Unhandled Exception occurred: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "error": "Internal Server Error",
            "details": str(exc) if settings.DEBUG else "A generic server error occurred."
        }
    )


# ==============================================================================
# REGISTER API ROUTERS
# ==============================================================================

app.include_router(auth_router)
app.include_router(attendance_router)
app.include_router(inventory_router)
app.include_router(dashboard_router)
app.include_router(ambulance_router)
app.include_router(reports_router)


# ==============================================================================
# ROOT & HEALTH CHECK ENDPOINTS
# ==============================================================================

@app.get("/", tags=["General"])
def read_root() -> Dict[str, str]:
    """Returns application name, version and online state."""
    return {
        "application": "UPAJ-AUSHADH",
        "version": settings.APP_VERSION,
        "status": "Running"
    }


@app.get("/health", tags=["General"])
def health_check() -> Dict[str, str]:
    """Checks PostgreSQL status and reports overall system health."""
    db_status = "Connected"
    try:
        # Create transactional check
        db = SessionLocal()
        db.execute(text("SELECT 1"))
        db.close()
    except Exception as e:
        logger.error(f"Health check failed to communicate with Database: {str(e)}")
        db_status = "Disconnected"

    return {
        "database": db_status,
        "api": "Healthy"
    }
