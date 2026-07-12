from datetime import date
from typing import Literal, Optional

from pydantic import BaseModel

Metal = Literal["gold", "silver"]
Purity = Literal["24k", "22k", "18k", "925"]
LoanStatus = Literal["active", "closed", "overdue"]
PaymentMode = Literal["cash", "upi", "bank_transfer", "card"]


class LoanCreate(BaseModel):
    customer_id: str
    metal: Metal
    purity: Purity
    weight_grams: float
    rate_per_gram: Optional[float] = None  # if omitted, looked up from today's gold rate
    loan_amount: float
    interest_rate: float  # percent per month
    interest_type: Literal["flat", "reducing"] = "flat"
    tenure_months: int
    start_date: date
    due_date: Optional[date] = None  # if omitted, computed as start_date + tenure_months
    notes: Optional[str] = None


class LoanUpdate(BaseModel):
    interest_rate: Optional[float] = None
    tenure_months: Optional[int] = None
    due_date: Optional[date] = None
    notes: Optional[str] = None
    status: Optional[LoanStatus] = None


class LoanPaymentCreate(BaseModel):
    amount: float
    principal_component: Optional[float] = None
    interest_component: Optional[float] = None
    payment_mode: PaymentMode = "cash"
    payment_date: Optional[date] = None
    notes: Optional[str] = None
