import { useState } from "react";
import { CalendarDays } from "lucide-react";
import Calendar from "./Calendar";

export const fmt = (s, o) => new Date(s).toLocaleString("en-IN", o);
export const formatTime = (s) => fmt(s, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const clock = (s) => fmt(s, { hour: "numeric", minute: "2-digit" });

export default function SlotPicker({ slots, selected, onSelect }) {
  const days = [...new Set(slots.map((s) => s.start_time.slice(0, 10)))];
  const [day, setDay] = useState(null);
  const [open, setOpen] = useState(false);
  if (!slots.length) return <p>No open slots.</p>;
  const active = days.includes(day) ? day : null;
  return (
    <div className="space-y-3">
      <button type="button" className="btn-light w-full" onClick={() => setOpen(!open)}>
        <CalendarDays size={18} />{active ? fmt(`${active}T00:00`, { weekday: "long", day: "numeric", month: "long" }) : "Select a date"}
      </button>
      {open && <Calendar available={days} onSelect={(d) => { setDay(d); setOpen(false); onSelect(null); }} />}
      {active && !open && (
        <div className="grid grid-cols-3 gap-2">
          {slots.filter((s) => s.start_time.startsWith(active)).map((s) => (
            <button key={s.id} onClick={() => onSelect(s.id)} className={`chip ${selected === s.id ? "chip-on" : ""}`}>{clock(s.start_time)}</button>
          ))}
        </div>
      )}
    </div>
  );
}
