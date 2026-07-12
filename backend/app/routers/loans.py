from datetime import datetime
from typing import Optional

from dateutil.relativedelta import relativedelta
from fastapi import APIRouter, Depends, HTTPException

from app.database import get_database
from app.dependencies import get_current_user
from app.models.loan import LoanCreate, LoanPaymentCreate, LoanUpdate
from app.utils.helpers import compute_total_interest_due, get_rate_per_gram, oid

router = APIRouter(prefix="/loans", tags=["Loans"])


def loan_to_out(doc: dict) -> dict:
    doc = dict(doc)
    doc["_id"] = str(doc["_id"])
    doc["customer_id"] = str(doc["customer_id"])
    return doc


async def refresh_loan_status(db, loan: dict) -> dict:
    """Recompute closed/overdue status based on payments and due date."""
    total_due = loan["loan_amount"] + loan["total_interest_due"]
    due_date = loan.get("due_date")
    if isinstance(due_date, datetime):
        due_date_cmp = due_date
    else:
        due_date_cmp = datetime.combine(due_date, datetime.min.time()) if due_date else None

    if loan["total_paid"] >= total_due:
        new_status = "closed"
    elif due_date_cmp and due_date_cmp < datetime.utcnow():
        new_status = "overdue"
    else:
        new_status = "active"

    if new_status != loan["status"]:
        await db.loans.update_one({"_id": loan["_id"]}, {"$set": {"status": new_status}})
        loan["status"] = new_status
    return loan


@router.post("", status_code=201)
async def create_loan(payload: LoanCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    customer = await db.customers.find_one({"_id": oid(payload.customer_id)})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    rate_per_gram = payload.rate_per_gram
    if rate_per_gram is None:
        rate_per_gram = await get_rate_per_gram(db, payload.metal, payload.purity, payload.start_date)

    collateral_value = round(payload.weight_grams * rate_per_gram, 2)
    due_date = payload.due_date or (payload.start_date + relativedelta(months=payload.tenure_months))
    total_interest_due = compute_total_interest_due(
        payload.loan_amount, payload.interest_rate, payload.tenure_months, payload.interest_type
    )

    doc = {
        "customer_id": oid(payload.customer_id),
        "metal": payload.metal,
        "purity": payload.purity,
        "weight_grams": payload.weight_grams,
        "rate_per_gram": rate_per_gram,
        "collateral_value": collateral_value,
        "loan_amount": payload.loan_amount,
        "interest_rate": payload.interest_rate,
        "interest_type": payload.interest_type,
        "tenure_months": payload.tenure_months,
        "start_date": datetime.combine(payload.start_date, datetime.min.time()),
        "due_date": datetime.combine(due_date, datetime.min.time()),
        "total_interest_due": total_interest_due,
        "total_paid": 0.0,
        "status": "active",
        "notes": payload.notes,
        "created_at": datetime.utcnow(),
    }
    result = await db.loans.insert_one(doc)
    doc["_id"] = result.inserted_id
    return loan_to_out(doc)


@router.get("")
async def list_loans(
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

    cursor = db.loans.find(query).sort("created_at", -1).skip(skip).limit(limit)
    loans = [doc async for doc in cursor]
    loans = [await refresh_loan_status(db, l) for l in loans]
    return [loan_to_out(l) for l in loans]


@router.get("/{loan_id}")
async def get_loan(loan_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    doc = await db.loans.find_one({"_id": oid(loan_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Loan not found")
    doc = await refresh_loan_status(db, doc)

    payments = await db.loan_payments.find({"loan_id": doc["_id"]}).sort("payment_date", -1).to_list(length=None)
    for p in payments:
        p["_id"] = str(p["_id"])
        p["loan_id"] = str(p["loan_id"])

    result = loan_to_out(doc)
    result["payments"] = payments
    result["balance_due"] = round(doc["loan_amount"] + doc["total_interest_due"] - doc["total_paid"], 2)
    return result


@router.put("/{loan_id}")
async def update_loan(loan_id: str, payload: LoanUpdate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if "due_date" in update_data:
        update_data["due_date"] = datetime.combine(update_data["due_date"], datetime.min.time())
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await db.loans.find_one_and_update(
        {"_id": oid(loan_id)}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Loan not found")
    return loan_to_out(result)


@router.delete("/{loan_id}", status_code=204)
async def delete_loan(loan_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    await db.loan_payments.delete_many({"loan_id": oid(loan_id)})
    result = await db.loans.delete_one({"_id": oid(loan_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Loan not found")
    return


@router.post("/{loan_id}/payments", status_code=201)
async def add_loan_payment(
    loan_id: str, payload: LoanPaymentCreate, current_user: dict = Depends(get_current_user)
):
    db = get_database()
    loan = await db.loans.find_one({"_id": oid(loan_id)})
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")

    payment_doc = {
        "loan_id": loan["_id"],
        "amount": payload.amount,
        "principal_component": payload.principal_component or 0,
        "interest_component": payload.interest_component or 0,
        "payment_mode": payload.payment_mode,
        "payment_date": (
            datetime.combine(payload.payment_date, datetime.min.time())
            if payload.payment_date
            else datetime.utcnow()
        ),
        "notes": payload.notes,
        "created_at": datetime.utcnow(),
    }
    result = await db.loan_payments.insert_one(payment_doc)
    payment_doc["_id"] = result.inserted_id

    new_total_paid = loan["total_paid"] + payload.amount
    await db.loans.update_one({"_id": loan["_id"]}, {"$set": {"total_paid": new_total_paid}})
    loan["total_paid"] = new_total_paid
    await refresh_loan_status(db, loan)

    payment_doc["_id"] = str(payment_doc["_id"])
    payment_doc["loan_id"] = str(payment_doc["loan_id"])
    return payment_doc


@router.get("/{loan_id}/payments")
async def list_loan_payments(loan_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    cursor = db.loan_payments.find({"loan_id": oid(loan_id)}).sort("payment_date", -1)
    payments = []
    async for p in cursor:
        p["_id"] = str(p["_id"])
        p["loan_id"] = str(p["loan_id"])
        payments.append(p)
    return payments


@router.delete("/{loan_id}/payments/{payment_id}", status_code=204)
async def delete_loan_payment(loan_id: str, payment_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    payment = await db.loan_payments.find_one({"_id": oid(payment_id), "loan_id": oid(loan_id)})
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    await db.loan_payments.delete_one({"_id": payment["_id"]})
    loan = await db.loans.find_one({"_id": oid(loan_id)})
    new_total_paid = max(loan["total_paid"] - payment["amount"], 0)
    await db.loans.update_one(
        {"_id": loan["_id"]}, {"$set": {"total_paid": new_total_paid, "status": "active"}}
    )
    return
