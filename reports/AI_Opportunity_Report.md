# AI Opportunity Report — Cynbit

## Executive summary
A practical high-value opportunity to investigate is an **AI Lead Intelligence Agent** that helps a sales team organise incoming enquiries, identify the likely service need, prioritise follow-up and prepare a response draft.

This is a proposed opportunity based on the publicly presented technology and digital-services context. It is **not a claim** that Cynbit currently has a lead-management bottleneck or a particular lead volume. Those assumptions must be validated with the company.

## Opportunity shortlist

| Opportunity | Potential business benefit | Priority |
|---|---|---|
| AI Lead Intelligence Agent | Faster lead triage, more consistent qualification and follow-up | Very High |
| Internal knowledge assistant | Faster retrieval of approved service/process information | High |
| Customer-support ticket classifier | Better routing and response consistency | High |
| Marketing content assistant | Faster first drafts and campaign variations | Medium |

## Selected opportunity: AI Lead Intelligence Agent

### Problem hypothesis
Enquiries arriving through forms, email or chat may require manual review to determine:
- What service the prospect is asking about
- Whether the request is sufficiently clear
- Whether budget or timing has been provided
- Which team member should respond
- What a useful first response should say

The actual existence and scale of this problem should be confirmed through stakeholder interviews and a review of the current sales workflow.

### Proposed solution
A human-supervised application that:
1. Captures an enquiry and its source.
2. Extracts structured fields such as service category, requirement, budget and timeline.
3. Assigns a transparent Hot/Warm/Cold priority score.
4. Recommends a relevant discovery action.
5. Drafts a follow-up email for human review.
6. Shows leads and aggregate service interest in a dashboard.

### Expected business value
- Reduce repetitive first-pass enquiry review.
- Improve consistency of lead records.
- Help staff notice urgent or high-intent enquiries.
- Reduce time needed to prepare a first response.
- Create structured data for future funnel analysis.

No numerical ROI is claimed because baseline volumes, handling time, conversion rates and operating costs have not been supplied.

### Success measures to validate
- Median time from enquiry receipt to first human response.
- Percentage of enquiries with complete structured fields.
- Agreement between AI category and human reviewer.
- Precision/recall for Hot-lead identification.
- Percentage of AI drafts accepted with minor edits.
- Lead-to-meeting and lead-to-opportunity conversion, compared with a baseline.

### Risks and mitigations
| Risk | Mitigation |
|---|---|
| Incorrect extraction or category | Show source enquiry and allow edits |
| Unfair or misleading score | Explain each scoring factor; audit outcomes |
| Hallucinated pricing or promises | Restrict answers to approved knowledge; abstain when unknown |
| Exposure of customer data | Minimise data, restrict access, encrypt and define retention |
| Unwanted outreach | Draft only; require human approval before sending |

## Prototype scope
The accompanying prototype supports lead capture, extraction, rule-based fallback, transparent scoring, service recommendation, draft generation, a dashboard, CSV export and basic FAQ retrieval. Groq-based extraction is optional. It does not connect to Cynbit's CRM, email or production systems.

## Validation plan
Interview sales/business stakeholders; map the current enquiry workflow; inspect a consented and anonymised sample of historical leads; agree on category definitions and scoring policy; run the tool in shadow mode; compare AI outputs with human decisions; only then consider controlled integration.
