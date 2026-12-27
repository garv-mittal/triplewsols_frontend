import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api.js";

const AuthContext = createContext(null);
const sessionKey = "commons.session";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(sessionKey));
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(token));
  const [sessionError, setSessionError] = useState("");
  const [attempt, setAttempt] = useState(0);

  function forget() {
    sessionStorage.removeItem(sessionKey);
    setToken(null);
    setUser(null);
    setChecking(false);
    setSessionError("");
  }

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    api("/auth/me", { token, signal: controller.signal })
      .then((data) => {
        setUser(data.user);
        setChecking(false);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.status === 401) forget();
        else {
          setChecking(false);
          setSessionError("Your session could not be checked.");
        }
      });
    return () => controller.abort();
  }, [token, attempt]);

  async function signIn(fields) {
    const result = await api("/auth/login", { method: "POST", body: fields });
    sessionStorage.setItem(sessionKey, result.token);
    setUser(result.user);
    setToken(result.token);
    setSessionError("");
  }

  async function signOut() {
    try {
      if (token) await api("/auth/logout", { method: "POST", token });
    } catch (error) {
      if (error.status !== 401) throw error;
    }
    forget();
  }

  async function request(path, options = {}) {
    try {
      return await api(path, { ...options, token: user ? token : undefined });
    } catch (error) {
      if (user && error.status === 401) forget();
      throw error;
    }
  }

  function retrySession() {
    setChecking(true);
    setSessionError("");
    setAttempt((value) => value + 1);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        checking,
        sessionError,
        retrySession,
        signIn,
        signOut,
        request,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
