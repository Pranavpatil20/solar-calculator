const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8000";

export function getStoredAuth() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("solar_auth");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth) {
  localStorage.setItem("solar_auth", JSON.stringify(auth));
}

export function clearStoredAuth() {
  localStorage.removeItem("solar_auth");
}

async function parseError(res) {
  try {
    const data = await res.json();
    return data.detail || data.message || JSON.stringify(data);
  } catch {
    return res.statusText || "Request failed";
  }
}

export async function googleLogin(credential) {
  const res = await fetch(`${API_BASE}/api/auth/google/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function fetchMe(token) {
  const res = await fetch(`${API_BASE}/api/auth/me/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function regenerateApiKey(token) {
  const res = await fetch(`${API_BASE}/api/auth/api-key/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

/**
 * Calculator call — requires the user's API key.
 * Without X-API-Key the backend rejects the request.
 */
export async function calculateSolar({ apiKey, rooftopArea, monthlyConsumption, consumerType }) {
  const res = await fetch(`${API_BASE}/api/calculate/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": apiKey,
    },
    body: JSON.stringify({
      rooftop_area_sqft: Number(rooftopArea),
      monthly_consumption_kwh: Number(monthlyConsumption),
      consumer_type: consumerType,
    }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export { API_BASE };
