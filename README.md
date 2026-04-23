# Halcyon Capital Partners — SENTINEL Onboarding

Client onboarding risk assessment prototype for a wealth management firm. Built as part of the Fullstack Software Engineering Assessment.

## Architecture

- **Frontend**: Next.js 16 (React 19, TypeScript, Tailwind CSS)
- **Backend**: Python FastAPI
- **Database**: PostgreSQL

## Prerequisites

- Node.js 18+
- Python 3.10+
- PostgreSQL running on port 5431 with database `sentinel`

## Running Locally

### Backend (FastAPI)

```bash
cd sentinel-engg
pip install fastapi uvicorn sqlalchemy psycopg2-binary pydantic
uvicorn app.main:app --reload
```

Backend runs at `http://localhost:8000`.

### Frontend (Next.js)

```bash
cd sentinel-app
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`.

### Database

PostgreSQL should be running with:
- Host: `localhost`
- Port: `5431`
- User: `postgres`
- Password: `admin`
- Database: `sentinel`

Tables are auto-created on first backend startup.

## Key Features

- **Risk Classification Engine**: Automated risk tiering (HIGH/MEDIUM/LOW) per SENTINEL regulatory criteria
- **Onboarding Form**: New client assessment with real-time risk calculation
- **CSV Bulk Import**: Upload historical records with dirty-data handling and risk mismatch detection
- **Audit Trail**: Every action logged with timestamps, performer, and before/after snapshots
- **Data Quality Alerts**: Dashboard surfaces risk mismatches and incomplete documentation
- **Offline Awareness**: Local storage queue with sync-on-reconnect

## Documentation

See [APPROACH.md](./APPROACH.md) for the full approach document including problem analysis, stakeholder questions, technical decisions, and AI usage.
"# Sentinel_front_end" 
