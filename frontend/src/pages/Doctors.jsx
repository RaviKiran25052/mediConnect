import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getDoctors } from "../api/services";
import useFetch from "../hooks/useFetch";
import DoctorCard from "../components/DoctorCard";
import Toolbar from "../components/Toolbar";

const BY = {
  exp: (a, b) => b.experience_years - a.experience_years,
  low: (a, b) => a.fee - b.fee,
  high: (a, b) => b.fee - a.fee,
  az: (a, b) => a.name.localeCompare(b.name),
};

export default function Doctors() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [specialty, setSpecialty] = useState(params.get("specialty") || "");
  const [sort, setSort] = useState("exp");
  const { data, loading } = useFetch(getDoctors);
  const term = q.trim().toLowerCase();
  const shown = (data || [])
    .filter((d) => (!specialty || d.specialty === specialty) && d.name.toLowerCase().includes(term))
    .sort(BY[sort]);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-extrabold">Doctors</h1>
      <Toolbar q={q} setQ={setQ} sort={sort} setSort={setSort} placeholder="Search doctor name"
        sorts={[["exp", "Most experienced"], ["low", "Fee: low to high"], ["high", "Fee: high to low"], ["az", "Name A–Z"]]}>
        <select className="input md:w-60" aria-label="Specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
          <option value="">All specialties</option>
          {[...new Set((data || []).map((d) => d.specialty))].sort().map((s) => <option key={s}>{s}</option>)}
        </select>
      </Toolbar>
      <div className="grid gap-4 md:grid-cols-3">
        {loading ? [1, 2, 3].map((n) => <div key={n} className="skeleton" />) : shown.map((d) => <DoctorCard key={d.id} doctor={d} />)}
      </div>
      {!loading && !shown.length && <p>No doctors found.</p>}
    </div>
  );
}
