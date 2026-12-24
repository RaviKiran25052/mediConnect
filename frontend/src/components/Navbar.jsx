import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { HeartPulse } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Modal from "./Modal";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const [confirm, setConfirm] = useState(false);
  const navigate = useNavigate();
  const cls = ({ isActive }) => `rounded-lg px-3 py-1.5 ${isActive ? "bg-white font-semibold text-teal-800" : "text-white hover:bg-white/10"}`;
  return (
    <>
      <nav className="sticky top-0 z-20 bg-teal-800 shadow-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 p-3">
          <Link to="/" className="mr-auto flex items-center gap-2 text-xl font-bold text-white"><HeartPulse /> MediConnect</Link>
          <NavLink to="/hospitals" className={cls}>Hospitals</NavLink>
          <NavLink to="/doctors" className={cls}>Doctors</NavLink>
          {user ? (
            <>
              <NavLink to="/appointments" className={cls}>My Appointments</NavLink>
              <button onClick={() => setConfirm(true)} className="px-3 py-1.5 text-white">Logout</button>
            </>
          ) : <NavLink to="/login" className={cls}>Login</NavLink>}
        </div>
      </nav>
      {confirm && (
        <Modal title="Log out?" onClose={() => setConfirm(false)}>
          <p>Are you sure you want to log out?</p>
          <div className="flex justify-end gap-2">
            <button autoFocus className="btn-light" onClick={() => setConfirm(false)}>Stay</button>
            <button className="btn" onClick={() => { setConfirm(false); navigate("/"); signOut(); }}>Log out</button>
          </div>
        </Modal>
      )}
    </>
  );
}
