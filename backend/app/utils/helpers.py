from datetime import date, datetime
from typing import Optional

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import HTTPException

# Maps a purity value to the field name on a gold_rates document
PURITY_TO_RATE_FIELD = {
    "24k": "gold_24k",
    "22k": "gold_22k",
    "18k": "gold_18k",
    "925": "silver",  # 925 = sterling silver, priced per gram like silver
}


def oid(id_str: str) -> ObjectId:
    """Convert a string to a Mongo ObjectId, raising a clean 400 if invalid."""
    try:
        return ObjectId(id_str)
    except (InvalidId, TypeError):
        raise HTTPException(status_code=400, detail=f"Invalid id: {id_str}")


async def get_rate_per_gram(db, metal: str, purity: str, on_date: Optional[date] = None) -> float:
    """
    Look up the most recent recorded gold/silver rate on or before `on_date`
    (or the latest rate overall if no date given) and return the per-gram
    rate for the given purity.
    """
    query = {}
    if on_date:
        query["rate_date"] = {"$lte": datetime.combine(on_date, datetime.min.time())}

    doc = await db.gold_rates.find_one(query, sort=[("rate_date", -1)])
    if not doc:
        raise HTTPException(
            status_code=400,
            detail="No gold/silver rate has been recorded yet. Please add today's rate first.",
        )

    field = PURITY_TO_RATE_FIELD.get(purity, "gold_22k" if metal == "gold" else "silver")
    return doc[field]


def compute_total_interest_due(
    loan_amount: float, interest_rate_pct_per_month: float, tenure_months: int, interest_type: str
) -> float:
    """
    Simple scaffold interest math:
      - flat: interest_rate% of the principal, charged every month for the full tenure
      - reducing: interest_rate% applied to the declining balance, principal repaid
        in equal monthly instalments
    Good enough to power a dashboard/demo; refine later with real repayment schedules.
    """
    if tenure_months <= 0:
        return 0.0

    if interest_type == "flat":
        return round(loan_amount * (interest_rate_pct_per_month / 100) * tenure_months, 2)

    total_interest = 0.0
    balance = loan_amount
    monthly_principal = loan_amount / tenure_months
    for _ in range(tenure_months):
        total_interest += balance * (interest_rate_pct_per_month / 100)
        balance -= monthly_principal
    return round(total_interest, 2)
