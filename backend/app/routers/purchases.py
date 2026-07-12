from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException

from app.database import get_database
from app.dependencies import get_current_user
from app.models.purchase import PurchaseCreate, PurchasePaymentCreate, PurchaseUpdate
from app.utils.helpers import get_rate_per_gram, oid

router = APIRouter(prefix="/purchases", tags=["Purchases"])


def purchase_to_out(doc: dict) -> dict:
    doc = dict(doc)
    doc["_id"] = str(doc["_id"])
    doc["customer_id"] = str(doc["customer_id"])
    return doc


def compute_status(paid_amount: float, total_amount: float) -> str:
    if paid_amount >= total_amount:
        return "paid"
    if paid_amount > 0:
        return "partial"
    return "due"


@router.post("", status_code=201)
async def create_purchase(payload: PurchaseCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    customer = await db.customers.find_one({"_id": oid(payload.customer_id)})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    rate_per_gram = payload.rate_per_gram
    if rate_per_gram is None:
        rate_per_gram = await get_rate_per_gram(db, payload.metal, payload.purity, payload.purchase_date)

    metal_value = round(payload.weight_grams * rate_per_gram, 2)
    total_amount = round(metal_value + payload.making_charges, 2)

    doc = {
        "customer_id": oid(payload.customer_id),
        "item_type": payload.item_type,
        "metal": payload.metal,
        "purity": payload.purity,
        "weight_grams": payload.weight_grams,
        "rate_per_gram": rate_per_gram,
        "metal_value": metal_value,
        "making_charges": payload.making_charges,
        "total_amount": total_amount,
        "paid_amount": payload.paid_amount,
        "payment_mode": payload.payment_mode,
        "purchase_date": datetime.combine(payload.purchase_date, datetime.min.time()),
        "notes": payload.notes,
        "created_at": datetime.utcnow(),
    }
    doc["status"] = compute_status(doc["paid_amount"], doc["total_amount"])

    result = await db.purchases.insert_one(doc)
    doc["_id"] = result.inserted_id
    return purchase_to_out(doc)


@router.get("")
async def list_purchases(
    customer_id: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    current_user: dict = Depends(get_current_user),
):
    db = get_database()
    query = {}
    if customer_id:
        query["customer_id"] = oid(customer_id)
    if status:
        query["status"] = status

    cursor = db.purchases.find(query).sort("created_at", -1).skip(skip).limit(limit)
    return [purchase_to_out(doc) async for doc in cursor]


@router.get("/{purchase_id}")
async def get_purchase(purchase_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    doc = await db.purchases.find_one({"_id": oid(purchase_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Purchase not found")

    payments = (
        await db.purchase_payments.find({"purchase_id": doc["_id"]}).sort("payment_date", -1).to_list(length=None)
    )
    for p in payments:
        p["_id"] = str(p["_id"])
        p["purchase_id"] = str(p["purchase_id"])

    result = purchase_to_out(doc)
    result["payments"] = payments
    result["balance_due"] = round(doc["total_amount"] - doc["paid_amount"], 2)
    return result


@router.put("/{purchase_id}")
async def update_purchase(
    purchase_id: str, payload: PurchaseUpdate, current_user: dict = Depends(get_current_user)
):
    db = get_database()
    doc = await db.purchases.find_one({"_id": oid(purchase_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Purchase not found")

    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    if "making_charges" in update_data:
        update_data["total_amount"] = round(doc["metal_value"] + update_data["making_charges"], 2)
        update_data["status"] = compute_status(doc["paid_amount"], update_data["total_amount"])

    result = await db.purchases.find_one_and_update(
        {"_id": oid(purchase_id)}, {"$set": update_data}, return_document=True
    )
    return purchase_to_out(result)


@router.delete("/{purchase_id}", status_code=204)
async def delete_purchase(purchase_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    await db.purchase_payments.delete_many({"purchase_id": oid(purchase_id)})
    result = await db.purchases.delete_one({"_id": oid(purchase_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Purchase not found")
    return


@router.post("/{purchase_id}/payments", status_code=201)
async def add_purchase_payment(
    purchase_id: str, payload: PurchasePaymentCreate, current_user: dict = Depends(get_current_user)
):
    db = get_database()
    purchase = await db.purchases.find_one({"_id": oid(purchase_id)})
    if not purchase:
        raise HTTPException(status_code=404, detail="Purchase not found")

    payment_doc = {
        "purchase_id": purchase["_id"],
        "amount": payload.amount,
        "payment_mode": payload.payment_mode,
        "payment_date": (
            datetime.combine(payload.payment_date, datetime.min.time())
            if payload.payment_date
            else datetime.utcnow()
        ),
        "notes": payload.notes,
        "created_at": datetime.utcnow(),
    }
    result = await db.purchase_payments.insert_one(payment_doc)
    payment_doc["_id"] = result.inserted_id

    new_paid = purchase["paid_amount"] + payload.amount
    new_status = compute_status(new_paid, purchase["total_amount"])
    await db.purchases.update_one(
        {"_id": purchase["_id"]}, {"$set": {"paid_amount": new_paid, "status": new_status}}
    )

    payment_doc["_id"] = str(payment_doc["_id"])
    payment_doc["purchase_id"] = str(payment_doc["purchase_id"])
    return payment_doc


@router.get("/{purchase_id}/payments")
async def list_purchase_payments(purchase_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    cursor = db.purchase_payments.find({"purchase_id": oid(purchase_id)}).sort("payment_date", -1)
    payments = []
    async for p in cursor:
        p["_id"] = str(p["_id"])
        p["purchase_id"] = str(p["purchase_id"])
        payments.append(p)
    return payments


@router.delete("/{purchase_id}/payments/{payment_id}", status_code=204)
async def delete_purchase_payment(
    purchase_id: str, payment_id: str, current_user: dict = Depends(get_current_user)
):
    db = get_database()
    payment = await db.purchase_payments.find_one({"_id": oid(payment_id), "purchase_id": oid(purchase_id)})
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    await db.purchase_payments.delete_one({"_id": payment["_id"]})
    purchase = await db.purchases.find_one({"_id": oid(purchase_id)})
    new_paid = max(purchase["paid_amount"] - payment["amount"], 0)
    new_status = compute_status(new_paid, purchase["total_amount"])
    await db.purchases.update_one(
        {"_id": purchase["_id"]}, {"$set": {"paid_amount": new_paid, "status": new_status}}
    )
    return
