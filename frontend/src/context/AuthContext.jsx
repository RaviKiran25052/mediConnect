import { createContext, useContext, useEffect, useState } from "react";
import { getMe } from "../api/services";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("token"));
  const signIn = ({ access_token, user }) => { localStorage.setItem("token", access_token); setUser(user); };
  const signOut = () => { localStorage.removeItem("token"); setUser(null); };

  useEffect(() => {
    window.addEventListener("logout", signOut);
    if (loading) getMe().then(setUser).catch(() => {}).finally(() => setLoading(false));
    return () => window.removeEventListener("logout", signOut);
  }, []);

  return <AuthContext.Provider value={{ user, loading, signIn, signOut }}>{children}</AuthContext.Provider>;
}
