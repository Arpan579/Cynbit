# Technical Approach Report — AI Lead Intelligence Agent

## 1. Architecture
- React/Vite provides the lead dashboard and enquiry form.
- FastAPI exposes REST endpoints and orchestrates the qualification pipeline.
- MongoDB stores lead records when configured; in-memory demo mode is available.
- Groq is an optional LLM provider for structured extraction.
- Rule-based extraction is the offline fallback.
- A TF-IDF FAQ retriever answers only from a small approved knowledge file.
- A scikit-learn training script demonstrates a text classification baseline.

## 2. Processing pipeline
`Enquiry → validation → extraction → category normalisation → explainable scoring → service recommendation → email draft → persistence → dashboard`

### Extraction
The LLM is asked for a constrained JSON object. The inquiry is explicitly treated as untrusted data. Invalid responses fall back to deterministic keyword rules. In production, validate model output against a strict schema, record model/version metadata, and monitor extraction errors.

### Classification
The starter uses LLM category extraction with rule-based fallback. The separate ML training script demonstrates TF-IDF n-grams plus Logistic Regression. The bundled dataset is illustrative and deliberately small; it must not be used to claim production accuracy. Train and evaluate on representative, labelled, deduplicated historical enquiries.

### Lead scoring
A transparent heuristic score is used:
- Buying/project intent: 25
- Budget mentioned: 20
- Urgency: 20
- Detailed requirement: 15
- Company provided: 10
- Contact email provided: 10

Bands: Hot ≥70, Warm ≥40, otherwise Cold. These weights are a demonstration policy, not learned probabilities. Stakeholders should approve and calibrate them against historical outcomes.

### Recommendation and follow-up
A category-to-service mapping produces a suggested discovery action. The email generator creates a draft only. No automatic outbound email is sent.

### FAQ retrieval
TF-IDF similarity selects the closest paragraph from an approved local FAQ file. If similarity is too low, the system abstains. Production can upgrade to embeddings/vector search and an LLM grounded in retrieved passages, with citations and a strict no-invention policy.

## 3. API
- `POST /api/leads` — create and analyse a lead
- `GET /api/leads` — list leads
- `GET /api/leads/{id}` — retrieve one lead
- `PATCH /api/leads/{id}` — update status/assignment/follow-up date
- `DELETE /api/leads/{id}` — delete a lead
- `GET /api/analytics` — aggregate dashboard metrics
- `GET /api/export.csv` — export lead summary
- `POST /api/ai/faq` — retrieve an approved FAQ answer

## 4. Data model
Lead records include contact details, original message, extracted requirement, service category, budget/timeline, score, score reasons, priority, recommendation, draft email, status, source, timestamps and AI mode.

## 5. Evaluation
Before production:
- Build a labelled test set representative of channels, industries and message lengths.
- Measure extraction field-level precision/recall and category macro-F1.
- Review score precision for Hot leads and compare with human qualification.
- Measure draft acceptance/edit rate and time saved.
- Test prompt injection, malformed model output, empty inputs and ambiguous enquiries.
- Run shadow mode before enabling workflow actions.

## 6. Security, privacy and governance
- Keep provider keys server-side and out of source control.
- Add authentication, authorisation and audit logging before real customer use.
- Apply data minimisation, retention/deletion rules and consent requirements.
- Encrypt data in transit and at rest; restrict database network access.
- Do not use sensitive personal attributes to score leads.
- Treat all customer messages and retrieved documents as untrusted input.
- Require human review before external communication or CRM mutations.

## 7. Limitations and next steps
This is a demonstrator, not a production CRM. It has no authentication, team roles, CRM/email integration, robust tenant isolation, production observability or calibrated ML model. Next steps are stakeholder validation, labelled-data evaluation, security hardening, integration testing and controlled pilot deployment.
