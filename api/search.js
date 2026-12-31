import { applyCors, fetchLrclib, sendUpstreamError } from "../lib/lrclib.js";

export default async function handler(req, res) {
  applyCors(res);

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, OPTIONS");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const query = String((req.query || {}).q || "").trim().slice(0, 160);
  if (query.length < 2) {
    return res.status(400).json({ error: "q must contain at least 2 characters" });
  }

  try {
    const { response, body } = await fetchLrclib("/api/search", { q: query });

    if (response.status === 429 || !response.ok) {
      return sendUpstreamError(res, response, body);
    }

    if (!Array.isArray(body)) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(502).json({ error: "Lyrics provider returned an invalid search response." });
    }

    const results = body.slice(0, 20).map((record) => ({
      id: record.id ?? null,
      trackName: record.trackName || record.name || "",
      artistName: record.artistName || "",
      albumName: record.albumName || null,
      duration: record.duration ?? null,
      instrumental: Boolean(record.instrumental),
      hasPlainLyrics: Boolean(record.plainLyrics),
      hasSyncedLyrics: Boolean(record.syncedLyrics),
      hasWordSync: Boolean(record.hasWordSync)
    }));

    res.setHeader("Cache-Control", "public, s-maxage=1800, stale-while-revalidate=43200");
    return res.status(200).json({ results });
  } catch (error) {
    res.setHeader("Cache-Control", "no-store");
    const isTimeout = error?.name === "TimeoutError" || error?.name === "AbortError";
    return res.status(isTimeout ? 504 : 502).json({
      error: isTimeout ? "Lyrics search timed out." : "Unable to reach the lyrics provider."
    });
  }
}
