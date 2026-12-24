import { useI18n, formatDateTime } from '../i18n.jsx';
import { CLASS_KEYS, CLASS_COLORS } from '../constants.js';
import BeachReport from './BeachReport.jsx';
import places from '../data/beaches.json';
import FreshnessBadge from './FreshnessBadge.jsx';
import TimeSlider from './TimeSlider.jsx';
import history from '../data/history.json';

const BASE = import.meta.env.BASE_URL;

function downloadMissionJson(mission) {
  const blob = new Blob([JSON.stringify(mission, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${mission.mission_id}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// The report panel. It leaves the map in view: at the right on a computer, at the bottom on a phone.
function Panel({ name, onClose, children }) {
  const { t } = useI18n();
  return (
    <aside className="side-panel modal-sheet" role="dialog" aria-label={name}>
      <button className="modal-close" onClick={onClose} aria-label={t('close')}>
        ✕
      </button>
      {children}
    </aside>
  );
}

// A beach that the chosen flight did not cover: say so and offer its latest survey.
function NotSurveyed({ beach, latest, onShowFlight, onClose }) {
  const { t, lang } = useI18n();
  const p = places.find((x) => x.id === beach);
  const name = lang === 'es' ? p.name_es : p.name;
  return (
    <Panel name={name} onClose={onClose}>
      <header className="modal-header">
        <h2>{name}</h2>
        <div className="modal-subline">
          <span>
            {p.community}, {p.municipality}
          </span>
        </div>
      </header>
      <section>
        <p>{t('beachNotOnFlight')}</p>
        {latest && (
          <button className="show-latest" onClick={() => onShowFlight(latest.mission_id)}>
            {t('showLatest', { d: formatDateTime(latest.survey_timestamp, lang) })}
          </button>
        )}
      </section>
    </Panel>
  );
}

export default function SiteModal({ mission, beach, latest, onShowFlight, onClose }) {
  const { t, lang } = useI18n();
  if (!mission) return <NotSurveyed beach={beach} latest={latest} onShowFlight={onShowFlight} onClose={onClose} />;

  const fmt = (n) => n.toLocaleString(lang === 'es' ? 'es-PR' : 'en-US');
  const hasHistory = history.current_mission_id === mission.mission_id && history.missions.length > 1;
  const name = lang === 'es' && mission.site_name_es ? mission.site_name_es : mission.site_name;
  const acc = mission.accuracy;

  return (
    <Panel name={name} onClose={onClose}>
        <header className="modal-header">
          <h2>{name}</h2>
          <div className="modal-subline">
            <span>{formatDateTime(mission.survey_timestamp, lang)}</span>
            <FreshnessBadge timestamp={mission.survey_timestamp} />
          </div>
        </header>

        {mission.beaches && (
          <section>
            <BeachReport beaches={mission.beaches} focus={beach} />
            <p className="slider-hint">{t('levelsNote')}</p>
          </section>
        )}

        <section>
          <h3>{t('coverageBreakdown')}</h3>
          <table className="coverage-table">
            <tbody>
              {CLASS_KEYS.map((k) => (
                <tr key={k}>
                  <td>
                    <span className="class-swatch" style={{ background: CLASS_COLORS[k] }} />
                    {t(k)}
                  </td>
                  <td className="num">{fmt(mission.coverage_m2[k] || 0)} m²</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="slider-hint">{t('coverageNote')}</p>
          {mission.route_covered_pct < 95 && (
            <p className="slider-hint">
              <strong>{t('partialSurvey', { n: Math.round(mission.route_covered_pct) })}</strong>
            </p>
          )}
          <p className="slider-hint">
            <strong>{t('notReviewed')}</strong>
          </p>
        </section>

        {acc && (
          <section>
            <h3>{t('accuracyTitle')}</h3>
            <p className="accuracy-line">{t('modelLine1')}</p>
            <p className="accuracy-line">{t('modelLine2')}</p>
            <p className="accuracy-line">
              {t('accuracyLine', {
                f1: acc.video_f1.toFixed(2),
                iou: acc.video_mean_iou.toFixed(2),
                lo: acc.video_mean_iou_95[0].toFixed(2),
                hi: acc.video_mean_iou_95[1].toFixed(2),
                n: acc.frames,
              })}
            </p>
          </section>
        )}

        <section>
          <figure className="mask-figure">
            <img src={BASE + mission.mask_overlay_png} alt={t('maskCaption')} loading="lazy" />
            <figcaption>{t('maskCaption')}</figcaption>
          </figure>
        </section>

        {hasHistory && <TimeSlider history={history} />}

        <button className="download-btn" onClick={() => downloadMissionJson(mission)}>
          ⬇ {t('downloadJson')}
        </button>

        <footer className="provenance">
          <div className="prov-title">{t('provenanceTitle')}</div>
          <div className="prov-grid">
            <span>{t('altitudeAgl')}</span>
            <span>
              {mission.altitude_range_m
                ? `≈${mission.altitude_range_m.join('–')} m`
                : t('altitudeValue')}
            </span>
            <span>{t('gsd')}</span>
            <span>{mission.gsd_cm_per_px} cm/px{mission.altitude_range_m ? '' : ` (${t('gsdNote')})`}</span>
            <span>{t('model')}</span>
            <span className="mono">{mission.model_version}</span>
          </div>
          <div className="prov-edge">✔ {t(mission.provenance)}</div>
        </footer>
    </Panel>
  );
}
