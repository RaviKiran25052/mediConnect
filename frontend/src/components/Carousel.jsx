import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bot, CalendarCheck, ChevronLeft, ChevronRight, HeartPulse } from "lucide-react";

const SLIDES = [
  { title: "Care close to you", text: "Compare hospitals near Yeshwanthpur and ITPL.", to: "/hospitals", cta: "Explore hospitals", Icon: HeartPulse, bg: "bg-teal-700" },
  { title: "Book in seconds", text: "Pick a doctor, a day and a time.", to: "/doctors", cta: "Find a doctor", Icon: CalendarCheck, bg: "bg-teal-700" },
  { title: "Not sure whom to see?", text: "Ask the assistant at the bottom right.", to: "/doctors", cta: "Browse specialists", Icon: Bot, bg: "bg-teal-700" },
];

export default function Carousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (n) => setI((n + SLIDES.length) % SLIDES.length);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => go(i + 1), 4500);
    return () => clearTimeout(t);
  }, [i, paused]);
  return (
    <div className="relative overflow-hidden rounded-3xl shadow-xl" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="flex transition-transform duration-700" style={{ transform: `translateX(-${i * 100}%)` }}>
        {SLIDES.map(({ title, text, to, cta, Icon, bg }, n) => (
          <div key={title} inert={n === i ? undefined : ""} className={`relative min-w-full ${bg} px-12 py-16 text-white`}>
            <Icon className="absolute -right-6 -top-6 h-56 w-56 animate-pulse opacity-20" />
            <h2 className="text-3xl font-extrabold md:text-5xl">{title}</h2>
            <p className="my-4 text-lg">{text}</p>
            <Link to={to} className="inline-block rounded-xl bg-white px-5 py-2.5 font-semibold text-teal-700 transition hover:scale-105 active:scale-95">{cta}</Link>
          </div>
        ))}
      </div>
      <button onClick={() => go(i - 1)} aria-label="Previous" className="absolute left-2 top-1/2 text-white"><ChevronLeft /></button>
      <button onClick={() => go(i + 1)} aria-label="Next" className="absolute right-2 top-1/2 text-white"><ChevronRight /></button>
      <div className="absolute bottom-4 left-12 flex gap-2">
        {SLIDES.map((s, n) => <button key={s.title} aria-label={s.title} onClick={() => go(n)} className={`h-2 rounded-full bg-white transition-all ${n === i ? "w-8" : "w-2 opacity-50"}`} />)}
      </div>
    </div>
  );
}
