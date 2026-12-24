import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getDoctors, getHospitals } from "../api/services";
import useFetch from "../hooks/useFetch";
import HospitalCard from "../components/HospitalCard";
import LocationSearch from "../components/LocationSearch";
import Toolbar from "../components/Toolbar";

export default function Hospitals() {
  const [params] = useSearchParams();
  const specialty = params.get("specialty") || "";
  const [place, setPlace] = useState(null);
  const [q, setQ] = useState(params.get("q") || "");
  const [sort, setSort] = useState("near");
  const list = useFetch(() => getHospitals({ specialty, lat: place?.lat, lng: place?.lng }), [specialty, place]);
  const doctors = useFetch(getDoctors).data || [];
  const of = (h) => doctors.filter((d) => d.hospital.id === h.id);
  const term = q.trim().toLowerCase();
  const by = {
    near: (a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0) || a.name.localeCompare(b.name),
    az: (a, b) => a.name.localeCompare(b.name),
    za: (a, b) => b.name.localeCompare(a.name),
    doctors: (a, b) => of(b).length - of(a).length,
  };
  const shown = (list.data || []).filter((h) => h.name.toLowerCase().includes(term)).sort(by[sort]);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-extrabold">{specialty ? `${specialty} hospitals` : "Hospitals"}</h1>
      <LocationSearch value={place} onSelect={(p) => { setPlace(p); if (!p) setSort("near"); }} />
      <Toolbar q={q} setQ={setQ} sort={sort} setSort={setSort} placeholder="Search hospital name"
        sorts={[["near", place ? "Nearest first" : "Default"], ["az", "Name A–Z"], ["za", "Name Z–A"], ["doctors", "Most doctors"]]} />
      <div className="grid gap-4 md:grid-cols-2">
        {list.loading ? [1, 2].map((n) => <div key={n} className="skeleton" />) : shown.map((h) => <HospitalCard key={h.id} hospital={h} count={of(h).length} />)}
      </div>
      {!list.loading && !shown.length && <p>No hospitals found.</p>}
    </div>
  );
}
