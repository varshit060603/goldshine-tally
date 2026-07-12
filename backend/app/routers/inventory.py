from datetime import date, datetime
from typing import Optional

from fastapi import APIRouter, Depends

from app.database import get_database
from app.dependencies import get_current_user

router = APIRouter(prefix="/inventory", tags=["Inventory"])


@router.get("")
async def get_inventory(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: dict = Depends(get_current_user),
):
    """
    All gold/silver currently held as collateral (active + overdue loans),
    with an optional date filter on when the loan was taken.
    """
    db = get_database()
    query = {"status": {"$in": ["active", "overdue"]}}
    if start_date or end_date:
        query["start_date"] = {}
        if start_date:
            query["start_date"]["$gte"] = datetime.combine(start_date, datetime.min.time())
        if end_date:
            query["start_date"]["$lte"] = datetime.combine(end_date, datetime.min.time())

    loans = await db.loans.find(query).sort("start_date", -1).to_list(length=None)

    gold_grams = sum(l["weight_grams"] for l in loans if l["metal"] == "gold")
    silver_grams = sum(l["weight_grams"] for l in loans if l["metal"] == "silver")
    total_collateral_value = sum(l["collateral_value"] for l in loans)

    items = [
        {
            "loan_id": str(l["_id"]),
            "customer_id": str(l["customer_id"]),
            "metal": l["metal"],
            "purity": l["purity"],
            "weight_grams": l["weight_grams"],
            "collateral_value": l["collateral_value"],
            "status": l["status"],
            "start_date": l["start_date"],
            "due_date": l["due_date"],
        }
        for l in loans
    ]

    return {
        "summary": {
            "gold_grams": gold_grams,
            "silver_grams": silver_grams,
            "total_collateral_value": total_collateral_value,
            "items_count": len(items),
        },
        "items": items,
    }
