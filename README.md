# Gambia 2026 Election Live

A TikTok Live and desktop-friendly countdown and official-results dashboard for The Gambia's presidential election.

## Local preview

Open `index.html` directly, or run a local server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Publishing results

Update `results.json` only with data confirmed by the Independent Electoral Commission:

```json
{
  "status": "official",
  "updated": "2026-12-05T18:30:00Z",
  "results": [
    { "name": "Candidate name", "votes": 100000 }
  ]
}
```

Use `status: "provisional"` for verified interim totals. Keep `status: "awaiting"` until results are available.

## OBS / TikTok Live

Serve this page over HTTPS, then add it as a browser source. A recommended browser-source size is `1920 × 1080` for horizontal streams or `1080 × 1920` for vertical streams.

## Verify information

Official election results and notices: https://iec.gm
