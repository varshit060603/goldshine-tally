import os

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # MongoDB connection string. The container's protected env var is
    # ``MONGO_URL`` (see /app/backend/.env), so we alias to that name.
    mongodb_uri: str = "mongodb://localhost:27017"
    database_name: str = "dhanmitra"

    jwt_secret: str = "change-this-secret-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 days

    # Comma separated list of allowed origins, or "*" for all.
    cors_origins: str = "*"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        # Accept both legacy names (mongodb_uri) and the platform's
        # protected env vars (MONGO_URL / DB_NAME / CORS_ORIGINS).
        populate_by_name=True,
        extra="ignore",
    )


def _load() -> Settings:
    return Settings(
        mongodb_uri=os.environ.get("MONGO_URL")
        or os.environ.get("MONGODB_URI")
        or "mongodb://localhost:27017",
        database_name=os.environ.get("DB_NAME")
        or os.environ.get("DATABASE_NAME")
        or "dhanmitra",
        jwt_secret=os.environ.get("JWT_SECRET", "change-this-secret-in-production"),
        cors_origins=os.environ.get("CORS_ORIGINS", "*"),
    )


settings = _load()
