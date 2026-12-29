"use client";

import { useEffect, useRef, useState } from "react";
import { Map as MapLibre, LngLatBounds, GeoJSONSource } from "maplibre-gl";
import Assistant from "./Assistant";

type Route = { km: number; minutes: number; geometry: GeoJSON.LineString };
const API = "http://localhost:8000";

export default function Home() {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [routes, setRoutes] = useState<Route[]>([]);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("Enter two places to see routes.");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const m = new MapLibre({
      container: box.current!,
      center: [78.9, 22.5],
      zoom: 4,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [{ id: "osm", type: "raster", source: "osm" }],
      },
    });
    map.current = m;
    return () => m.remove();
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m || !routes.length) return;
    // the selected route is drawn last so it sits on top
    const data: GeoJSON.FeatureCollection = {
      type: "FeatureCollection",
      features: routes
        .map((r, i) => ({
          type: "Feature" as const,
          geometry: r.geometry,
          properties: { on: i === active },
        }))
        .sort((a, b) => Number(a.properties.on) - Number(b.properties.on)),
    };
    const source = m.getSource("routes") as GeoJSONSource | undefined;
    if (source) source.setData(data);
    else {
      m.addSource("routes", { type: "geojson", data });
      m.addLayer({
        id: "routes",
        type: "line",
        source: "routes",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["case", ["get", "on"], "#1d4ed8", "#8a94a6"],
          "line-width": ["case", ["get", "on"], 7, 4],
        },
      });
    }
    const bounds = new LngLatBounds();
    routes[active].geometry.coordinates.forEach((c) => bounds.extend(c as [number, number]));
    m.fitBounds(bounds, { padding: 60 });
  }, [routes, active]);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus("Finding routes…");
    try {
      const res = await fetch(`${API}/routes?${new URLSearchParams({ start, end })}`);
      const body = await res.json();
      if (!res.ok) throw new Error(typeof body.detail === "string" ? body.detail : "Check both places.");
      setActive(0);
      setRoutes(body.routes);
      setStatus("Select a route to highlight it.");
    } catch (err) {
      setStatus(err instanceof TypeError ? "Can't reach the backend. Is it running?" : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <aside>
        <h1>SafeRoute</h1>
        <form onSubmit={search}>
          <input aria-label="Start" placeholder="Start, with city" minLength={3} required
            value={start} onChange={(e) => setStart(e.target.value)} />
          <input aria-label="Destination" placeholder="Destination, with city" minLength={3} required
            value={end} onChange={(e) => setEnd(e.target.value)} />
          <button disabled={busy}>Find routes</button>
        </form>
        <p role="status">{status}</p>
        {routes.map((r, i) => (
          <button key={i} className="route" aria-pressed={i === active} onClick={() => setActive(i)}>
            <strong>{r.minutes} min</strong> {r.km} km
          </button>
        ))}
        <Assistant />
      </aside>
      <div ref={box} className="map" />
    </main>
  );
}