# MEOW MELODY Lyrics API

A small serverless API for the MEOW MELODY Android music player.

## Endpoints

- `GET /api/lyrics?track=...&artist=...&album=...&duration=...`
  Looks up lyrics using a track signature. Returns plain and synchronized (LRC) lyrics when available.
- `GET /api/lyrics?id=123456`
  Retrieves a selected LRCLIB record by ID.
- `GET /api/search?q=...`
  Searches tracks and returns compact metadata for choosing an exact match.

## Upstream

The API uses LRCLIB. No API key is required. Requests identify this client with a descriptive User-Agent. The service respects upstream 429 responses and the `Retry-After` header.

Lyrics availability and reuse are subject to LRCLIB availability and applicable rights. No guarantee is made that every track has lyrics.
