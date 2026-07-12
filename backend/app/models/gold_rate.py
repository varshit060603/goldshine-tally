from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel


class GoldRateCreate(BaseModel):
    rate_date: date
    gold_24k: float
    gold_22k: float
    gold_18k: float
    silver: float  # per gram


class GoldRateUpdate(BaseModel):
    gold_24k: Optional[float] = None
    gold_22k: Optional[float] = None
    gold_18k: Optional[float] = None
    silver: Optional[float] = None


class GoldRateOut(BaseModel):
    id: str
    rate_date: date
    gold_24k: float
    gold_22k: float
    gold_18k: float
    silver: float
    created_at: datetime
