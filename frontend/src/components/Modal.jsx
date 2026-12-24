export default function Modal({ title, onClose, children }) {
  return (
    <div className="modal-bg fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" onClick={onClose} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="modal-box max-h-[90vh] w-full max-w-md overflow-y-auto space-y-4 rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-bold text-teal-800">{title}</h2>
        {children}
      </div>
    </div>
  );
}
