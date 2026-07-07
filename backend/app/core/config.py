import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Union

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Base and project directory paths
BASE_DIR = Path(__file__).resolve().parent.parent.parent
PROJECT_ROOT = BASE_DIR.parent


class Settings(BaseSettings):
    """Central configuration settings for the UPAJ-AUSHADH backend.

    Reads variables from environment or a .env file located at the project root.
    """

    # Application
    APP_NAME: str = "UPAJ-AUSHADH"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/upaj_aushadh"

    # Security
    SECRET_KEY: str = "supersecretdevelopmentkeythatisverylong1234567890!"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours default for hackathon

    # Directories
    BASE_DIR: Path = BASE_DIR
    CSV_FOLDER: Path = PROJECT_ROOT / "database" / "csv"

    # Environment
    ENVIRONMENT: str = "development"

    # CORS
    ALLOWED_ORIGINS: Union[str, list[str]] = ["*"]

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Any) -> list[str]:
        """Parses ALLOWED_ORIGINS string or JSON list into a list of strings."""
        if isinstance(v, str):
            if v.startswith("["):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [origin.strip() for origin in v.split(",") if origin.strip()]
        if isinstance(v, list):
            return v
        return ["*"]

    model_config = SettingsConfigDict(
        env_file=str(PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    def __init__(self, **values: Any):
        super().__init__(**values)
        # Automatically create the CSV folder if it does not exist.
        self.CSV_FOLDER.mkdir(parents=True, exist_ok=True)


@lru_cache
def get_settings() -> Settings:
    """Returns a cached Settings instance."""
    return Settings()


# Export the settings instance
settings = get_settings()
