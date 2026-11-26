# Cynbit AI Lead Intelligence

A full-stack starter project for AI-assisted lead qualification and sales follow-up.

## Stack
- Frontend: React + Vite
- Backend: FastAPI + MongoDB (Motor)
- AI: Gemini API (optional; works in demo mode without a key)
- ML baseline: scikit-learn TF-IDF + Logistic Regression (training script included)
- FAQ retrieval: lightweight TF-IDF retrieval (no vector database required for the starter)

## Features
- Create and list leads
- AI-assisted extraction of requirements from an inquiry
- Explainable lead scoring (Hot / Warm / Cold)
- Service recommendation
- Follow-up email draft generation
- Dashboard metrics
- CSV export
- Optional FAQ retrieval over the included knowledge base
- ML training script for service-category classification

> This is a prototype. Lead scores are transparent heuristic scores, not calibrated conversion probabilities. The sample data is illustrative. Replace it with consented, labelled company data before making business decisions.

## 1. Requirements
- Python 3.10+
- Node.js 18+
- MongoDB local or MongoDB Atlas
- Optional Gemini API key

## 2. Backend setup
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env and set MONGO_URI. GEMINI_API_KEY is optional.
uvicorn app.main:app --reload
```
API: http://localhost:8000  
Swagger docs: http://localhost:8000/docs

If MongoDB is not available, set `DEMO_MODE=true` in `.env` to use in-memory storage for a local demo.

## 3. Frontend setup
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL (normally http://localhost:5173).

## 4. Train the optional ML baseline
```bash
cd ml
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python train.py
```
The small included dataset is only a smoke-test fixture. Its metrics are not suitable for production claims.

## 5. Demo flow
1. Open the dashboard.
2. Add a lead with a customer inquiry.
3. The API extracts fields (Gemini if configured, otherwise rule-based fallback), calculates a score, recommends a service and drafts a reply.
4. Open the lead list to review the result.
5. Export leads as CSV.

## Environment variables
See `backend/.env.example`.

## Production checklist
- Add authentication, role-based access and audit logs.
- Use HTTPS and secret management; never commit `.env`.
- Add rate limiting, request-size limits and monitoring.
- Obtain consent and define retention/deletion policies for customer data.
- Require human approval before sending any email or changing CRM records.
- Evaluate extraction and classification on a representative, labelled holdout set.
- Add tenant isolation if multiple customers/companies use the app.
