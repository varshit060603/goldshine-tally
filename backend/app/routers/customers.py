from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from app.database import get_database
from app.dependencies import get_current_user
from app.models.customer import CustomerCreate, CustomerOut, CustomerUpdate
from app.utils.helpers import oid

router = APIRouter(prefix="/customers", tags=["Customers"])


def customer_to_out(doc: dict) -> CustomerOut:
    return CustomerOut(
        id=str(doc["_id"]),
        full_name=doc["full_name"],
        phone=doc["phone"],
        aadhar_number=doc.get("aadhar_number"),
        address=doc.get("address"),
        id_proof_type=doc.get("id_proof_type"),
        id_proof_number=doc.get("id_proof_number"),
        photo_url=doc.get("photo_url"),
        id_photo_url=doc.get("id_photo_url"),
        created_at=doc["created_at"],
    )


@router.post("", response_model=CustomerOut, status_code=201)
async def create_customer(payload: CustomerCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()

    dup_or = [{"phone": payload.phone}]
    if payload.aadhar_number:
        dup_or.append({"aadhar_number": payload.aadhar_number})
    existing = await db.customers.find_one({"$or": dup_or})
    if existing:
        raise HTTPException(
            status_code=409,
            detail="A customer with this phone number or Aadhar number already exists",
        )

    doc = payload.model_dump()
    doc["created_at"] = datetime.utcnow()
    result = await db.customers.insert_one(doc)
    doc["_id"] = result.inserted_id
    return customer_to_out(doc)


@router.get("", response_model=List[CustomerOut])
async def list_customers(
    search: Optional[str] = Query(None, description="Search by phone, Aadhar number, or name"),
    skip: int = 0,
    limit: int = 50,
    current_user: dict = Depends(get_current_user),
):
    db = get_database()
    query = {}
    if search:
        query = {
            "$or": [
                {"phone": {"$regex": search, "$options": "i"}},
                {"aadhar_number": {"$regex": search, "$options": "i"}},
                {"full_name": {"$regex": search, "$options": "i"}},
            ]
        }
    cursor = db.customers.find(query).sort("created_at", -1).skip(skip).limit(limit)
    return [customer_to_out(doc) async for doc in cursor]


@router.get("/{customer_id}", response_model=CustomerOut)
async def get_customer(customer_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    doc = await db.customers.find_one({"_id": oid(customer_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer_to_out(doc)


@router.put("/{customer_id}", response_model=CustomerOut)
async def update_customer(
    customer_id: str, payload: CustomerUpdate, current_user: dict = Depends(get_current_user)
):
    db = get_database()
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await db.customers.find_one_and_update(
        {"_id": oid(customer_id)}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer_to_out(result)


@router.delete("/{customer_id}", status_code=204)
async def delete_customer(customer_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    result = await db.customers.delete_one({"_id": oid(customer_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Customer not found")
    return


@router.get("/{customer_id}/transactions")
async def get_customer_transactions(customer_id: str, current_user: dict = Depends(get_current_user)):
    """
    Powers the customer profile screen: all loans and purchases for this
    customer, bifurcated, plus a due/paid summary for the top tabs.
    """
    db = get_database()
    cust_oid = oid(customer_id)
    customer = await db.customers.find_one({"_id": cust_oid})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    loans = await db.loans.find({"customer_id": cust_oid}).sort("created_at", -1).to_list(length=None)
    purchases = await db.purchases.find({"customer_id": cust_oid}).sort("created_at", -1).to_list(length=None)

    def clean(d: dict) -> dict:
        d = dict(d)
        d["_id"] = str(d["_id"])
        d["customer_id"] = str(d["customer_id"])
        return d

    total_loan_amount = sum(l.get("loan_amount", 0) for l in loans)
    total_loan_paid = sum(l.get("total_paid", 0) for l in loans)
    total_loan_due = sum(
        max(l.get("loan_amount", 0) + l.get("total_interest_due", 0) - l.get("total_paid", 0), 0) for l in loans
    )
    total_purchase_amount = sum(p.get("total_amount", 0) for p in purchases)
    total_purchase_paid = sum(p.get("paid_amount", 0) for p in purchases)
    total_purchase_due = sum(max(p.get("total_amount", 0) - p.get("paid_amount", 0), 0) for p in purchases)

    return {
        "customer": customer_to_out(customer),
        "loans": [clean(l) for l in loans],
        "purchases": [clean(p) for p in purchases],
        "summary": {
            "total_loan_amount": total_loan_amount,
            "total_loan_paid": total_loan_paid,
            "total_loan_due": total_loan_due,
            "total_purchase_amount": total_purchase_amount,
            "total_purchase_paid": total_purchase_paid,
            "total_purchase_due": total_purchase_due,
            "total_paid": total_loan_paid + total_purchase_paid,
            "total_due": total_loan_due + total_purchase_due,
        },
    }
