import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "./auth/AuthProvider.jsx";
import { Shell } from "./components/Shell.jsx";
import { Composer } from "./components/Composer.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";
import { FeedPage } from "./pages/FeedPage.jsx";

function ComposePage() {
  const { user, checking, sessionError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  if (checking)
    return (
      <p className="status-card" role="status">
        Checking your session…
      </p>
    );
  if (sessionError && !user)
    return (
      <p className="status-card">Retry the session check to write a post.</p>
    );
  if (!user)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <section>
      <Link className="back-link" to="/">
        ← Back to feed
      </Link>
      <h1>New post</h1>
      <Composer
        onPublished={() => navigate("/", { replace: true })}
        autoFocus
      />
    </section>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<FeedPage />} />
        <Route path="login" element={<AuthPage key="login" mode="login" />} />
        <Route
          path="signup"
          element={<AuthPage key="signup" mode="signup" />}
        />
        <Route path="compose" element={<ComposePage />} />
        <Route
          path="*"
          element={
            <section className="status-card">
              <h1>Page not found</h1>
              <Link className="button primary" to="/">
                Back to feed
              </Link>
            </section>
          }
        />
      </Route>
    </Routes>
  );
}
