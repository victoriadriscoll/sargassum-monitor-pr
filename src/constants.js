export const SEVERITY_COLORS = {
  low: '#2e9e44',
  moderate: '#e6a817',
  high: '#d63b2f',
  none: '#6b7785',
};

// Severity: share of the beach, or of the water within 60 m of it, that is covered.
// Cutoffs from the hand-checked 2025 labels: beach 20 and 50 %, water 5 and 15 %.
export const LEVEL_COLORS = { green: '#2e9e44', yellow: '#f2c200', red: '#d63b2f', none: '#9aa3ab' };

export const CLASS_COLORS = {
  beach_sargassum: '#EFB93D',
  ocean_sargassum: '#C1682B',
  sargassum_brown_tide: '#7D5BA6',
};

export const CLASS_KEYS = ['beach_sargassum', 'ocean_sargassum', 'sargassum_brown_tide'];

// Hours after which a survey is flagged as stale.
export const STALE_THRESHOLD_HOURS = 72;

// Surveyed routes. A route without missions is shown as "coming soon".
export const ROUTES = [
  { id: 'north', labelKey: 'northRoute' },
  { id: 'south', labelKey: 'southRoute' },
];

// Keep the map on Puerto Rico; open on the surveyed routes near Humacao.
export const PR_BOUNDS = [
  [17.75, -67.45],
  [18.65, -65.05],
];
export const MAP_CENTER = [18.09, -65.79];
export const MAP_ZOOM = 14;
export const DETAIL_ZOOM = 13; // below this, routes show as outlines + labels only

// Upper limits of Light and Moderate, percent covered (the same as LEVELS in make_mission.py on the Jetson).
export const LEVEL_LIMITS = { beach: [20, 50], water: [5, 15] };

// Coverage as a whole percent for display. Near a limit the number stays on the side of its color:
// 19.7 % is Light, so it is shown as 19 %, not 20 %. Colors always come from the unrounded value.
export function shownPct(kind, pct, level) {
  if (pct === null || pct === undefined || !level) return null;
  const [low, high] = LEVEL_LIMITS[kind];
  const n = Math.round(pct);
  if (level === 'green') return Math.min(n, low - 1);
  if (level === 'yellow') return Math.min(Math.max(n, low), high);
  return Math.max(n, high + 1);
}
