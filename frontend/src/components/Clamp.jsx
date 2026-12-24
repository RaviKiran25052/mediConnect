import { useState } from "react";

export default function Clamp({ label, text, limit = 60 }) {
  const [open, setOpen] = useState(false);
  const long = text.length > limit;
  return (
    <p className="break-words text-sm text-slate-500">
      {label}: {long && !open ? `${text.slice(0, limit).trim()}...` : text}
      {long && <button className="ml-1 font-semibold text-teal-700" onClick={() => setOpen(!open)}>{open ? "less" : "more"}</button>}
    </p>
  );
}
