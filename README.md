# Cash Reserve Tracker

A lightweight single-page web app for tracking cash inflows and outflows.

## Features

- Add reserve entries with date, inflow, and outflow
- Delete entries
- Auto-calculated dashboard cards:
  - Total inflows
  - Total outflows
  - Net reserve
  - Estimated runway (months)
- Persists data in browser `localStorage`

## Run locally

No build step is required.

1. Open `index.html` directly in your browser, or
2. Serve the directory with a simple static server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.
