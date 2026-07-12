from datetime import datetime, timedelta

from fastapi import APIRouter, Depends

from app.database import get_database
from app.dependencies import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("")
async def get_dashboard(current_user: dict = Depends(get_current_user)):
    db = get_database()
    now = datetime.utcnow()
    month_start = datetime(now.year, now.month, 1)

    total_customers = await db.customers.count_documents({})

    active_loans = await db.loans.find({"status": {"$in": ["active", "overdue"]}}).to_list(length=None)
    overdue_count = sum(1 for l in active_loans if l["status"] == "overdue")
    loans_disbursed = sum(l["loan_amount"] for l in active_loans)
    loans_outstanding = sum(
        max(l["loan_amount"] + l["total_interest_due"] - l["total_paid"], 0) for l in active_loans
    )

    all_purchases = await db.purchases.find({}).to_list(length=None)
    purchase_revenue = sum(p["total_amount"] for p in all_purchases)
    purchase_due = sum(max(p["total_amount"] - p["paid_amount"], 0) for p in all_purchases)

    gold_grams = sum(l["weight_grams"] for l in active_loans if l["metal"] == "gold")
    silver_grams = sum(l["weight_grams"] for l in active_loans if l["metal"] == "silver")

    loans_this_month = await db.loans.count_documents({"start_date": {"$gte": month_start}})
    purchases_this_month = await db.purchases.count_documents({"purchase_date": {"$gte": month_start}})

    total_loans_count = await db.loans.count_documents({})
    total_purchases_count = await db.purchases.count_documents({})

    latest_rate = await db.gold_rates.find_one(sort=[("rate_date", -1)])
    if latest_rate:
        latest_rate = dict(latest_rate)
        latest_rate["_id"] = str(latest_rate["_id"])
        if isinstance(latest_rate["rate_date"], datetime):
            latest_rate["rate_date"] = latest_rate["rate_date"].date().isoformat()

    since_30 = now - timedelta(days=30)
    trend_cursor = db.gold_rates.find({"rate_date": {"$gte": since_30}}).sort("rate_date", 1)
    trend = []
    async for doc in trend_cursor:
        rd = doc["rate_date"]
        trend.append(
            {
                "date": (rd.date() if isinstance(rd, datetime) else rd).isoformat(),
                "gold_24k": doc["gold_24k"],
                "gold_22k": doc["gold_22k"],
                "gold_18k": doc["gold_18k"],
                "silver": doc["silver"],
            }
        )

    recent_loans = await db.loans.find({}).sort("created_at", -1).limit(5).to_list(length=None)
    recent_purchases = await db.purchases.find({}).sort("created_at", -1).limit(5).to_list(length=None)

    customer_ids = {l["customer_id"] for l in recent_loans} | {p["customer_id"] for p in recent_purchases}
    customers = await db.customers.find({"_id": {"$in": list(customer_ids)}}).to_list(length=None)
    customer_map = {c["_id"]: c["full_name"] for c in customers}

    recent = []
    for l in recent_loans:
        recent.append(
            {
                "id": str(l["_id"]),
                "type": "loan",
                "customer_name": customer_map.get(l["customer_id"]),
                "date": l["start_date"],
                "amount": l["loan_amount"],
                "status": l["status"],
            }
        )
    for p in recent_purchases:
        recent.append(
            {
                "id": str(p["_id"]),
                "type": "purchase",
                "customer_name": customer_map.get(p["customer_id"]),
                "date": p["purchase_date"],
                "amount": p["total_amount"],
                "status": p["status"],
            }
        )
    recent.sort(key=lambda x: x["date"], reverse=True)
    recent = recent[:10]

    return {
        "customers": {"total": total_customers},
        "loans": {
            "active_count": len(active_loans),
            "overdue_count": overdue_count,
            "disbursed": loans_disbursed,
            "outstanding": loans_outstanding,
            "this_month_count": loans_this_month,
            "total_count": total_loans_count,
        },
        "purchases": {
            "revenue": purchase_revenue,
            "due": purchase_due,
            "this_month_count": purchases_this_month,
            "total_count": total_purchases_count,
        },
        "holdings": {"gold_grams": gold_grams, "silver_grams": silver_grams},
        "transactions": {"total": total_loans_count + total_purchases_count},
        "todays_rate": latest_rate,
        "rate_trend_30d": trend,
        "recent_transactions": recent,
    }
