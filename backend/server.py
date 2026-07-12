"""Entry point for supervisor / uvicorn.

Supervisor runs `uvicorn server:app` from `/app/backend`, so we simply
re-export the FastAPI app from the modular `app.main` module.
"""
from app.main import app  # noqa: F401
