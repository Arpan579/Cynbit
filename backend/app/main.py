from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from bson import ObjectId
import csv, io

from .config import settings
from . import database
from .schemas import LeadCreate, LeadUpdate
from .services import extract_details, score_lead, recommend, draft_email, answer_faq

@asynccontextmanager
async def lifespan(app: FastAPI):
    await database.connect_db()
    yield
    await database.close_db()

app = FastAPI(title="Cynbit AI Lead Intelligence", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=[settings.frontend_origin], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

def serialize(doc):
    if not doc: return None
    return {
        "id": str(doc.get("_id", doc.get("id"))),
        **{k: v for k, v in doc.items() if k not in ("_id", "id")},
    }

@app.get("/")
async def home():
    return {"message": "Cynbit AI Lead Intelligence API", "status": "running"}

@app.get("/api/health")
async def health():
    return {"status": "healthy", "storage": "memory" if settings.demo_mode else "mongodb"}

@app.post("/api/leads")
async def create_lead(payload: LeadCreate):
    details, ai_mode = extract_details(payload.message)
    score, priority, reasons = score_lead(details, payload.message, payload.email, payload.company)
    category = details.get("service_category") or "Software Development"
    doc = {
        "id": str(ObjectId()), "name": payload.name, "email": str(payload.email),
        "company": payload.company, "message": payload.message,
        "industry": details.get("industry"), "requirement": details.get("requirement") or payload.message,
        "service_category": category, "budget": str(details.get("budget")) if details.get("budget") is not None else None,
        "timeline": details.get("timeline"), "lead_score": score, "priority": priority,
        "score_reasons": reasons, "recommendation": recommend(category),
        "email_draft": draft_email(payload.name, category, details.get("requirement") or payload.message),
        "status": "New", "source_channel": payload.source_channel,
        "created_at": datetime.now(timezone.utc), "follow_up_date": None, "assigned_to": None, "ai_mode": ai_mode,
    }
    saved = await database.insert_lead(doc)
    return serialize(saved)

@app.get("/api/leads")
async def get_leads():
    docs = await database.list_leads()
    return [serialize(x) for x in docs]

@app.get("/api/leads/{lead_id}")
async def get_one_lead(lead_id: str):
    doc = await database.get_lead(lead_id)
    if not doc: raise HTTPException(404, "Lead not found")
    return serialize(doc)

@app.patch("/api/leads/{lead_id}")
async def patch_lead(lead_id: str, payload: LeadUpdate):
    updates = payload.model_dump(exclude_none=True)
    doc = await database.update_lead(lead_id, updates)
    if not doc: raise HTTPException(404, "Lead not found")
    return serialize(doc)

@app.delete("/api/leads/{lead_id}")
async def remove_lead(lead_id: str):
    if not await database.delete_lead(lead_id): raise HTTPException(404, "Lead not found")
    return {"deleted": True}

@app.get("/api/analytics")
async def analytics():
    leads = [serialize(x) for x in await database.list_leads()]
    priorities = {p: sum(1 for x in leads if x["priority"] == p) for p in ["Hot", "Warm", "Cold"]}
    categories = {}
    for lead in leads: categories[lead["service_category"]] = categories.get(lead["service_category"], 0) + 1
    return {"total": len(leads), "priorities": priorities, "categories": categories}

@app.get("/api/export.csv")
async def export_csv():
    leads = [serialize(x) for x in await database.list_leads()]
    output = io.StringIO()
    fields = ["id", "name", "email", "company", "service_category", "lead_score", "priority", "status", "created_at"]
    writer = csv.DictWriter(output, fieldnames=fields)
    writer.writeheader()
    for lead in leads: writer.writerow({k: lead.get(k) for k in fields})
    return StreamingResponse(iter([output.getvalue()]), media_type="text/csv", headers={"Content-Disposition": "attachment; filename=cynbit-leads.csv"})

@app.post("/api/ai/faq")
async def faq(payload: dict):
    question = str(payload.get("question", "")).strip()
    if not question: raise HTTPException(400, "question is required")
    return answer_faq(question)
