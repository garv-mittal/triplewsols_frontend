import { useEffect, useRef, useState } from "react";
import { ImagePlus, Send, X } from "lucide-react";
import { useAuth } from "../auth/AuthProvider.jsx";
import { Avatar } from "./Avatar.jsx";

export function Composer({ onPublished, autoFocus = false }) {
  const { user, request } = useAuth();
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef(null);
  const textarea = useRef(null);

  useEffect(() => {
    if (autoFocus) textarea.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function chooseImage(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setError("Choose a JPEG, PNG or WebP photo up to 5 MB.");
      return;
    }
    setError("");
    setImage(file);
  }

  async function publish(event) {
    event.preventDefault();
    if (busy || (!text.trim() && !image)) return;
    setBusy(true);
    setError("");
    const data = new FormData();
    data.set("text", text);
    if (image) data.set("image", image);
    try {
      const post = await request("/posts", { method: "POST", body: data });
      setText("");
      setImage(null);
      onPublished(post);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="card composer"
      onSubmit={publish}
      aria-label="Write a post"
    >
      <div className="compose-body">
        <Avatar name={user.username} />
        <textarea
          ref={textarea}
          aria-label="Post text"
          placeholder="What’s on your mind?"
          rows={3}
          value={text}
          maxLength={1000}
          onChange={(event) => setText(event.target.value)}
          disabled={busy}
        />
      </div>
      {preview && (
        <div className="preview">
          <img src={preview} alt="Selected photo preview" />
          <button
            type="button"
            className="button icon-only secondary"
            onClick={() => setImage(null)}
            disabled={busy}
            aria-label="Remove photo"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <div className="compose-footer">
        <input
          ref={input}
          type="file"
          hidden
          accept="image/jpeg,image/png,image/webp"
          onChange={chooseImage}
          disabled={busy}
        />
        <button
          type="button"
          className="button quiet photo-button"
          onClick={() => input.current?.click()}
          disabled={busy}
        >
          <ImagePlus size={18} aria-hidden="true" />{" "}
          {image ? "Replace photo" : "Add photo"}
        </button>
        <span className="character-count">{text.length} / 1000</span>
        <button
          className="button primary"
          disabled={busy || (!text.trim() && !image)}
        >
          <Send size={16} aria-hidden="true" /> {busy ? "Posting…" : "Post"}
        </button>
      </div>
    </form>
  );
}
