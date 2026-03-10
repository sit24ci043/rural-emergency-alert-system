import { createContext, useContext, useState } from "react";
import type { UserRole } from "../backend.d";

interface AuthContextType {
  isLoggedIn: boolean;
  token: string | null;
  role: UserRole | null;
  userName: string;
  userEmail: string;
  setAuth: (token: string, role: UserRole, name: string, email: string) => void;
  logout: () => void;
}

function loadAuth(): {
  token: string | null;
  role: UserRole | null;
  name: string;
  email: string;
} {
  try {
    const stored = localStorage.getItem("reras_auth");
    if (!stored) return { token: null, role: null, name: "", email: "" };
    return JSON.parse(stored);
  } catch {
    return { token: null, role: null, name: "", email: "" };
  }
}

const AuthContext = createContext<AuthContextType>({
  isLoggedIn: false,
  token: null,
  role: null,
  userName: "",
  userEmail: "",
  setAuth: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const init = loadAuth();
  const [token, setToken] = useState<string | null>(init.token);
  const [role, setRole] = useState<UserRole | null>(init.role);
  const [userName, setUserName] = useState(init.name);
  const [userEmail, setUserEmail] = useState(init.email);

  const setAuth = (tok: string, r: UserRole, name: string, email: string) => {
    setToken(tok);
    setRole(r);
    setUserName(name);
    setUserEmail(email);
    localStorage.setItem(
      "reras_auth",
      JSON.stringify({ token: tok, role: r, name, email }),
    );
  };

  const logout = () => {
    setToken(null);
    setRole(null);
    setUserName("");
    setUserEmail("");
    localStorage.removeItem("reras_auth");
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: !!token,
        token,
        role,
        userName,
        userEmail,
        setAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
