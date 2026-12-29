# SafeRoute AI
 
A route planner with an interactive map and an AI assistant.
 
## Features
- Search two places and compare driving routes
- Ask an AI agent about distance and travel time
 
## Planned
- Road hazard reporting
- Pothole detection with deep learning
- Road risk scoring with machine learning
 
Live traffic and hazard data are not included yet, so routes are not safety-checked.
 
## Tech stack
Next.js, MapLibre, FastAPI, OpenAI Agents SDK, OpenStreetMap, Nominatim, OSRM
 
## Project structure
    backend/    FastAPI server and AI agent
    frontend/   Next.js app and map
 
## Setup
You need Python, a recent Node.js LTS and an OpenAI API key.
 
Create `backend/.env` (never commit this file):
 
    OPENAI_API_KEY=your-key-here
    OPENAI_MODEL=gpt-6-luna
 
Backend:
 
    cd backend
    python -m pip install -r requirements.txt
    python -m uvicorn main:app --reload
 
Frontend (second terminal):
 
    cd frontend
    npm install
    npm run dev
 
Open http://localhost:3000
 
## API
| Endpoint | Purpose |
|---|---|
| `GET /routes?start=&end=` | Routes with distance, time and geometry |
| `GET /ask?question=` | Answer from the AI agent |
 
## Notes
The public map, search and routing servers are for light testing only.
Include the city and state in searches for better matches.
 