import { createContext, useContext, useEffect, useState } from "react";
import api from "./api.js";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMe = async () => {
    const token = localStorage.getItem("dab_token");
    if (!token) { setUser(null); setLoading(false); return; }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch {
      localStorage.removeItem("dab_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadMe(); }, []);

  // Logs the user in and stores the JWT.
  const signIn = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("dab_token", data.token);
    setUser(data);
    return data;
  };

  // Creates the account on the server.
  // IMPORTANT: this does NOT log the user in — they must call signIn next.
  const signUp = async (fullName, email, password, role) => {
    const { data } = await api.post("/auth/register", { fullName, email, password, role });
    return data;
  };

  const signOut = () => {
    localStorage.removeItem("dab_token");
    setUser(null);
  };

  const roles = user ? [user.role] : [];

  return (
    <AuthCtx.Provider value={{ user, loading, roles, signIn, signUp, signOut }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
