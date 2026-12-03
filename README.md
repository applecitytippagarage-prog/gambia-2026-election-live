# Gambia 2026 Election Live

A plain HTML/CSS/JavaScript countdown and results display designed for desktop and TikTok Live browser sources. Polling-station results are grouped by constituency and show a column for every candidate in the dataset.

## Preview

Open `index.html`, or serve the project locally:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Adding verified results

Update `results.json` only from a documented, verified source. Include every constituency and polling station in the source dataset. The page lists every supplied station and shows each candidate's reported votes. Missing candidate figures display as `—`, not as zero. The dashboard cannot independently verify or establish nationwide station coverage; do not label coverage complete unless it has been checked against the IEC's official station list/results.

```json
{
  "status": "provisional",
  "updated": "2026-12-05T18:30:00Z",
  "sourceUrl": "https://iec.gm/example-results-notice/",
  "results": [
    { "name": "Candidate A", "votes": 100000 },
    { "name": "Candidate B", "votes": 90000 }
  ],
  "constituencies": [
    {
      "name": "Example Constituency",
      "pollingStations": [
        {
          "name": "Example School",
          "code": "EX-001",
          "results": [
            { "name": "Candidate A", "votes": 120 },
            { "name": "Candidate B", "votes": 105 }
          ]
        }
      ]
    }
  ]
}
```

Use `status: "official"` only for results officially confirmed by the Independent Electoral Commission (IEC). Keep `status: "awaiting"` and the arrays empty until data is available. The project does not scrape or invent polling-station data.

## TikTok Live / OBS

Serve the page over HTTPS and add it as a browser source. Suggested dimensions: `1920 × 1080` horizontal or `1080 × 1920` vertical. Use the constituency dropdown and station search to navigate larger result lists.

Official election information: https://iec.gm
