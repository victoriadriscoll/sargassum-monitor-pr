# SargassumWatch PR

Public map of sargassum surveys at Palmas del Mar, Humacao, Puerto Rico. Student research project
(ISEF 2027) by Victoria Driscoll, The Palmas Academy.

A drone streams video to an NVIDIA Jetson Orin Nano on the beach. The Jetson marks sargassum in the
video, measures its area, and sends only the results here: one mask, one preview and one details file
per flight. The video never leaves the device.

Areas are model estimates. Measured model accuracy on video: mean IoU 0.515 (95% range 0.443-0.561),
112 hand-checked frames.

## What the colors mean

Each beach gets two colors. Beach: share of the sand that is covered by sargassum, Light under 20 %, Moderate
20 to 50 %, Heavy over 50 %. Water: share of the water within 60 m of the beach that is covered by floating
sargassum or brown tide, under 5 %, 5 to 15 %, over 15 %. The limits come from the hand-checked labels of the
2025 season. Percentages are rounded to 5; short stretches show only a color.

## How it is published

Every change on the `main` branch starts `.github/workflows/deploy.yml`, which builds the site and puts
it on GitHub Pages. One-time setting: Settings > Pages > Source: **GitHub Actions**.

## Where things are

- `src/data/missions/` : one JSON file per flight. The Jetson adds a file; nothing else has to change.
- `public/data/<route>/<mission>/` : `mask.png` (transparent, 0.5 m per pixel) and `preview.jpg`.
- `public/data/base/<route>/` and `src/data/routes.json` : the fixed background map of each route, a
  composite of November 2026 flights. Areas are never measured from it.
- `src/data/beaches.json` : the five beaches (name, community, municipality, length, lines on the map).
  A full beach name is beach, community, municipality: North Beach 1, Palmas del Mar, Humacao.
- `src/i18n.jsx` : all texts, English and Spanish.

A flight sent by the Jetson is published without a human check. It carries `"reviewed": false`, and the site
labels it "Automatic result from the Jetson. Model estimate." If a person has looked at a flight, its file can
be changed to `true`; the label is then not shown.

## Run it on your own computer

```
npm install
npm run dev
```

Built with React, Leaflet and Vite. Street map: OpenStreetMap contributors.
