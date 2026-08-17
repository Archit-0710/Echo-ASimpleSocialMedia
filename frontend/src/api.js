// The blank default works with Vite's local proxy and with a reverse proxy in production.
const API_URL = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    try {
      const data = await response.json();
      message = typeof data.detail === "string" ? data.detail : message;
    } catch { /* response was not JSON */ }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

export const api = {
  login(email, password) {
    const body = new URLSearchParams({ username: email, password });
    return request("/auth/jwt/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
  },
  register(email, password) {
    return request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  },
  feed(token) {
    return request("/feed", { headers: { Authorization: `Bearer ${token}` } });
  },
  upload(file, caption, token) {
    const body = new FormData();
    body.append("files", file);
    body.append("caption", caption);
    return request("/upload", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body });
  },
  deletePost(id, token) {
    return request(`/posts/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  },
};
