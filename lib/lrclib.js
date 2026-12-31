const LRCLIB_BASE = "https://lrclib.net";
const CLIENT_USER_AGENT =
  "MEOW MELODY Lyrics/1.0 (https://github.com/exexevil/Meow-melody-lyrics-)";

export async function fetchLrclib(path, params = {}) {
  const url = new URL(path, LRCLIB_BASE);

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      "User-Agent": CLIENT_USER_AGENT
    },
    signal: AbortSignal.timeout(10_000)
  });

  const contentType = response.headers.get("content-type") || "";
  let body = null;

  if (contentType.includes("application/json")) {
    body = await response.json().catch(() => null);
  } else {
    body = await response.text().catch(() => "");
  }

  return { response, body };
}

export function applyCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

export function sendUpstreamError(res, response, body) {
  const retryAfter = response.headers.get("retry-after");
  if (retryAfter) res.setHeader("Retry-After", retryAfter);

  res.setHeader("Cache-Control", "no-store");
  const status = response.status === 429 ? 429 : 502;

  return res.status(status).json({
    error: status === 429
      ? "Lyrics provider rate limit reached. Retry after the supplied delay."
      : "Lyrics provider is temporarily unavailable.",
    retryAfter: retryAfter || null,
    upstreamStatus: response.status
  });
}

export function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
