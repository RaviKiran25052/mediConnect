import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function Button({ onClick, loading, disabled, children, className = "btn", ...props }) {
  const [busy, setBusy] = useState(false);
  const spinning = loading || busy;
  async function click(e) {
    setBusy(true);
    try { await onClick?.(e); } finally { setBusy(false); }
  }
  return (
    <button {...props} className={className} onClick={onClick && click} disabled={disabled || spinning} aria-busy={spinning}>
      {spinning && <Loader2 size={18} className="animate-spin" />}{children}
    </button>
  );
}
