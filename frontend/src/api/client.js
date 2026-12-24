const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function request(path, { method = "GET", body, params } = {}) {
  const url = new URL(`/api${path}`, BASE);
  Object.entries(params || {}).forEach(([k, v]) => v !== "" && v != null && url.searchParams.set(k, v));
  const token = localStorage.getItem("token");
  const res = await fetch(url, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event("logout"));
    const d = data?.detail;
    throw new Error(Array.isArray(d) ? d.map((e) => `${e.loc.at(-1)}: ${e.msg}`).join(", ") : d || "Request failed");
  }
  return data;
}
