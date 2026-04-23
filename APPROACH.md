# SENTINEL — Approach Document

## Problem Understanding

Halcyon Capital Partners is a mid-market wealth management firm onboarding clients across four UK branches. The current process uses paper intake forms and a shared spreadsheet, leading to:

- **Data quality gaps**: Paper forms don't match the spreadsheet, generating regulatory findings every quarter
- **Time waste**: RMs spend ~8 minutes per client on paper + retrospective entry
- **Risk accuracy failures**: RMs manually assign risk tiers instead of the system computing them from regulatory criteria
- **Audit failures**: No timestamped, attributable electronic records

### Key Tensions

1. **Speed vs. Compliance**: The RM wants a 90-second flow; Compliance wants every field defensible. The form must be fast but enforce completeness.
2. **Automation vs. Override**: The system must compute risk, but there may be edge cases where Compliance wants to escalate. Currently, the spec says "compute from criteria" — no manual override path.
3. **Dirty data vs. Clean records**: The CSV contains real-world messy data. Importing it raw creates compliance liability; rejecting it loses historical context. We need to import AND flag issues.

---

## Questions for Stakeholders

1. Should RMs be able to manually override the computed risk classification? If so, does that require Compliance sign-off?
2. For the high-risk countries list — who maintains this, and how frequently does it change? (This affects whether it should be a database table vs. config file.)
3. The CSV has records with risk mismatches (e.g., PEP marked LOW). Should these be auto-corrected on import, or flagged for human review?
4. What authentication/authorization is needed? Should RMs only see their own branch's records?
5. For Enhanced Due Diligence (EDD) — is there a workflow beyond flagging? (e.g., assign to senior compliance officer, track sign-off)
6. What's the target uptime SLA for branch connectivity? This affects how aggressively we need to design the offline-first architecture.

---

## Technical Approach

### Architecture

- **Frontend**: Next.js (React) with TypeScript — chosen for fast development, SSR capability, and the App Router's file-based routing
- **Backend**: Python FastAPI — chosen for rapid API development, automatic OpenAPI docs, and Pydantic validation
- **Database**: PostgreSQL — chosen for ACID compliance (critical for regulatory records), JSON column support (for audit log snapshots), and scalability
- **Risk Engine**: Data-driven rules configuration (frontend `rules.ts`) + mirrored backend implementation — the rules are defined as JSON config, not hardcoded logic, so threshold changes don't require code changes

### What I Built (Priority Order)

1. **Risk classification engine** — the core value: system-computed risk tiers per the exact SENTINEL rules
2. **Onboarding form** with validation, dropdown enumerations, and real-time risk result display
3. **CSV bulk import** with dirty-data handling (safe parsing, upsert on re-upload, risk mismatch detection)
4. **Dashboard** showing all clients with KPIs, risk filtering, and data quality alerts
5. **Audit trail** — every create/update logged with who, when, before/after snapshots
6. **Offline awareness** — localStorage queue with sync-on-reconnect (via SyncProvider)

### What I Deferred

- **Authentication/RBAC** — critical for production but not needed for prototype demo
- **EDD workflow** — flagging is implemented, but there's no approval flow
- **Full offline-first** — the prototype saves to localStorage when offline, but doesn't handle conflict resolution on sync
- **Branch-level access control** — all users see all records currently
- **PDF/report export** for audit file reviews

### Assumptions

1. The four branch names in the CSV are the definitive list (Canary Wharf, Mayfair, City of London, Westminster)
2. `annual_income` in the CSV may contain commas or non-numeric characters — handled with `safe_int()` parsing
3. KYC status values match the enum in the CSV: APPROVED, PENDING, REJECTED, ENHANCED_DUE_DILIGENCE
4. Risk classification should always be recomputed by the system — the CSV's `risk_classification` column is treated as "original/stored" and compared against the system's calculation to surface mismatches
5. The provided CSV is a one-time historical import; ongoing records will be created via the form

---

## Data Quality Findings

The CSV is intentionally not clean. Key issues found:

1. **Risk mismatches**: Some records have `risk_classification` that contradicts the data (e.g., PEP=TRUE but risk=LOW). The system detects and flags these.
2. **Missing dates**: Some `id_verification_date` fields are empty — this is a compliance finding per the Internal Auditor's requirements.
3. **Incomplete documentation**: Some records have `documentation_complete=FALSE` — these are flagged in the dashboard.
4. **Potential duplicate client IDs**: The upload endpoint uses upsert to handle re-imports safely.

---

## AI Usage & Quality Approach

### How I Used AI

- Used AI to scaffold the initial project structure and boilerplate (Next.js setup, FastAPI structure)
- Prompted AI for the risk engine implementation, then manually verified every rule against the problem statement's classification table
- Used AI for CSS/styling work, directing it to match the exact brand spec (colors, typography, spacing)
- Used AI to write the CSV parsing logic, then added edge-case handling (safe_int, safe_parse_date) for dirty data

### What I Changed/Verified

- **Risk engine rules**: Manually cross-checked each rule against the problem statement table to ensure correctness
- **MEDIUM risk "annual_income > 500k AND source_of_funds in [Inheritance, Gift, Other]"**: This is a compound condition — verified both the frontend and backend implement the AND logic correctly
- **Data validation**: Added validator.ts that recalculates risk for every loaded record and compares against stored values — this is the core compliance check

### Quality Approach

- Frontend risk engine (rules.ts) mirrors backend risk engine (rule_engine.py) — if they diverge, that's a bug signal
- Every form submission creates an audit log entry with timestamps and performer attribution
- CSV upload reports processing summary: records processed, skipped, risk mismatches found
- Dashboard surfaces data quality alerts at the top level — mismatches and incomplete docs are immediately visible
