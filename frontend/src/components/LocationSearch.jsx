import { useState } from "react";
import { LocateFixed, Search, X } from "lucide-react";
import { toast } from "react-toastify";
import Button from "./Button";
import { reverseGeocode, searchAddress } from "../api/services";

// const PRESETS = [
//   { address: "Yeshwanthpur", lat: 13.028, lng: 77.5409 },
//   { address: "ITPL", lat: 12.9857, lng: 77.7367 },
// ];

export default function LocationSearch({ value, onSelect }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const pick = (place) => { setResults([]); onSelect(place); };

  async function search(e) {
    e.preventDefault();
    setBusy(true);
    onSelect(null);
    try {
      const data = await searchAddress(q);
      setResults(data);
      if (!data.length) toast.info("No matching address");
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  }

  function locate() {
    if (!navigator.geolocation) return toast.error("Location not supported");
    return new Promise((done) => navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      const { latitude: lat, longitude: lng } = coords;
      const place = await reverseGeocode(lat, lng).catch(() => ({ lat, lng, address: "My location" }));
      pick(place);
      done();
    }, () => { toast.error("Could not get your location"); done(); }, { timeout: 10000 }));
  }

  return (
    <div className="space-y-2">
      <form onSubmit={search} className="flex gap-2">
        <div className="relative flex items-center flex-1">
          <input
            className="input w-full pr-10"
            placeholder="Enter area or address"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            required
            minLength={3}
          />
          {q && (
            <button
              type="button"
              onClick={() => { setQ(""); setResults([]); onSelect(null); }}
              aria-label="Clear search"
              className="absolute right-3 flex items-center justify-center text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <Button loading={busy} aria-label="Search address"><Search size={18} /></Button>
        <Button type="button" onClick={locate} aria-label="Use my location"><LocateFixed size={18} /></Button>
      </form>
      {/* <div className="flex gap-2">
        {PRESETS.map((p) => <button key={p.address} onClick={() => pick(p)} className="rounded-full border px-3 py-1 text-sm">{p.address}</button>)}
      </div> */}
      {value && (
        <button onClick={() => { setQ(""); setResults([]); onSelect(null); }} className="chip chip-on flex items-center gap-2 text-left">
          Within 10 km of {value.name} <X size={16} className="shrink-0" aria-label="Remove location" />
        </button>
      )}
      {results.map((r) => <button key={r.address} onClick={() => pick(r)} className="card block w-full text-left text-sm">{r.address}</button>)}
    </div>
  );
}
