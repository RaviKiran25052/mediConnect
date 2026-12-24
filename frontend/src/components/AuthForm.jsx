import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "./Button";
import { useAuth } from "../context/AuthContext";

export default function AuthForm({ title, fields, submit, children }) {
  const [values, setValues] = useState({});
  const [busy, setBusy] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try { signIn(await submit(values)); navigate(from || "/hospitals", { replace: true }); }
    catch (err) { toast.error(err.message); }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="card mx-auto max-w-sm space-y-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      {fields.map(([name, type, label, extra]) => (
        <input key={name} className="input" type={type} placeholder={label} required {...extra} onChange={(e) => setValues({ ...values, [name]: e.target.value })} />
      ))}
      <Button className="btn w-full" loading={busy}>{title}</Button>
      {children}
    </form>
  );
}
