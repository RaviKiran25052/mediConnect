export default function Toolbar({ q, setQ, sort, setSort, sorts, placeholder, children }) {
  return (
    <div className="card flex flex-col gap-3 md:flex-row">
      <input className="input" type="search" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} />
      {children}
      <select className="input md:w-60" aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
        {sorts.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </select>
    </div>
  );
}
