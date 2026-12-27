import { useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { photoUrl } from "../api.js";
import { useAuth } from "../auth/AuthProvider.jsx";
import { Avatar } from "./Avatar.jsx";
import { Comments } from "./Comments.jsx";
import { Timestamp } from "./Timestamp.jsx";

export function PostCard({ post, onUpdate }) {
  const { user, request } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [pendingLike, setPendingLike] = useState(null);
  const [error, setError] = useState("");
  const liked = pendingLike ?? post.liked;
  const likesCount =
    post.likesCount +
    (pendingLike === null || pendingLike === post.liked
      ? 0
      : pendingLike
        ? 1
        : -1);

  async function toggleLike() {
    if (!user) return navigate("/login");
    if (pendingLike !== null) return;
    const next = !post.liked;
    setPendingLike(next);
    setError("");
    try {
      const result = await request(`/posts/${post.id}/like`, {
        method: next ? "PUT" : "DELETE",
      });
      onUpdate(post.id, { liked: result.liked, likesCount: result.likesCount });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPendingLike(null);
    }
  }

  return (
    <article className="card post">
      <header className="post-author">
        <Avatar name={post.author} />
        <div>
          <h3>{post.author}</h3>
          <Timestamp value={post.createdAt} />
        </div>
      </header>
      {post.text && <p className="post-text">{post.text}</p>}
      {post.image && (
        <img
          className="post-image"
          src={photoUrl(post.id)}
          alt={`Photo shared by ${post.author}`}
          width={post.image.width}
          height={post.image.height}
          loading="lazy"
          decoding="async"
        />
      )}
      <div className="post-actions">
        <button
          className={`button quiet reaction${liked ? " liked" : ""}`}
          aria-pressed={liked}
          aria-disabled={pendingLike !== null}
          aria-label={`Like post, ${likesCount} likes`}
          onClick={toggleLike}
        >
          <Heart
            size={19}
            fill={liked ? "currentColor" : "none"}
            aria-hidden="true"
          />
          {likesCount} {likesCount === 1 ? "like" : "likes"}
        </button>
        <button
          className="button quiet reaction"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <MessageCircle size={19} aria-hidden="true" />
          {post.commentsCount}{" "}
          {post.commentsCount === 1 ? "comment" : "comments"}
        </button>
      </div>
      {error && (
        <p className="field-error post-error" role="alert">
          {error}
        </p>
      )}
      {open && (
        <Comments
          postId={post.id}
          onCount={(commentsCount) => onUpdate(post.id, { commentsCount })}
        />
      )}
    </article>
  );
}
