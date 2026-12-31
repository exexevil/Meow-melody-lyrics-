# Android integration

Base URL: the production Vercel deployment URL.

## Fetch lyrics for the current song

`GET /api/lyrics?track={urlEncodedTitle}&artist={urlEncodedArtist}&album={urlEncodedAlbum}&duration={seconds}`

A successful response contains:

- `found`
- `lyrics.plainLyrics`
- `lyrics.syncedLyrics` (LRC timestamps where available)
- `lyrics.duration`, `lyrics.trackName`, `lyrics.artistName`

If a user selects a result from search, fetch its exact record using:

`GET /api/lyrics?id={lrclibRecordId}`

## Search

`GET /api/search?q={urlEncodedQuery}`

Search returns up to 20 metadata-only results, including record IDs and availability flags.

## Client behavior

- Prefer local/imported lyrics already in the Room cache.
- Only request online lyrics when the user opens the Lyrics view or explicitly refreshes; do not fetch during library scans.
- Cache successful responses locally in Room, keyed by the track ID plus a normalized title/artist signature when needed.
- Prefer synced lyrics when present; otherwise display plain lyrics.
- Treat 404 as a normal no-match state.
- On 429, respect the `Retry-After` response header before another request.
- Run requests off the main thread, cancel stale lookups when the playing track changes, and never block audio playback.
