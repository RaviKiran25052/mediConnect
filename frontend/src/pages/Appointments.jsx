import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Clock, MapPin } from "lucide-react";
import { cancelAppointment, getAppointments } from "../api/services";
import useFetch from "../hooks/useFetch";
import Button from "../components/Button";
import Modal from "../components/Modal";
import BookingModal from "../components/BookingModal";
import Clamp from "../components/Clamp";
import { clock, fmt } from "../components/SlotPicker";

export default function Appointments() {
  const { data, loading, reload } = useFetch(getAppointments);
  const [tab, setTab] = useState("Upcoming");
  const [target, setTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [booking, setBooking] = useState(null);
  const groups = { Upcoming: [], Past: [], Cancelled: [] };
  (data || []).forEach((a) => groups[a.status === "cancelled" ? "Cancelled" : new Date(a.start_time) > new Date() ? "Upcoming" : "Past"].push(a));
  groups.Upcoming.sort((a, b) => a.start_time.localeCompare(b.start_time));
  const close = () => { setTarget(null); setReason(""); };

  async function cancel() {
    try { await cancelAppointment(target.id, reason.trim()); toast.success("Appointment cancelled"); close(); reload(); }
    catch (e) { toast.error(e.message); }
  }

  if (loading && !data) return <div className="skeleton" />;
  return (
    <div className="space-y-5">
      <header className="rounded-3xl bg-teal-700 p-6 text-white">
        <h1 className="text-3xl font-extrabold">My appointments</h1>
        <p>{groups.Upcoming.length} upcoming visit(s)</p>
      </header>
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(groups).map(([name, items]) => <button key={name} onClick={() => setTab(name)} className={`chip font-semibold ${tab === name ? "chip-on" : ""}`}>{name} ({items.length})</button>)}
      </div>
      {!groups[tab].length && <div className="card text-center">Nothing here yet. <Link to="/doctors" className="font-semibold text-teal-700">Find a doctor</Link></div>}
      <div className="grid items-start gap-4 md:grid-cols-3">
      {groups[tab].map((a) => (
        <div key={a.id} className="card flex h-full gap-4 !p-0" data-aos="fade-up">
          <div className="flex w-24 shrink-0 flex-col items-center justify-center rounded-l-2xl bg-teal-700 p-3 text-white">
            <span className="text-sm">{fmt(a.start_time, { month: "short" })}</span>
            <b className="text-3xl">{fmt(a.start_time, { day: "numeric" })}</b>
            <span className="text-sm">{fmt(a.start_time, { weekday: "short" })}</span>
          </div>
          <div className="min-w-0 flex-1 space-y-1 py-4 pr-4">
            <h3 className="text-lg font-bold">{a.doctor.name}</h3>
            <p className="text-sm font-semibold text-teal-700">{a.doctor.specialty}</p>
            <p className="flex items-center gap-2 text-sm"><Clock size={14} />{clock(a.start_time)}</p>
            <p className="flex items-center gap-2 text-sm"><MapPin size={14} />{a.doctor.hospital.name}</p>
            {a.reason && <Clamp label="Visit reason" text={a.reason} />}
            {a.cancel_reason && <Clamp label="Cancelled because" text={a.cancel_reason} />}
            <div className="flex flex-wrap gap-2 pt-2">
              {tab === "Upcoming" ? (
                <>
                  <button className="btn !py-1.5 text-sm" onClick={() => setBooking({ doctor: a.doctor, appointmentId: a.id })}>Reschedule</button>
                  <button className="btn-light !py-1 text-sm" onClick={() => setTarget(a)}>Cancel</button>
                </>
              ) : <button className="btn-light !py-1 text-sm" onClick={() => setBooking({ doctor: a.doctor })}>Book again</button>}
            </div>
          </div>
        </div>
      ))}
      </div>
      {booking && <BookingModal {...booking} onClose={() => setBooking(null)} onDone={() => { setBooking(null); setTab("Upcoming"); reload(); }} />}
      {target && (
        <Modal title="Cancel appointment?" onClose={close}>
          <p className="text-sm">{target.doctor.name}, {fmt(target.start_time, { day: "numeric", month: "short" })} at {clock(target.start_time)}</p>
          <textarea autoFocus className="input" rows={3} maxLength={500} placeholder="Reason for cancellation (required)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="flex justify-end gap-2">
            <button className="btn-light" onClick={close}>Keep it</button>
            <Button onClick={cancel} disabled={reason.trim().length < 3}>Confirm cancel</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
