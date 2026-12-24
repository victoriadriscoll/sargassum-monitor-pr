import { useI18n, formatDateTime } from '../i18n.jsx';
import { ROUTES } from '../constants.js';

// Route buttons (fly to a route) and the flight picker.
export default function FilterBar({ routesWithData, routesWithBase, onFocus, flights, flight, setFlight }) {
  const { t, lang } = useI18n();
  return (
    <div className="filter-bar">
      <div className="filter-group">
        {ROUTES.map((r) => {
          const has = routesWithBase.has(r.id);
          const surveyed = routesWithData.has(r.id);
          return (
            <button
              key={r.id}
              className={`chip ${has ? 'on chip-tier1' : ''}`}
              disabled={!has}
              title={surveyed ? '' : t(has ? 'baseOnly' : 'comingSoon')}
              onClick={() => onFocus(r.id)}
            >
              {t(r.labelKey)}
              {!surveyed && ` · ${t(has ? 'baseOnlyShort' : 'comingSoon')}`}
            </button>
          );
        })}
      </div>
      <label className="last-updated">
        {t('surveyDate')}:{' '}
        <select
          value={flight}
          onChange={(e) => {
            const m = flights.find((x) => x.mission_id === e.target.value);
            setFlight(m.mission_id);
            onFocus(m.route_id);
          }}
        >
          {flights.map((m) => (
            <option key={m.mission_id} value={m.mission_id}>
              {formatDateTime(m.survey_timestamp, lang)} · {t(m.route_id + 'Route')}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
