from datetime import date, datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from app.database import get_database
from app.dependencies import get_current_user
from app.utils.helpers import oid

router = APIRouter(prefix="/transactions", tags=["Transactions"])


def serialize(doc: dict, ttype: str, customer_map: dict) -> dict:
    doc = dict(doc)
    doc["_id"] = str(doc["_id"])
    cust_id = doc["customer_id"]
    doc["customer_id"] = str(cust_id)
    doc["type"] = ttype

    customer = customer_map.get(cust_id)
    doc["customer_name"] = customer["full_name"] if customer else None
    doc["customer_phone"] = customer["phone"] if customer else None

    if ttype == "loan":
        doc["amount"] = doc.get("loan_amount")
        doc["date"] = doc.get("start_date")
    else:
        doc["amount"] = doc.get("total_amount")
        doc["date"] = doc.get("purchase_date")
    return doc


@router.get("")
async def list_transactions(
    customer_id: Optional[str] = None,
    txn_type: Optional[str] = Query(None, pattern="^(loan|purchase)$"),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    skip: int = 0,
    limit: int = 50,
    current_user: dict = Depends(get_current_user),
):
    """Search/filter across both loans and purchases, e.g. by customer or date range."""
    db = get_database()
    base_query = {}
    if customer_id:
        base_query["customer_id"] = oid(customer_id)

    date_range = {}
    if start_date:
        date_range["$gte"] = datetime.combine(start_date, datetime.min.time())
    if end_date:
        date_range["$lte"] = datetime.combine(end_date, datetime.min.time())

    loans, purchases = [], []
    if txn_type in (None, "loan"):
        q = dict(base_query)
        if date_range:
            q["start_date"] = date_range
        loans = await db.loans.find(q).to_list(length=None)
    if txn_type in (None, "purchase"):
        q = dict(base_query)
        if date_range:
            q["purchase_date"] = date_range
        purchases = await db.purchases.find(q).to_list(length=None)

    customer_ids = {l["customer_id"] for l in loans} | {p["customer_id"] for p in purchases}
    customers = await db.customers.find({"_id": {"$in": list(customer_ids)}}).to_list(length=None)
    customer_map = {c["_id"]: c for c in customers}

    combined = [serialize(l, "loan", customer_map) for l in loans] + [
        serialize(p, "purchase", customer_map) for p in purchases
    ]
    combined.sort(key=lambda x: x["date"], reverse=True)
    return combined[skip : skip + limit]


@router.get("/{txn_type}/{txn_id}")
async def get_transaction(txn_type: str, txn_id: str, current_user: dict = Depends(get_current_user)):
    """Fetch a single transaction (loan or purchase) with its linked customer info."""
    if txn_type not in ("loan", "purchase"):
        raise HTTPException(status_code=400, detail="txn_type must be 'loan' or 'purchase'")

    db = get_database()
    collection = db.loans if txn_type == "loan" else db.purchases
    doc = await collection.find_one({"_id": oid(txn_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Transaction not found")

    customer = await db.customers.find_one({"_id": doc["customer_id"]})
    customer_map = {doc["customer_id"]: customer} if customer else {}
    return serialize(doc, txn_type, customer_map)
