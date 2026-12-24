import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useI18n, formatDate } from '../i18n.jsx';
import routes from '../data/routes.json';
import beaches from '../data/beaches.json';
import { MAP_CENTER, MAP_ZOOM, PR_BOUNDS, DETAIL_ZOOM, LEVEL_COLORS, shownPct } from '../constants.js';

const BASE = import.meta.env.BASE_URL;

// Room to leave free around a place on the map, so that the report panel does not cover it.
// The panel's size is the same as in styles.css (.side-panel).
function room(map, panel) {
  const { x, y } = map.getSize();
  const wide = window.innerWidth >= 700;
  // The beach's name stands to the left of the beach; on a large screen the legend is there too.
  const left = x >= 1200 ? 250 : wide ? 190 : 175;
  return {
    paddingTopLeft: [Math.min(left, x * 0.45), 40],
    paddingBottomRight: panel ? (wide ? [Math.min(460, window.innerWidth * 0.42) + 40, 40] : [15, y * 0.55 + 20]) : [60, 40],
  };
}

export default function MapView({ missions, onOpen, focus, panelOpen }) {
  const { t, lang } = useI18n();
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const boundsRef = useRef({});
  const fittedRef = useRef(false);

  useEffect(() => {
    const map = L.map(containerRef.current, {
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
      minZoom: 8,
      maxZoom: 19,
      zoomSnap: 0.1, // lets a route fill the screen; whole steps leave the long North route too small
      maxBounds: PR_BOUNDS,
      maxBoundsViscosity: 0.8,
      zoomControl: false,
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    const setDetail = () => {
      containerRef.current?.classList.toggle('zoomed-out', map.getZoom() < DETAIL_ZOOM);
      containerRef.current?.classList.toggle('names-only', map.getZoom() < 14); // room for the names only
    };
    map.on('zoomend', setDetail);
    setDetail();
    return () => map.remove();
  }, []);

  // Clicking open coast: say plainly that nothing has been surveyed there.
  useEffect(() => {
    const map = mapRef.current;
    const onClick = (e) => {
      L.popup({ closeButton: false, className: 'nosurvey-popup' })
        .setLatLng(e.latlng)
        .setContent(t('noSurveyHere'))
        .openOn(map);
    };
    map.on('click', onClick);
    return () => map.off('click', onClick);
  }, [t]);

  useEffect(() => {
    const layer = layerRef.current;
    const map = mapRef.current;
    if (!layer) return;
    layer.clearLayers();
    let cancelled = false;
    // A route with a processed flight on this date opens its details;
    // otherwise say that only the base map exists.
    const open = (r, m) => (e) => {
      L.DomEvent.stop(e);
      if (m) onOpen(r.route_id);
      else
        L.popup({ closeButton: false, className: 'nosurvey-popup' })
          .setLatLng(e.latlng)
          .setContent(t('baseOnly'))
          .openOn(map);
    };

    // Routes with a flight on this date go last, so they stay on top where routes overlap.
    const missionOf = (r) => missions.find((x) => x.route_id === r.route_id);
    const ordered = [...routes].sort((a, b) => !!missionOf(a) - !!missionOf(b));

    // Open with all routes in view; the route buttons zoom in.
    if (!fittedRef.current) {
      map.fitBounds(L.latLngBounds(routes.flatMap((r) => r.bounds)), { padding: [20, 20] });
      fittedRef.current = true;
    }

    ordered.forEach((r) => {
      const m = missionOf(r);
      const b = L.latLngBounds(r.bounds);
      const click = open(r, m);
      boundsRef.current[r.route_id] = b;
      // Fixed base map of the route (same for every date).
      r.tiles.forEach((tile) => {
        L.imageOverlay(BASE + tile.file, tile.bounds, { interactive: true, className: 'route-base' })
          .on('click', click)
          .addTo(layer);
      });
      // Masks of the chosen flight.
      if (m) {
        L.imageOverlay(BASE + m.mask_image, m.bounds, { interactive: true, className: 'route-mask', zIndex: 2 })
          .on('click', click)
          .addTo(layer);
      }
      fetch(BASE + r.outline_file)
        .then((res) => res.json())
        .then((g) => {
          if (cancelled) return;
          L.polygon(
            g.outline.map(([lon, lat]) => [lat, lon]),
            { color: '#00e5ff', weight: 3, fill: false, className: 'route-outline' }
          )
            .on('click', click)
            .addTo(layer);
        });
      const name = lang === 'es' ? r.name_es : r.name;
      const sub = m ? formatDate(m.survey_timestamp, lang) : t('baseOnlyShort');
      L.marker(b.getCenter(), {
        icon: L.divIcon({
          className: 'route-label-wrap',
          html: `<div class="route-label">${name}<br><small>${sub}</small></div>`,
          iconSize: null,
        }),
      })
        .on('click', click)
        .addTo(layer);
    });

    // Beaches: colored line on the land side (stretches), dashed line in the water, name with both colors.
    beaches.forEach((b) => {
      const m = missions.find((x) => x.route_id === b.route_id);
      const rep = m?.beaches?.find((x) => x.id === b.id);
      const click = (e) => {
        L.DomEvent.stop(e);
        // Every beach does the same: zoom in and open its report beside the map.
        map.closePopup();
        map.flyToBounds(b.bounds, { ...room(map, true), maxZoom: 18, duration: 1 });
        onOpen(b.route_id, b.id);
      };
      const line = (pts, color, extra) => {
        L.polyline(pts, { color: '#fff', weight: 11, opacity: 0.95, lineCap: 'butt', interactive: false, ...extra, dashArray: null }).addTo(layer);
        L.polyline(pts, { color, weight: 7, lineCap: 'butt', ...extra }).on('click', click).addTo(layer);
      };
      if (rep) {
        b.stretches.forEach((pts, i) => line(pts, LEVEL_COLORS[rep.stretches[i]?.level || 'none']));
        L.polyline(b.water, { color: '#fff', weight: 9, opacity: 0.9, dashArray: '14 10', lineCap: 'butt', interactive: false }).addTo(layer);
        L.polyline(b.water, { color: LEVEL_COLORS[rep.water_level || 'none'], weight: 5, dashArray: '14 10', lineCap: 'butt' })
          .on('click', click)
          .addTo(layer);
      }
      const pct = (kind, level, p) => {
        const n = shownPct(kind, p, level);
        return n === null ? '' : ` <span class="beach-tag-pct">${n}%</span>`;
      };
      const dot = (kind, level, p) =>
        `<span class="beach-tag-level"><i style="background:${LEVEL_COLORS[level || 'none']}"></i>${t(kind)}: ${t(level ? 'level_' + level : 'level_none')}${pct(kind, level, p)}</span>`;
      L.marker(b.label, {
        icon: L.divIcon({
          className: 'beach-tag-wrap',
          html: `<div class="beach-tag"><b>${lang === 'es' ? b.name_es : b.name}</b><span class="beach-tag-place">${b.community}, ${b.municipality}</span>${rep ? dot('beach', rep.beach_level, rep.beach_covered_pct) + dot('water', rep.water_level, rep.water_covered_pct) : ''}</div>`,
          iconSize: null,
        }),
        zIndexOffset: 500,
      })
        .on('click', click)
        .addTo(layer);
    });
    return () => {
      cancelled = true;
    };
  }, [missions, lang, t, onOpen]);

  // Route buttons: fly to the chosen route.
  const panelRef = useRef(panelOpen);
  panelRef.current = panelOpen;
  useEffect(() => {
    if (!focus || !mapRef.current) return;
    const b = boundsRef.current[focus.route];
    if (b) mapRef.current.flyToBounds(b, panelRef.current ? { ...room(mapRef.current, true), duration: 1.2 } : { padding: [30, 30], duration: 1.2 });
  }, [focus]);

  return <div ref={containerRef} className="map-container" role="application" aria-label={t('mapAria')} />;
}
