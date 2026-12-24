import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function Calendar({ available, onSelect }) {
  const today = key(new Date());
  const first = new Date(`${available[0] || today}T00:00`);
  const [month, setMonth] = useState(new Date(first.getFullYear(), first.getMonth(), 1));
  const y = month.getFullYear(), m = month.getMonth();
  const move = (n) => setMonth(new Date(y, m + n, 1));
  return (
    <div className="rounded-xl border border-teal-200 bg-white p-3">
      <div className="flex items-center justify-between font-semibold">
        <button type="button" aria-label="Previous month" disabled={key(month) <= today} onClick={() => move(-1)} className="disabled:opacity-20"><ChevronLeft /></button>
        {month.toLocaleString("en-IN", { month: "long", year: "numeric" })}
        <button type="button" aria-label="Next month" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-sm">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <span key={d} className="text-slate-400">{d}</span>)}
        {Array.from({ length: month.getDay() }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
          const day = key(new Date(y, m, i + 1));
          const off = day < today || !available.includes(day);
          return (
            <button type="button" key={day} disabled={off} onClick={() => onSelect(day)} className={`rounded-lg py-1.5 ${off ? "text-slate-300" : "bg-teal-50 font-semibold text-teal-800 hover:bg-teal-700 hover:text-white"}`}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
