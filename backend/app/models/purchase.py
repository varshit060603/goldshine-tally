from datetime import date
from typing import Literal, Optional

from pydantic import BaseModel

Metal = Literal["gold", "silver"]
Purity = Literal["24k", "22k", "18k", "925"]
PaymentMode = Literal["cash", "upi", "bank_transfer", "card"]


class PurchaseCreate(BaseModel):
    customer_id: str
    item_type: str  # e.g. "ring", "chain", "coin", "bar", "bangle"
    metal: Metal
    purity: Purity
    weight_grams: float
    rate_per_gram: Optional[float] = None  # if omitted, looked up from today's gold rate
    making_charges: float = 0
    payment_mode: PaymentMode = "cash"
    paid_amount: float = 0  # amount already paid at the time of purchase
    purchase_date: date
    notes: Optional[str] = None


class PurchaseUpdate(BaseModel):
    item_type: Optional[str] = None
    making_charges: Optional[float] = None
    notes: Optional[str] = None


class PurchasePaymentCreate(BaseModel):
    amount: float
    payment_mode: PaymentMode = "cash"
    payment_date: Optional[date] = None
    notes: Optional[str] = None
