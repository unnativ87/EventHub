const base = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export async function api(path, method = "GET", body) {
  const token = sessionStorage.getItem("token");
  const r = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && !path.startsWith("/public") && !path.startsWith("/auth")
        ? { Authorization: "Bearer " + token }
        : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  if (!r.ok) {
    let x = await r.json().catch(() => ({}));
    throw Error(x.message || `Request failed (${r.status})`);
  }
  return r.status === 204
    ? null
    : await r.text().then((t) => (t ? JSON.parse(t) : null));
}
