from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings

# Fix postgresql driver compatibility if DATABASE_URL starts with old postgres:// prefix
database_url = settings.DATABASE_URL
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql://", 1)

engine_kwargs = {
    "pool_pre_ping": True,
    "future": True,
}

if database_url.startswith("sqlite"):
    engine_kwargs["connect_args"] = {"check_same_thread": False}

# Create the SQLAlchemy engine with pool_pre_ping and modern future features enabled
engine = create_engine(
    database_url,
    **engine_kwargs,
)

# Create a sessionmaker for generating database session transactions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    future=True,
)


class Base(DeclarativeBase):
    """SQLAlchemy 2.x Declarative Base class for ORM models."""

    pass


def get_db() -> Generator:
    """Dependency generator for database sessions.

    Yields a database session to the caller and automatically closes it
    after the request/process completes.
    """
    db = SessionLocal()
    try:
        yield db
    except Exception as e:
        # Optional: Log the exception if a logger is configured
        raise e
    finally:
        db.close()
