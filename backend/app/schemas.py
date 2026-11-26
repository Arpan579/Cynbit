from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Literal
from datetime import datetime

class LeadCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    company: Optional[str] = Field(default=None, max_length=160)
    message: str = Field(min_length=10, max_length=10000)
    source_channel: str = "Website"

class LeadUpdate(BaseModel):
    status: Optional[Literal["New", "Contacted", "Qualified", "Won", "Lost"]] = None
    follow_up_date: Optional[str] = None
    assigned_to: Optional[str] = None

class LeadOut(BaseModel):
    id: str
    name: str
    email: str
    company: Optional[str] = None
    message: str
    industry: Optional[str] = None
    requirement: Optional[str] = None
    service_category: str
    budget: Optional[str] = None
    timeline: Optional[str] = None
    lead_score: int
    priority: str
    score_reasons: list[str] = []
    recommendation: str
    email_draft: str
    status: str = "New"
    source_channel: str = "Website"
    created_at: datetime
    follow_up_date: Optional[str] = None
    assigned_to: Optional[str] = None
    ai_mode: str = "rules"
