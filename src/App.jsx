import { useCallback, useEffect, useMemo, useState } from 'react';
import { I18nProvider, useI18n } from './i18n.jsx';
import DemoBanner from './components/DemoBanner.jsx';
import MapView from './components/MapView.jsx';
import SiteModal from './components/SiteModal.jsx';
import Legend from './components/Legend.jsx';
import FilterBar from './components/FilterBar.jsx';
import LanguageToggle from './components/LanguageToggle.jsx';
import AboutPage from './components/AboutPage.jsx';
import missionsData from './data/missions/index.js';
import routesData from './data/routes.json';

const day = (iso) => iso.slice(0, 10);

function AppInner() {
  const { t } = useI18n();
  const [panel, setPanel] = useState(null); // { route, beach }: what the side panel shows
  const [showAbout, setShowAbout] = useState(false);
  const [focus, setFocus] = useState(null);

  // The menu lists every flight, newest first.
  const [flight, setFlight] = useState(missionsData[0].mission_id);

  // The chosen flight, plus the latest flight of any other route on the same day.
  const missions = useMemo(() => {
    const chosen = missionsData.find((m) => m.mission_id === flight);
    const shown = [chosen];
    missionsData.forEach((m) => {
      if (
        day(m.survey_timestamp) === day(chosen.survey_timestamp) &&
        !shown.some((x) => x.route_id === m.route_id)
      )
        shown.push(m);
    });
    return shown;
  }, [flight]);
  const routesWithData = useMemo(() => new Set(missionsData.map((m) => m.route_id)), []);

  const routesWithBase = useMemo(() => new Set(routesData.map((r) => r.route_id)), []);

  const onOpen = useCallback((route, beach = null) => setPanel({ route, beach }), []);
  const onClose = useCallback(() => setPanel(null), []);
  const panelMission = panel && missions.find((m) => m.route_id === panel.route);
  const panelLatest = panel && missionsData.find((m) => m.route_id === panel.route);
  // The panel follows the chosen flight; the report of a whole route closes if that route was not flown.
  const panelOpen = !!panel && (!!panelMission || !!panel.beach);

  useEffect(() => {
    if (!panelOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setPanel(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panelOpen]);
  const onFocus = useCallback((route) => setFocus({ route, n: Date.now() }), []);

  return (
    <div className="app">
      <DemoBanner />
      <header className="app-header">
        <div className="app-title">
          <h1>{t('appTitle')}</h1>
          <span className="app-subtitle">{t('appSubtitle')}</span>
        </div>
        <div className="header-actions">
          <button className="about-btn" onClick={() => setShowAbout(true)}>
            {t('about')}
          </button>
          <LanguageToggle />
        </div>
      </header>
      <FilterBar
        routesWithData={routesWithData}
        routesWithBase={routesWithBase}
        onFocus={onFocus}
        flights={missionsData}
        flight={flight}
        setFlight={setFlight}
      />
      <main className={`map-wrap ${panelOpen ? 'panel-open' : ''}`}>
        <MapView missions={missions} onOpen={onOpen} focus={focus} panelOpen={panelOpen} />
        <Legend />
        {panelOpen && (
          <SiteModal
            key={panelMission?.mission_id || panel.beach}
            mission={panelMission}
            beach={panel.beach}
            latest={panelLatest}
            onShowFlight={setFlight}
            onClose={onClose}
          />
        )}
      </main>
      {showAbout && <AboutPage onClose={() => setShowAbout(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppInner />
    </I18nProvider>
  );
}
