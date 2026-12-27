const base = (
  import.meta.env.VITE_API_URL || "http://localhost:4000/api"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function api(path, { method = "GET", token, body, signal } = {}) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const form = body instanceof FormData;
  if (body && !form) headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch(`${base}${path}`, {
      method,
      headers,
      signal,
      body: form || !body ? body : JSON.stringify(body),
      credentials: "omit",
      redirect: "error",
    });
    if (response.status === 204) return;
    const result = await response.json();
    if (!response.ok)
      throw new ApiError(
        response.status,
        result.message || "The request failed.",
      );
    return result;
  } catch (error) {
    if (error instanceof ApiError || error.name === "AbortError") throw error;
    throw new Error("Unable to reach Commons. Please try again.");
  }
}

export const photoUrl = (id) => `${base}/posts/${id}/image`;
