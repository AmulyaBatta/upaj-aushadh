"""
Central multilingual language management for the UPAJ-AUSHADH system.
Provides dynamic language setting, translation loading, nested keys, caching,
and string interpolation with fail-safe fallbacks.
"""

import os
import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional
from app.core.config import settings
from app.core.constants import SupportedLanguage

logger = logging.getLogger(__name__)


class LanguageManager:
    """
    Manages loading and caching of localized translation files.
    Supports nested lookup keys, interpolation, and automatic fallback to English.
    """
    _translations: Dict[str, Dict[str, Any]] = {}
    _current_lang: str = settings.DEFAULT_LANGUAGE

    # Directory where translation JSON files are stored
    _locales_dir: Path = Path(__file__).resolve().parents[1] / "locales"

    # Mapping from various language inputs/enums to standard file codes
    _lang_map = {
        "en": "en",
        "english": "en",
        "hi": "hi",
        "hindi": "hi",
        "te": "te",
        "telugu": "te"
    }

    @classmethod
    def get_locales_dir(cls) -> Path:
        """Returns the current locales directory path."""
        return cls._locales_dir

    @classmethod
    def set_locales_dir(cls, path: Path) -> None:
        """Allows overriding the locales directory path (useful for testing)."""
        cls._locales_dir = path

    @classmethod
    def get_available_languages(cls) -> List[str]:
        """Returns all supported language names from the constants enum."""
        return [lang.value for lang in SupportedLanguage]

    @classmethod
    def validate_language(cls, language_code: str) -> bool:
        """Checks if a language input string is supported by the system."""
        clean_code = language_code.strip().lower()
        return clean_code in cls._lang_map

    @classmethod
    def set_language(cls, language_code: str) -> None:
        """
        Sets the active language code.
        Falls back to default if the language code is invalid.
        """
        clean_code = language_code.strip().lower()
        if cls.validate_language(clean_code):
            cls._current_lang = cls._lang_map[clean_code]
            cls.load_language(cls._current_lang)
        else:
            logger.warning(
                f"Unsupported language code requested: '{language_code}'. "
                f"Falling back to default."
            )
            cls.fallback_to_default()

    @classmethod
    def fallback_to_default(cls) -> None:
        """Resets the current language to the default code configured in Settings."""
        cls._current_lang = cls._lang_map.get(settings.DEFAULT_LANGUAGE.lower(), "en")
        cls.load_language(cls._current_lang)

    @classmethod
    def load_language(cls, language_code: str) -> Dict[str, Any]:
        """
        Loads the translation file from the locales directory into the in-memory cache.
        Creates an empty placeholder file if the file is missing.
        """
        clean_code = cls._lang_map.get(language_code.lower(), language_code.lower())

        if clean_code in cls._translations:
            return cls._translations[clean_code]

        # Ensure locales directory exists
        cls._locales_dir.mkdir(parents=True, exist_ok=True)
        file_path = cls._locales_dir / f"{clean_code}.json"

        if not file_path.exists():
            logger.error(f"Translation file not found: {file_path}. Creating an empty placeholder.")
            try:
                with open(file_path, "w", encoding="utf-8") as f:
                    json.dump({}, f)
            except Exception as e:
                logger.error(f"Failed to create placeholder file: {e}")
            cls._translations[clean_code] = {}
            return {}

        try:
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                if not isinstance(data, dict):
                    logger.error(f"Invalid JSON content structure in {file_path}")
                    data = {}
                cls._translations[clean_code] = data
                return data
        except Exception as e:
            logger.error(f"Failed to parse translation file {file_path}: {e}")
            cls._translations[clean_code] = {}
            return {}

    @classmethod
    def _get_nested_value(cls, data: Dict[str, Any], key: str) -> Optional[Any]:
        """Resolves dot-nested keys (e.g. 'dashboard.title') recursively."""
        parts = key.split(".")
        current: Any = data
        for part in parts:
            if isinstance(current, dict) and part in current:
                current = current[part]
            else:
                return None
        return current

    @classmethod
    def translate(cls, key: str, **kwargs) -> str:
        """
        Retrieves the translation for the specified key.
        If unavailable, falls back to English ('en') translation before returning the key itself.
        Performs string formatting with kwargs if provided.
        """
        # Ensure active language dictionary is loaded
        cls.load_language(cls._current_lang)

        # 1. Search in current language cache
        lang_data = cls._translations.get(cls._current_lang, {})
        value = cls._get_nested_value(lang_data, key)

        # 2. Fall back to English if missing and active language is not English
        if value is None and cls._current_lang != "en":
            cls.load_language("en")
            en_data = cls._translations.get("en", {})
            value = cls._get_nested_value(en_data, key)

        # 3. Last fallback: return the key itself
        if value is None:
            logger.warning(f"Translation key not found: '{key}' (current language: '{cls._current_lang}')")
            return key

        if not isinstance(value, str):
            return str(value)

        # Interpolate variables
        if kwargs:
            try:
                return value.format(**kwargs)
            except KeyError as e:
                logger.error(f"Missing interpolation argument in translation for key '{key}': {e}")
                return value
            except Exception as e:
                logger.error(f"Interpolation error for key '{key}': {e}")
                return value

        return value
