import { Link } from "react-router-dom";

export const Avatar = ({ name }) => (
  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-4 border-teal-100 bg-teal-700 text-lg font-bold text-white">
    {name.replace("Dr. ", "").split(" ").map((w) => w[0]).join("")}
  </div>
);

export default function DoctorCard({ doctor: d }) {
  return (
    <div className="card flex flex-col gap-3 hover:-translate-y-1" data-aos="fade-up">
      <div className="flex items-center gap-3">
        <Avatar name={d.name} />
        <div><h3 className="font-bold">{d.name}</h3><span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-800">{d.specialty}</span></div>
      </div>
      <p className="text-sm text-slate-500">{d.hospital.name}</p>
      <div className="grid grid-cols-2 rounded-xl bg-teal-50 p-2 text-center text-xs text-slate-500">
        <p><b className="block text-base text-teal-800">{d.experience_years} yrs</b>Experience</p>
        <p><b className="block text-base text-teal-800">₹{d.fee}</b>Consultation</p>
      </div>
      <Link to={`/doctors/${d.id}`} className="btn mt-auto">Profile & book</Link>
    </div>
  );
}
