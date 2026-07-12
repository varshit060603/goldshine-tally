from datetime import date, datetime, timedelta
from typing import List, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query

from app.database import get_database
from app.dependencies import get_current_user
from app.models.gold_rate import GoldRateCreate, GoldRateOut, GoldRateUpdate

router = APIRouter(prefix="/gold-rates", tags=["Gold & Silver Rates"])


def rate_to_out(doc: dict) -> GoldRateOut:
    rd = doc["rate_date"]
    if isinstance(rd, datetime):
        rd = rd.date()
    return GoldRateOut(
        id=str(doc["_id"]),
        rate_date=rd,
        gold_24k=doc["gold_24k"],
        gold_22k=doc["gold_22k"],
        gold_18k=doc["gold_18k"],
        silver=doc["silver"],
        created_at=doc["created_at"],
    )


@router.post("", response_model=GoldRateOut, status_code=201)
async def add_rate(payload: GoldRateCreate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    rate_dt = datetime.combine(payload.rate_date, datetime.min.time())

    existing = await db.gold_rates.find_one({"rate_date": rate_dt})
    if existing:
        raise HTTPException(
            status_code=409, detail="A rate for this date already exists — edit it instead"
        )

    doc = payload.model_dump()
    doc["rate_date"] = rate_dt
    doc["created_at"] = datetime.utcnow()
    result = await db.gold_rates.insert_one(doc)
    doc["_id"] = result.inserted_id
    return rate_to_out(doc)


@router.get("", response_model=List[GoldRateOut])
async def list_rates(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: dict = Depends(get_current_user),
):
    db = get_database()
    query = {}
    if start_date or end_date:
        query["rate_date"] = {}
        if start_date:
            query["rate_date"]["$gte"] = datetime.combine(start_date, datetime.min.time())
        if end_date:
            query["rate_date"]["$lte"] = datetime.combine(end_date, datetime.min.time())

    cursor = db.gold_rates.find(query).sort("rate_date", -1).skip(skip).limit(limit)
    return [rate_to_out(doc) async for doc in cursor]


@router.get("/latest", response_model=GoldRateOut)
async def latest_rate(current_user: dict = Depends(get_current_user)):
    db = get_database()
    doc = await db.gold_rates.find_one(sort=[("rate_date", -1)])
    if not doc:
        raise HTTPException(status_code=404, detail="No rates recorded yet")
    return rate_to_out(doc)


@router.get("/trend")
async def rate_trend(
    period: str = Query("month", pattern="^(week|month|year)$"),
    current_user: dict = Depends(get_current_user),
):
    """Powers the dashboard's gold/silver rate trend chart."""
    db = get_database()
    days_map = {"week": 7, "month": 30, "year": 365}
    since = datetime.utcnow() - timedelta(days=days_map[period])

    cursor = db.gold_rates.find({"rate_date": {"$gte": since}}).sort("rate_date", 1)
    trend = []
    async for doc in cursor:
        rd = doc["rate_date"]
        if isinstance(rd, datetime):
            rd = rd.date()
        trend.append(
            {
                "date": rd.isoformat(),
                "gold_24k": doc["gold_24k"],
                "gold_22k": doc["gold_22k"],
                "gold_18k": doc["gold_18k"],
                "silver": doc["silver"],
            }
        )
    return trend


@router.put("/{rate_id}", response_model=GoldRateOut)
async def update_rate(rate_id: str, payload: GoldRateUpdate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await db.gold_rates.find_one_and_update(
        {"_id": ObjectId(rate_id)}, {"$set": update_data}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Rate not found")
    return rate_to_out(result)


@router.delete("/{rate_id}", status_code=204)
async def delete_rate(rate_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    result = await db.gold_rates.delete_one({"_id": ObjectId(rate_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Rate not found")
    return
