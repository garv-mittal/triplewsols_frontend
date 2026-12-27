import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth/AuthProvider.jsx";
import { Avatar } from "./Avatar.jsx";
import { Timestamp } from "./Timestamp.jsx";

export function Comments({ postId, onCount }) {
  const { user, request } = useAuth();
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const olderRequest = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    api(`/posts/${postId}/comments`, { signal: controller.signal })
      .then((page) => {
        setItems(page.items);
        setCursor(page.nextCursor);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
      olderRequest.current?.abort();
    };
  }, [postId, attempt]);

  async function loadOlder() {
    setLoadError("");
    setLoading(true);
    const controller = new AbortController();
    olderRequest.current = controller;
    try {
      const page = await api(`/posts/${postId}/comments?before=${cursor}`, {
        signal: controller.signal,
      });
      setItems((current) => [...current, ...page.items]);
      setCursor(page.nextCursor);
    } catch (error) {
      if (!controller.signal.aborted) setLoadError(error.message);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  async function send(event) {
    event.preventDefault();
    if (!text.trim() || sending || loading || loadError) return;
    setSending(true);
    setSendError("");
    try {
      const result = await request(`/posts/${postId}/comments`, {
        method: "POST",
        body: { text },
      });
      setItems((current) => [result.comment, ...current]);
      onCount(result.commentsCount);
      setText("");
    } catch (error) {
      setSendError(error.message);
    } finally {
      setSending(false);
    }
  }

  function retry() {
    setLoading(true);
    setLoadError("");
    setAttempt((value) => value + 1);
  }

  return (
    <section className="comments" aria-label="Post discussion">
      {user ? (
        <form className="reply-form" onSubmit={send}>
          <input
            aria-label="Your comment"
            placeholder="Write a comment…"
            value={text}
            maxLength={500}
            onChange={(event) => setText(event.target.value)}
            disabled={sending}
          />
          <button
            className="button primary icon-only"
            type="submit"
            disabled={!text.trim() || loading || sending || Boolean(loadError)}
            aria-label="Send comment"
            title="Send comment"
          >
            <Send size={17} aria-hidden="true" />
          </button>
        </form>
      ) : (
        <p className="muted">
          <Link to="/login">Sign in</Link> to leave a comment.
        </p>
      )}
      {sendError && (
        <p className="field-error" role="alert">
          {sendError}
        </p>
      )}
      {!!items.length && (
        <ul className="comment-list">
          {items.map((comment) => (
            <li key={comment.id}>
              <Avatar name={comment.author} small />
              <div className="comment-body">
                <strong>{comment.author}</strong>{" "}
                <Timestamp value={comment.createdAt} />
                <p>{comment.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {loading && (
        <p className="muted" role="status">
          Loading comments…
        </p>
      )}
      {loadError && (
        <p className="field-error" role="alert">
          {loadError}{" "}
          <button className="text-button" onClick={cursor ? loadOlder : retry}>
            Retry
          </button>
        </p>
      )}
      {!loading && !loadError && !items.length && (
        <p className="muted">No comments yet.</p>
      )}
      {!loading && !loadError && cursor && (
        <button className="button secondary" onClick={loadOlder}>
          Older comments
        </button>
      )}
    </section>
  );
}
