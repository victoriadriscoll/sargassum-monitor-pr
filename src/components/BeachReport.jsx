import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n.jsx';
import { LEVEL_COLORS, shownPct } from '../constants.js';
import places from '../data/beaches.json';

// Full name of a beach: beach, community, municipality.
const placeOf = (id) => {
  const p = places.find((x) => x.id === id);
  return p ? `${p.community}, ${p.municipality}` : '';
};

function Level({ kind, level, pct }) {
  const { t } = useI18n();
  const n = shownPct(kind, pct, level);
  return (
    <div className="level-box">
      <span className="level-kind">{t(kind)}</span>
      <span className={`level-pill level-${level || 'none'}`}>
        {t(level ? `level_${level}` : 'level_none')}{n !== null && `: ${n}%`}
      </span>
    </div>
  );
}

// One card per beach: two colors, the share of the sand that is covered, and where it is worst.
export default function BeachReport({ beaches, focus }) {
  const { t, lang } = useI18n();
  const focusRef = useRef(null);
  useEffect(() => {
    const card = focusRef.current;
    if (!card) return;
    // The first beach: show the panel from its top, with the title.
    if (card === card.parentElement.firstElementChild) card.closest('.side-panel').scrollTop = 0;
    else card.scrollIntoView({ block: 'start' });
  }, [focus]);
  const fmt = (n) => n.toLocaleString(lang === 'es' ? 'es-PR' : 'en-US');
  return (
    <div className="beach-list">
      {beaches.map((b) => (
        <article key={b.id} className={`beach-card ${b.id === focus ? 'focused' : ''}`} ref={b.id === focus ? focusRef : null}>
          <h3 className="beach-name">
            {lang === 'es' ? b.name_es : b.name} <small>{fmt(b.length_m)} m</small>
            <span className="beach-place">{placeOf(b.id)}</span>
          </h3>
          <div className="level-row">
            <Level kind="beach" level={b.beach_level} pct={b.beach_covered_pct} />
            <Level kind="water" level={b.water_level} pct={b.water_covered_pct} />
          </div>
          {b.beach_level ? (
            <>
              <p className="beach-headline">
                {t('coveredAbout', { n: shownPct('beach', b.beach_covered_pct, b.beach_level) })}
              </p>
              {b.stretches.length > 1 && (
                <>
                  <div className="stretch-bar" role="img" aria-label={b.stretches.map((s) => t(s.level ? `level_${s.level}` : 'level_none')).join(', ')}>
                    {b.stretches.map((s, i) => (
                      <span key={i} style={{ background: LEVEL_COLORS[s.level || 'none'] }} />
                    ))}
                  </div>
                  <div className="stretch-ends">
                    <span>{t('southEnd')}</span>
                    <span>{t('northEnd')}</span>
                  </div>
                </>
              )}
              <p className="beach-detail">
                {t('per100', { n: fmt(Math.round(b.sargassum_m2_per_100m / 10) * 10) })}
                {b.water_level && ' ' + t('waterDetail', { o: b.water_ocean_sargassum_pct, s: b.water_brown_tide_pct })}
              </p>
              {b.length_m < 500 && <p className="beach-detail">{t('shortBeach')}</p>}
            </>
          ) : (
            <p className="beach-detail">{t('notFilmed')}</p>
          )}
        </article>
      ))}
    </div>
  );
}
