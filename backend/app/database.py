from motor.motor_asyncio import AsyncIOMotorClient

from app.config import settings

client: AsyncIOMotorClient = AsyncIOMotorClient(settings.mongodb_uri)
db = client[settings.database_name]


def get_database():
    """Dependency-friendly accessor for the database handle."""
    return db


async def ping_database():
    await client.admin.command("ping")


async def ensure_indexes():
    """Create indexes used across the app. Safe to call on every startup."""
    await db.users.create_index("email", unique=True)
    await db.customers.create_index("phone")
    await db.customers.create_index("aadhar_number")
    await db.gold_rates.create_index("rate_date", unique=True)
    await db.loans.create_index("customer_id")
    await db.loans.create_index("status")
    await db.loan_payments.create_index("loan_id")
    await db.purchases.create_index("customer_id")
    await db.purchases.create_index("status")
    await db.purchase_payments.create_index("purchase_id")
