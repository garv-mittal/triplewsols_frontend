import { useState } from "react";
import { ArrowRight, Orbit } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth/AuthProvider.jsx";

export function AuthPage({ mode }) {
  const signup = mode === "signup";
  const { user, checking, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const from = location.state?.from === "/compose" ? "/compose" : "/";
  if (user) return <Navigate to={from} replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      if (signup) {
        await api("/auth/signup", { method: "POST", body: fields });
        navigate("/login", {
          replace: true,
          state: { from, created: true, email: fields.email },
        });
      } else {
        await signIn(fields);
        navigate(from, { replace: true });
      }
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <span className="brand-icon auth-icon">
        <Orbit size={24} aria-hidden="true" />
      </span>
      <h1>{signup ? "Join Commons" : "Welcome back"}</h1>
      <p className="muted">
        {signup
          ? "Create an account to post, like and comment."
          : "Sign in to your Commons account."}
      </p>
      <form className="auth-form" onSubmit={submit}>
        {!signup && location.state?.created && (
          <p className="notice" role="status">
            Your account is ready. Sign in to get started.
          </p>
        )}
        {signup && (
          <label>
            Username
            <input
              name="username"
              autoComplete="username"
              required
              pattern="[A-Za-z0-9_]{3,24}"
              maxLength={24}
              aria-describedby="username-help"
            />
            <small id="username-help">
              3–24 letters, numbers or underscores.
            </small>
          </label>
        )}
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            defaultValue={location.state?.email || ""}
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            required
            minLength={12}
            maxLength={128}
            aria-describedby={signup ? "password-help" : undefined}
          />
          {signup && (
            <small id="password-help">Use at least 12 characters.</small>
          )}
        </label>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button
          className="button primary auth-submit"
          disabled={busy || checking}
        >
          {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}{" "}
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </form>
      <p className="auth-switch">
        {signup ? "Already a member?" : "New to Commons?"}{" "}
        <Link to={signup ? "/login" : "/signup"} state={{ from }}>
          {signup ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}
