import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Building2Icon, CalendarCheck, CalendarClock, CalendarClockIcon, ChevronRight, MapPin, Phone, UserRound, Users, Wallet } from "lucide-react";
import { getDoctor } from "../api/services";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import BookingModal from "../components/BookingModal";
import { Avatar } from "../components/DoctorCard";
import { formatTime } from "../components/SlotPicker";

export default function DoctorProfile() {
  const { id } = useParams();
  const { data: d, loading, reload } = useFetch(() => getDoctor(id), [id]);
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  if (loading && !d) return <div className="skeleton" />;
  if (!d) return <p>Doctor not found.</p>;
  const stats = [[CalendarCheck, d.appointments, "Appointments"], [Users, d.patients, "Patients"], [CalendarClock, d.open_slots, "Open slots"]];
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center gap-5 rounded-3xl bg-teal-700 p-6 text-white">
        <Avatar name={d.name} />
        <div className="mr-auto">
          <h1 className="text-3xl font-extrabold">{d.name}</h1>
          <p>{d.specialty} · {d.qualification}</p>
        </div>
        <button className="rounded-lg bg-white px-5 py-3 font-bold text-teal-800 transition hover:scale-105 active:scale-95" onClick={() => (user ? setOpen(true) : navigate("/login", { state: { from: location } }))}>
          {user ? "Book appointment" : "Login to book"}
        </button>
      </header>
      <div className="grid gap-6 md:grid-cols-2">
        {/* About Doctor */}
        <section className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
          {/* Decorative accent */}
          <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-teal-50/80" />

          <div className="relative">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <UserRound size={21} strokeWidth={1.8} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  About Doctor
                </h2>
                <p className="text-xs text-slate-400">
                  Professional overview
                </p>
              </div>
            </div>

            <p className="text-sm leading-7 text-slate-600">
              {d.about}
            </p>

            {/* Experience & Fee */}
            <div className="my-5 grid grid-cols-2 gap-3">
              <div className="flex items-center justify-around rounded-xl border border-teal-500 bg-teal-100/50 p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm">
                  <BriefcaseBusiness size={32} />
                </div>
                <div>
                  <p className="text-2xl font-bold tracking-tight text-slate-800">
                    {d.experience_years}+
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Years Experience
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-around rounded-xl border border-teal-500 bg-teal-100/50 p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm">
                  <Wallet size={32} />
                </div>
                <div>
                  <p className="text-2xl font-bold tracking-tight text-slate-800">
                    ₹{d.fee}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Consultation Fee
                  </p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="mb-5 grid grid-cols-3 gap-3">
              {stats.map(([Icon, value, label]) => (
                <div
                  key={label}
                  className="rounded-xl border border-teal-500 bg-teal-100/50 p-3 text-center"
                >
                  <Icon className="mx-auto mb-1 text-teal-700" size={32} />
                  <b className="block text-xl font-bold text-slate-800">{value}</b>
                  <span className="text-xs font-medium text-slate-500">{label}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-teal-500 bg-teal-100/50 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-teal-700 shadow-sm">
                <CalendarClockIcon size={32} />
              </div>
              <div className="min-w-0 flex-1 px-4">
                <p className="text-xs font-medium text-teal-800">
                  Next Available Slot
                </p>
                <p className="mt-1 truncate text-sm font-bold text-slate-800">
                  {d.next_slot ? formatTime(d.next_slot) : "No open slots"}
                </p>
              </div>
              <ChevronRight size={18} className="shrink-0 text-teal-600" />
            </div>
          </div>
        </section>

        {/* Hospital Details */}
        <section className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-teal-50/80" />

          <div className="relative">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Building2Icon size={21} strokeWidth={1.8} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Hospital Information
                </h2>
                <p className="text-xs text-slate-400">
                  Practice location and contact
                </p>
              </div>
            </div>

            <div className="mb-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
                Practises At
              </p>
              <h3 className="text-xl font-bold leading-snug text-slate-800">
                {d.hospital.name}
              </h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <MapPin size={19} />
                </div>
                <div className="min-w-0 pt-0.5">
                  <p className="text-sm font-semibold text-slate-700">
                    Hospital Address
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {d.hospital.address}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Phone size={19} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-700">
                    Contact Number
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {d.hospital.phone}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <Link
                to={`/hospitals/${d.hospital.id}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-teal-800 hover:shadow-md"
              >
                View Hospital Details
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </div>
      {open && <BookingModal doctor={d} onClose={() => setOpen(false)} onDone={() => { setOpen(false); reload(); }} />}
    </div>
  );
}
