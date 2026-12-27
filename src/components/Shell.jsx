import { useState } from "react";
import {
  ArrowUpRight,
  CirclePlus,
  Compass,
  LogOut,
  Orbit,
  UsersRound,
} from "lucide-react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "../auth/AuthProvider.jsx";
import { Avatar } from "./Avatar.jsx";

export function Shell() {
  const { user, checking, signOut, sessionError, retrySession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const authPage = ["/login", "/signup"].includes(location.pathname);

  async function exit() {
    setSigningOut(true);
    setError("");
    try {
      await signOut();
      navigate("/");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" to="/" aria-label="Commons home">
            <span className="brand-icon">
              <Orbit size={23} aria-hidden="true" />
            </span>
            Commons
          </Link>
          <nav className="top-actions" aria-label="Account">
            {user ? (
              <>
                <span className="top-profile">
                  <Avatar name={user.username} small />
                  <span>{user.username}</span>
                </span>
                <button
                  className="button secondary icon-only"
                  onClick={exit}
                  disabled={signingOut}
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <LogOut size={17} aria-hidden="true" />
                </button>
              </>
            ) : (
              !checking && (
                <>
                  <Link className="button quiet" to="/login">
                    Sign in
                  </Link>
                  <Link className="button primary" to="/signup">
                    Join Commons <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </>
              )
            )}
          </nav>
        </div>
      </header>

      {(sessionError || error) && (
        <div className="site-alert" role="alert">
          {sessionError || error}
          {sessionError && (
            <button className="button quiet" onClick={retrySession}>
              Retry
            </button>
          )}
        </div>
      )}

      <div className={`layout${authPage ? " auth-layout" : ""}`}>
        {!authPage && (
          <aside className="sidebar">
            <nav className="side-nav" aria-label="Community">
              <NavLink to="/" end>
                <Compass size={19} aria-hidden="true" /> Feed
              </NavLink>
              <NavLink to="/compose">
                <CirclePlus size={19} aria-hidden="true" /> New post
              </NavLink>
            </nav>
            <div className="sidebar-note">
              <UsersRound size={19} aria-hidden="true" />
              <p>
                {user
                  ? "Posts and comments are visible to everyone."
                  : "Everyone can read the feed. Sign in to share a post or join a conversation."}
              </p>
            </div>
          </aside>
        )}
        <main id="main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </>
  );
}
