# Investment Tracker – Cash Reserve

A lightweight, zero-dependency single-page app for tracking cash inflows and outflows. All data is stored locally in the browser via `localStorage` — no server or build step required.

## Features

- **Add entries** with a description, inflow, and/or outflow amount
- **Delete entries** at any time
- **Live summary cards** showing total inflow, total outflow, net reserve, and entry count
- **Negative net reserve** highlighted in red
- **Persistent storage** — data survives page refreshes
- **Fully responsive** layout for mobile and desktop

## Getting Started

1. Clone or download this repository.
2. Open `index.html` in any modern web browser — no server needed.

```bash
# Optional: serve locally with Python
python3 -m http.server 8080
# then open http://localhost:8080
```

## Usage

| Action | How |
|--------|-----|
| Add an entry | Click **+ Add Entry**, fill in the form, click **Save Entry** |
| Delete an entry | Click the **Delete** button next to the entry |
| Close the modal | Click **×**, press `Escape`, or click outside the modal |

## File Overview

| File | Purpose |
|------|---------|
| `index.html` | App markup – header, summary cards, entry list, modal form |
| `script.js`  | App logic – CRUD operations, metrics, localStorage persistence |
| `styles.css` | Styles – layout, cards, modal, animations, responsive rules |

## Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge). No polyfills required.
