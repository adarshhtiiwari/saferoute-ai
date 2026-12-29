# SafeRoute (step 1: map and routing)

Needs Python 3.10+ and a recent Node.js LTS.

## Backend
    cd backend
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    uvicorn main:app --reload

## Frontend (second terminal)
    cd frontend
    npm install
    npm run dev

Open http://localhost:3000

The public OpenStreetMap, Nominatim and OSRM servers are for light testing only.
Host your own or use a paid provider before real users arrive.
