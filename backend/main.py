import asyncio
import json
import os

import httpx
from agents import Agent, Runner, function_tool
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI(title="SafeRoute API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["GET"],
)

HEADERS = {"User-Agent": "saferoute-dev/0.1"}
NOMINATIM = "https://nominatim.openstreetmap.org/search"
OSRM = "https://router.project-osrm.org/route/v1/driving"


async def geocode(client: httpx.AsyncClient, place: str):
    r = await client.get(NOMINATIM, params={"q": place, "format": "json", "limit": 1})
    r.raise_for_status()
    hits = r.json()
    if not hits:
        raise HTTPException(404, f"Couldn't find '{place}'. Add the city name and try again.")
    return float(hits[0]["lon"]), float(hits[0]["lat"])


@app.get("/routes")
async def routes(start: str = Query(min_length=3), end: str = Query(min_length=3)):
    try:
        async with httpx.AsyncClient(headers=HEADERS, timeout=15) as client:
            a = await geocode(client, start)
            await asyncio.sleep(1)  # Nominatim allows at most 1 request per second
            b = await geocode(client, end)
            r = await client.get(
                f"{OSRM}/{a[0]},{a[1]};{b[0]},{b[1]}",
                params={"alternatives": "true", "geometries": "geojson", "overview": "full"},
            )
            r.raise_for_status()
    except httpx.HTTPError:
        raise HTTPException(502, "The map service didn't respond. Try again shortly.")

    return {
        "start": a,
        "end": b,
        "routes": [
            {
                "km": round(x["distance"] / 1000, 1),
                "minutes": round(x["duration"] / 60),
                "geometry": x["geometry"],
            }
            for x in r.json()["routes"]
        ],
    }


@function_tool
async def find_route(start: str, end: str) -> str:
    """Get driving routes between two places. Include the city in each place."""
    try:
        data = await routes(start, end)
    except HTTPException as e:
        return str(e.detail)
    return json.dumps([{"km": r["km"], "minutes": r["minutes"]} for r in data["routes"]])


agent = Agent(
    name="SafeRoute",
    model=os.getenv("OPENAI_MODEL", "gpt-6-luna"),
    instructions=(
        "You help people plan road trips. Use find_route for distances and times. "
        "You have no live traffic or hazard data yet, so never claim a route is safe."
    ),
    tools=[find_route],
)


@app.get("/ask")
async def ask(question: str):
    result = await Runner.run(agent, question)
    return {"answer": result.final_output}