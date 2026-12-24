import { Link } from "react-router-dom";
import { Building2, MapPin, Stethoscope } from "lucide-react";

export default function HospitalCard({ hospital: h, count }) {
  return (
    <div className="card group flex flex-col overflow-hidden !p-0 hover:-translate-y-1" data-aos="fade-up">
      <div className="relative bg-teal-700 p-5 text-white">
        <Building2 className="absolute -bottom-3 right-3 h-24 w-24 opacity-20 transition group-hover:scale-110" />
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs">{h.area}</span>
        <h3 className="mt-3 text-xl font-bold">{h.name}</h3>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="flex gap-2 text-sm text-slate-500"><MapPin size={16} className="shrink-0" />{h.address}</p>
        <div className="flex flex-wrap gap-2 text-xs font-semibold text-teal-800">
          <span className="flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1"><Stethoscope size={14} />{count} doctors</span>
          {h.distance_km != null && <span className="rounded-full bg-teal-50 px-3 py-1">{h.distance_km} km away</span>}
          {h.emergency && <span className="rounded-full bg-teal-700 px-3 py-1 text-white">24x7 Emergency</span>}
        </div>
        <Link to={`/hospitals/${h.id}`} className="btn mt-auto">View hospital</Link>
      </div>
    </div>
  );
}
