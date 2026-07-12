from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import ensure_indexes, ping_database
from app.routers import (
    auth,
    customers,
    dashboard,
    gold_rates,
    inventory,
    loans,
    operations,
    purchases,
    transactions,
)

app = FastAPI(
    title="DhanMitra Pawnshop API",
    description=(
        "Backend for the DhanMitra pawnshop management app — customers, gold/silver rates, "
        "loans against collateral, purchases, payments, inventory, and dashboard analytics."
    ),
    version="1.0.0",
)

origins = ["*"] if settings.cors_origins.strip() == "*" else [
    o.strip() for o in settings.cors_origins.split(",")
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# All application routes are mounted under `/api` so they match the
# Kubernetes ingress rule (any request to `/api/*` is routed to this backend).
API_PREFIX = "/api"

app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(customers.router, prefix=API_PREFIX)
app.include_router(gold_rates.router, prefix=API_PREFIX)
app.include_router(loans.router, prefix=API_PREFIX)
app.include_router(purchases.router, prefix=API_PREFIX)
app.include_router(transactions.router, prefix=API_PREFIX)
app.include_router(dashboard.router, prefix=API_PREFIX)
app.include_router(inventory.router, prefix=API_PREFIX)
app.include_router(operations.router, prefix=API_PREFIX)


@app.on_event("startup")
async def on_startup():
    await ensure_indexes()


@app.get("/api/")
async def root():
    return {"message": "DhanMitra Pawnshop API is running", "docs": "/docs"}


@app.get("/api/health")
async def health():
    try:
        await ping_database()
        db_status = "connected"
    except Exception as exc:  # noqa: BLE001
        db_status = f"error: {exc}"
    return {"status": "ok", "database": db_status}
