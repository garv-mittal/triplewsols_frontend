import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ImagePlus,
  MessageSquareText,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider.jsx";
import { Avatar } from "../components/Avatar.jsx";
import { Composer } from "../components/Composer.jsx";
import { PostCard } from "../components/PostCard.jsx";

function FeedContent({ user }) {
  const { request } = useAuth();
  const requestRef = useRef(request);
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);
  const [error, setError] = useState("");
  const [moreError, setMoreError] = useState("");
  const [retry, setRetry] = useState(0);
  const [published, setPublished] = useState(false);
  const moreRequest = useRef(null);

  useEffect(() => {
    requestRef.current = request;
  }, [request]);

  useEffect(() => {
    const controller = new AbortController();
    requestRef
      .current("/posts", { signal: controller.signal })
      .then((page) => {
        setItems((existing) => {
          const ids = new Set(existing.map((item) => item.id));
          return [
            ...existing,
            ...page.items.filter((item) => !ids.has(item.id)),
          ];
        });
        setCursor(page.nextCursor);
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
      moreRequest.current?.abort();
    };
  }, [retry]);

  async function loadMore() {
    const controller = new AbortController();
    moreRequest.current = controller;
    setMoreLoading(true);
    setMoreError("");
    try {
      const page = await request(
        `/posts?cursor=${encodeURIComponent(cursor)}`,
        { signal: controller.signal },
      );
      setItems((current) => {
        const ids = new Set(current.map((item) => item.id));
        return [...current, ...page.items.filter((item) => !ids.has(item.id))];
      });
      setCursor(page.nextCursor);
    } catch (failure) {
      if (!controller.signal.aborted) setMoreError(failure.message);
    } finally {
      if (!controller.signal.aborted) setMoreLoading(false);
    }
  }

  function update(id, fields) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...fields } : item)),
    );
  }

  function addPost(post) {
    setItems((current) => [
      post,
      ...current.filter((item) => item.id !== post.id),
    ]);
    setPublished(true);
  }

  return (
    <>
      {user ? (
        <Composer onPublished={addPost} />
      ) : (
        <div className="card guest-composer">
          <Avatar />
          <Link
            className="guest-prompt"
            to="/login"
            state={{ from: "/compose" }}
          >
            Share something with the community
          </Link>
          <Link
            className="button secondary icon-only"
            to="/compose"
            aria-label="Create a photo post"
            title="Create a photo post"
          >
            <ImagePlus size={19} aria-hidden="true" />
          </Link>
        </div>
      )}
      <section className="feed-list" aria-labelledby="posts-heading">
        <div className="section-title">
          <h2 id="posts-heading">Recent posts</h2>
          <span>
            <ArrowDown size={14} aria-hidden="true" /> Newest first
          </span>
        </div>
        <div className="sr-only" role="status">
          {published ? "Post published." : ""}
        </div>
        {loading && (
          <div className="card loading" role="status">
            <span className="loading-line" /> Loading posts…
          </div>
        )}
        {error && (
          <div className="card status-card">
            <h3>Couldn’t load the feed</h3>
            <p role="alert">{error}</p>
            <button
              className="button secondary"
              onClick={() => {
                setError("");
                setLoading(true);
                setRetry((value) => value + 1);
              }}
            >
              Try again
            </button>
          </div>
        )}
        {!loading && !error && !items.length && (
          <div className="card status-card empty">
            <span className="empty-icon">
              <MessageSquareText size={26} aria-hidden="true" />
            </span>
            <h3>No posts yet</h3>
            <p>Share a photo or an update to start the conversation.</p>
            <Link className="button secondary" to="/compose">
              <Plus size={17} aria-hidden="true" /> Write a post
            </Link>
          </div>
        )}
        {items.map((post) => (
          <PostCard key={post.id} post={post} onUpdate={update} />
        ))}
        {moreError && (
          <p className="field-error" role="alert">
            {moreError}
          </p>
        )}
        {cursor && (
          <button
            className="button secondary load-more"
            onClick={loadMore}
            disabled={moreLoading}
          >
            {moreLoading ? "Loading…" : "Load more posts"}{" "}
            <ArrowDown size={16} aria-hidden="true" />
          </button>
        )}
      </section>
    </>
  );
}

export function FeedPage() {
  const { user, checking } = useAuth();
  return (
    <>
      <header className="feed-header">
        <div>
          <h1>Community feed</h1>
          <p>See what people are sharing and join the conversation.</p>
        </div>
        {user && (
          <Link className="button secondary header-compose" to="/compose">
            New post <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </header>
      {checking ? (
        <p className="card status-card" role="status">
          Loading your feed…
        </p>
      ) : (
        <FeedContent user={user} key={user?.id || "guest"} />
      )}
    </>
  );
}
