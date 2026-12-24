import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { bookSlot, getDoctors, getHospitals, getSlots, reverseGeocode, sendChat } from "../api/services";
import { useAuth } from "../context/AuthContext";
import Calendar from "./Calendar";
import { clock, formatTime } from "./SlotPicker";

const PLACES = [{ label: "Yeshwanthpur", lat: 13.028, lng: 77.5409 }, { label: "ITPL", lat: 12.9857, lng: 77.7367 }];
const HELLO = { text: "Hello! How can I help you today?" };

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([HELLO]);
  const [step, setStep] = useState({});
  const { user } = useAuth();
  const userRef = useRef(user);
  const end = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const bot = (message, next = {}) => { setMessages((m) => [...m, { text: message }]); setStep(next); };
  const reset = () => { setMessages([HELLO]); setStep({}); };
  useEffect(() => { if (userRef.current && !user) reset(); userRef.current = user; }, [user]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy, step, open]);

  async function run(label, action) {
    setMessages((m) => [...m, { text: label, mine: true }]);
    setBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 500));
      await action();
    } catch (e) { setMessages((m) => [...m, { text: `${e.message}. Please try again.` }]); }
    setBusy(false);
  }

  async function concern(message) {
    const history = messages.slice(-6).map((m) => ({ role: m.mine ? "user" : "assistant", content: m.text.slice(0, 1000) }));
    const a = await sendChat(message, history);
    if (a.emergency) return bot(a.reply);
    if (a.action === "appointments") return bot(a.reply, { options: [{ label: "Open My Appointments", go: async () => { setOpen(false); navigate("/appointments"); } }] });
    if (!a.specialty) return bot(a.reply, step);
    askPlace(a.specialty, message, `${a.reply} Where would you like to be treated?`);
  }

  function askPlace(specialty, reason, question) {
    const near = () => new Promise((ok, fail) => navigator.geolocation.getCurrentPosition(
      ({ coords }) => ok({ lat: coords.latitude, lng: coords.longitude }),
      () => fail(new Error("Could not get your location")), { timeout: 10000 }));
    bot(question, { options: [
      { label: "Near my location", go: async () => {
        const p = await near();
        const { address } = await reverseGeocode(p.lat, p.lng).catch(() => ({ address: "your location" }));
        await showDoctors(specialty, reason, { ...p, label: address });
      } },
      ...PLACES.map((p) => ({ label: p.label, go: () => showDoctors(specialty, reason, p) })),
    ] });
  }

  async function showDoctors(specialty, reason, place) {
    const [hospitals, doctors] = await Promise.all([getHospitals({ specialty, lat: place.lat, lng: place.lng }), getDoctors({ specialty })]);
    const found = hospitals.flatMap((h) => doctors.filter((d) => d.hospital.id === h.id).map((d) => ({ d, h })));
    if (!found.length) return askPlace(specialty, reason, `No ${specialty} doctor within 10 km of ${place.label}. Try another area.`);
    bot("Here are the doctors, nearest first. Who would you like to see?", { options: found.map(({ d, h }) => ({
      label: `${d.name} · ${h.name} · ${h.distance_km} km · ₹${d.fee}`, go: () => askDay(d, reason) })) });
  }

  async function askDay(doctor, reason) {
    const slots = await getSlots(doctor.id);
    if (!slots.length) return bot("This doctor has no open slots. Tell me your concern to search again.");
    const days = [...new Set(slots.map((s) => s.start_time.slice(0, 10)))];
    bot("Pick a date.", { days, onDay: (day) => run(day, async () => bot("Choose a time.", { grid: true, options: [
      ...slots.filter((s) => s.start_time.startsWith(day)).map((s) => ({ label: clock(s.start_time), go: () => confirm(doctor, reason, s) })),
      { label: "Change date", go: () => askDay(doctor, reason) },
    ] })) });
  }

  function confirm(doctor, reason, slot) {
    const book = async () => {
      if (!userRef.current) {
        bot("Please log in, then reopen this chat and tap Confirm.", { options });
        setOpen(false);
        return navigate("/login", { state: { from: location } });
      }
      try { await bookSlot({ slot_id: slot.id, reason: reason.slice(0, 500) }); }
      catch (e) { bot(e.message); return askDay(doctor, reason); }
      bot(`Booked! ${doctor.name}, ${formatTime(slot.start_time)}.`, { options: [{ label: "View my appointments", go: async () => { setOpen(false); navigate("/appointments"); } }] });
    };
    const options = [{ label: "Confirm booking", go: book }, { label: "Pick another time", go: () => askDay(doctor, reason) }];
    bot(`Confirm ${doctor.name} at ${doctor.hospital.name}, ${formatTime(slot.start_time)}, fee ₹${doctor.fee}?`, { options });
  }

  function send(e) {
    e.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    setText("");
    const match = message.length > 2 && step.options?.find((o) => o.label.toLowerCase().startsWith(message.toLowerCase()));
    run(message, match ? match.go : () => concern(message));
  }

  if (!open) return <button onClick={() => setOpen(true)} className="btn fixed bottom-4 right-4 z-30 !rounded-full !p-4" aria-label="Open booking assistant"><MessageCircle /></button>;
  return (
    <div className="fixed bottom-4 right-4 z-30 flex h-[32rem] max-h-[80vh] w-96 max-w-[92vw] flex-col overflow-hidden rounded-2xl border border-teal-200 bg-white shadow-2xl">
      <div className="flex items-center gap-3 bg-teal-800 p-3 font-semibold text-white">
        <span className="mr-auto">Booking assistant</span>
        <button onClick={reset} disabled={busy} aria-label="Start over"><RotateCcw size={18} /></button>
        <button onClick={() => setOpen(false)} aria-label="Close"><X /></button>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
        {messages.map((m, i) => <p key={i} className={`w-fit max-w-[85%] rounded-xl px-3 py-2 ${m.mine ? "ml-auto bg-teal-700 text-white" : "bg-teal-50"}`}>{m.text}</p>)}
        {busy ? (
          <div className="flex w-fit gap-1 rounded-xl bg-teal-50 p-3" aria-label="Assistant is typing">
            {[0, 150, 300].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-teal-700" style={{ animationDelay: `${d}ms` }} />)}
          </div>
        ) : (
          <>
            {step.days && <Calendar available={step.days} onSelect={step.onDay} />}
            <div className={step.grid ? "grid grid-cols-3 gap-2" : "flex flex-col gap-2"}>
              {step.options?.map((o) => <button key={o.label} className="chip text-left" onClick={() => run(o.label, o.go)}>{o.label}</button>)}
            </div>
          </>
        )}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t p-2">
        <input className="input" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder="Type here, e.g. knee pain" />
        <button className="btn !px-3" disabled={busy} aria-label="Send"><Send size={18} /></button>
      </form>
    </div>
  );
}
