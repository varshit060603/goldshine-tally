from datetime import datetime, timedelta

from fastapi import APIRouter, Depends

from app.database import get_database
from app.dependencies import get_current_user

router = APIRouter(prefix="/operations", tags=["Operations"])


@router.get("")
async def get_operations(current_user: dict = Depends(get_current_user)):
    db = get_database()
    now = datetime.utcnow()

    overdue_loans = await db.loans.find({"status": "overdue"}).to_list(length=None)
    for l in overdue_loans:
        l["_id"] = str(l["_id"])
        l["customer_id"] = str(l["customer_id"])

    due_soon_cutoff = now + timedelta(days=7)
    due_soon_loans = await db.loans.find(
        {"status": "active", "due_date": {"$lte": due_soon_cutoff, "$gte": now}}
    ).to_list(length=None)
    for l in due_soon_loans:
        l["_id"] = str(l["_id"])
        l["customer_id"] = str(l["customer_id"])

    unpaid_purchases = await db.purchases.find({"status": {"$in": ["due", "partial"]}}).to_list(length=None)
    for p in unpaid_purchases:
        p["_id"] = str(p["_id"])
        p["customer_id"] = str(p["customer_id"])

    today_start = datetime(now.year, now.month, now.day)
    todays_loans = await db.loans.count_documents({"created_at": {"$gte": today_start}})
    todays_purchases = await db.purchases.count_documents({"created_at": {"$gte": today_start}})
    todays_loan_payments = await db.loan_payments.count_documents({"created_at": {"$gte": today_start}})
    todays_purchase_payments = await db.purchase_payments.count_documents({"created_at": {"$gte": today_start}})

    return {
        "overdue_loans": overdue_loans,
        "due_soon_loans": due_soon_loans,
        "unpaid_purchases": unpaid_purchases,
        "todays_activity": {
            "new_loans": todays_loans,
            "new_purchases": todays_purchases,
            "loan_payments": todays_loan_payments,
            "purchase_payments": todays_purchase_payments,
        },
    }
