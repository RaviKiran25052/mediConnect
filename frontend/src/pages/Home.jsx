import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAppointments, getDoctors, getHospitals } from "../api/services";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import Carousel from "../components/Carousel";
import DoctorCard from "../components/DoctorCard";
import { formatTime } from "../components/SlotPicker";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [type, setType] = useState("doctors");
  const doctors = useFetch(getDoctors).data || [];
  const hospitals = useFetch(getHospitals).data || [];
  const mine = useFetch(() => (user ? getAppointments() : Promise.resolve([])), [user]).data || [];
  const next = mine.filter((a) => a.status === "booked" && new Date(a.start_time) > new Date())
    .sort((a, b) => a.start_time.localeCompare(b.start_time))[0];
  const specialties = [...new Set(doctors.map((d) => d.specialty))];

  return (
    <div className="space-y-8">
      <Carousel />
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); navigate(`/${type}?q=${encodeURIComponent(q)}`); }}>
        <select className="input !w-36" aria-label="Search for" value={type} onChange={(e) => setType(e.target.value)}><option value="doctors">Doctors</option><option value="hospitals">Hospitals</option></select>
        <input className="input" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn">Search</button>
      </form>
      {next && <Link to="/appointments" className="card block border-l-4 border-l-teal-500">Hi {user.name}, your next visit: <b>{next.doctor.name}</b>, {formatTime(next.start_time)}</Link>}
      <div className="grid grid-cols-3 gap-3 text-center">
        {[["Hospitals", hospitals.length, "/hospitals"], ["Doctors", doctors.length, "/doctors"], ["Specialties", specialties.length, "/doctors"]].map(([label, n, to]) => (
          <Link key={label} to={to} className="card hover:-translate-y-1"><b className="block text-3xl text-teal-600">{n}</b>{label}</Link>
        ))}
      </div>
      <h2 className="text-2xl font-bold">What do you need help with?</h2>
      <div className="flex flex-wrap gap-2">{specialties.map((s) => <Link key={s} className="chip" to={`/doctors?specialty=${encodeURIComponent(s)}`}>{s}</Link>)}</div>
      <h2 className="text-2xl font-bold">Most experienced doctors</h2>
      <div className="grid gap-4 md:grid-cols-3">{[...doctors].sort((a, b) => b.experience_years - a.experience_years).slice(0, 3).map((d) => <DoctorCard key={d.id} doctor={d} />)}</div>
    </div>
  );
}
