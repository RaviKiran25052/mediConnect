import { useParams } from "react-router-dom";
import { CheckCircle2, MapPin, Phone } from "lucide-react";
import { getDoctors, getHospital } from "../api/services";
import useFetch from "../hooks/useFetch";
import DoctorCard from "../components/DoctorCard";

export default function HospitalDetail() {
  const { id } = useParams();
  const { data: h, loading } = useFetch(() => getHospital(id), [id]);
  const doctors = useFetch(() => getDoctors({ hospital_id: id }), [id]).data || [];
  if (loading) return <div className="skeleton" />;
  if (!h) return <p>Hospital not found.</p>;
  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-teal-700 p-8 text-white">
        <h1 className="text-3xl font-extrabold">{h.name}</h1>
        <p className="mt-2 flex gap-2"><MapPin />{h.address}</p>
        <p className="flex gap-2"><Phone />{h.phone}</p>
      </header>
      <section className="card"><h2 className="text-xl font-bold">About</h2><p>{h.about}</p></section>
      <h2 className="text-xl font-bold">Facilities</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {h.facilities.map((f) => <div key={f} className="card flex items-center gap-2" data-aos="zoom-in"><CheckCircle2 className="shrink-0 text-teal-500" />{f}</div>)}
      </div>
      <h2 className="text-xl font-bold">Available doctors</h2>
      <div className="grid gap-4 md:grid-cols-3">{doctors.map((d) => <DoctorCard key={d.id} doctor={d} />)}</div>
    </div>
  );
}
