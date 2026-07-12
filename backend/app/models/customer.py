from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class CustomerCreate(BaseModel):
    full_name: str
    phone: str
    aadhar_number: Optional[str] = None
    address: Optional[str] = None
    id_proof_type: Optional[str] = None  # e.g. "aadhar", "pan", "voter_id"
    id_proof_number: Optional[str] = None
    photo_url: Optional[str] = None
    id_photo_url: Optional[str] = None


class CustomerUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    aadhar_number: Optional[str] = None
    address: Optional[str] = None
    id_proof_type: Optional[str] = None
    id_proof_number: Optional[str] = None
    photo_url: Optional[str] = None
    id_photo_url: Optional[str] = None


class CustomerOut(BaseModel):
    id: str
    full_name: str
    phone: str
    aadhar_number: Optional[str] = None
    address: Optional[str] = None
    id_proof_type: Optional[str] = None
    id_proof_number: Optional[str] = None
    photo_url: Optional[str] = None
    id_photo_url: Optional[str] = None
    created_at: datetime
