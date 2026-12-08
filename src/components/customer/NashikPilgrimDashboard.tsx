import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  BusFront,
  CalendarDays,
  CarFront,
  Check,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  Hotel,
  LocateFixed,
  MapPin,
  Navigation,
  Pause,
  Play,
  Radio,
  Route,
  ShieldCheck,
  Sparkles,
  TrainFront,
  UsersRound,
  Waves,
  X,
} from 'lucide-react';
import { UserProfile } from '../../types/auth';
import { readNashikCrowdSnapshot, RegionalCrowdSnapshot } from '../../lib/crowdSnapshot';
import {
  crowdSummary,
  destinations,
  officialSimhasthaCalendarUrl,
  simhasthaDates,
  travelResources,
  type DestinationId,
  type TransportMode,
} from '../../lib/crowdsense-data';

const initialFlow: Record<DestinationId | 'kumbh', number> = {
  kumbh: crowdSummary.flowIndex,
  ...Object.fromEntries(destinations.map((destination) => [destination.id, destination.flow])),
};

const peakDateLabel = (date: (typeof simhasthaDates)[number]) =>
  `${date.date} · ${date.event} · ${date.place}`;

const mapsLink = (destination: string) =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent('Nashik Kumbh Mela, Nashik, Maharashtra')}&destination=${encodeURIComponent(destination)}`;

const flowLabel = (value: number) => {
  if (value >= 75) return 'Very busy';
  if (value >= 55) return 'Busy';
  if (value >= 35) return 'Moderate';
  return 'Calm';
};

interface NashikPilgrimDashboardProps {
  user: UserProfile;
  onLogout: () => void;
  onSwitchToAdmin?: () => void;
}

export default function NashikPilgrimDashboard({
  user,
  onLogout,
  onSwitchToAdmin,
}: NashikPilgrimDashboardProps) {
  const [activeDestinationId, setActiveDestinationId] = useState<DestinationId | null>(null);
  const [travelMode, setTravelMode] = useState<TransportMode>('bus');
  const [plannedDate, setPlannedDate] = useState(simhasthaDates[0].id);
  const [flow, setFlow] = useState(initialFlow);
  const [detectorSnapshot, setDetectorSnapshot] = useState<RegionalCrowdSnapshot | null>(() => {
    const snapshot = readNashikCrowdSnapshot();
    return snapshot && Date.now() - snapshot.updatedAt < 5 * 60 * 1000 ? snapshot : null;
  });
  const [isFeedPaused, setIsFeedPaused] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('');
  const [showDataNote, setShowDataNote] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const hasFreshDetector = Boolean(detectorSnapshot && Date.now() - detectorSnapshot.updatedAt < 5 * 60 * 1000);

  const activeDestination = useMemo(
    () => destinations.find((destination) => destination.id === activeDestinationId) ?? null,
    [activeDestinationId],
  );

  useEffect(() => {
    const refreshDetectorSnapshot = () => {
      const snapshot = readNashikCrowdSnapshot();
      const freshSnapshot = snapshot && Date.now() - snapshot.updatedAt < 5 * 60 * 1000 ? snapshot : null;
      setDetectorSnapshot((current) => current?.updatedAt === freshSnapshot?.updatedAt ? current : freshSnapshot);
    };
    refreshDetectorSnapshot();
    const interval = window.setInterval(refreshDetectorSnapshot, 2500);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!detectorSnapshot || !hasFreshDetector) return;
    const localIndex = Math.round(Math.max(0, Math.min(1, detectorSnapshot.density)) * 100);
    setFlow((current) => ({ ...current, kumbh: localIndex }));
  }, [detectorSnapshot?.updatedAt, hasFreshDetector]);

  useEffect(() => {
    const updateTime = () => setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    updateTime();
    if (isFeedPaused) return;

    const interval = window.setInterval(() => {
      setFlow((current) => {
        const next: Record<DestinationId | 'kumbh', number> = { ...current };
        (Object.entries(current) as [DestinationId | 'kumbh', number][]).forEach(([id, value]) => {
          if (id === 'kumbh' && hasFreshDetector) {
            next[id] = value;
            return;
          }
          const nudge = Math.round(Math.random() * 8) - 4;
          next[id] = Math.max(18, Math.min(94, value + nudge));
        });
        return next;
      });
      updateTime();
    }, 5000);

    return () => window.clearInterval(interval);
  }, [isFeedPaused, hasFreshDetector]);

  const selectedFlow = activeDestinationId ? flow[activeDestinationId] : flow.kumbh;
  const selectedLabel = activeDestination?.shortName ?? 'Nashik Kumbh';
  const selectedDate = simhasthaDates.find((date) => date.id === plannedDate) ?? simhasthaDates[0];
  const peakLabel = peakDateLabel(selectedDate);
  const displayedUpdatedAt = !activeDestinationId && hasFreshDetector && detectorSnapshot
    ? new Date(detectorSnapshot.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : lastUpdated;

  const selectDestination = (id: DestinationId | null) => {
    setActiveDestinationId(id);
    setMenuOpen(false);
  };

  return (
    <div className="pilgrim-app">
      <header className="pilgrim-header">
        <a className="pilgrim-brand" href="#home" aria-label="CrowdSense home">
          <span className="pilgrim-brand-mark"><Waves size={20} strokeWidth={1.8} /></span>
          <span className="pilgrim-brand-copy"><strong>CrowdSense</strong><small>PILGRIM JOURNEY PLANNER</small></span>
        </a>

        <nav className="pilgrim-nav" aria-label="Main navigation">
          <a href="#map">Live map</a>
          <a href="#places">Sacred places</a>
          <a href="#journey">Travel & stay</a>
        </nav>

        <div className="pilgrim-header-actions">
          <span className="pilgrim-event-tag"><span /> SIMHASTHA 2027</span>
          <button className="pilgrim-user-button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>
            <img src={user.avatar} alt="" />
            <span>{user.name.split(' ')[0]}</span>
            <ChevronRight size={14} className={menuOpen ? 'rotate-down' : ''} />
          </button>
          {menuOpen && (
            <div className="pilgrim-user-menu">
              {onSwitchToAdmin && <button onClick={onSwitchToAdmin}>Operations dashboard</button>}
              <button onClick={onLogout}>Sign out</button>
            </div>
          )}
        </div>
      </header>

      <main id="home" className="pilgrim-main">
        <section className="pilgrim-intro">
          <div className="pilgrim-intro-copy">
            <div className="pilgrim-eyebrow"><span className="pilgrim-eyebrow-line" /> NASHIK · TRIMBAKESHWAR · MAHARASHTRA</div>
            <h1>Nashik<br /><em>Simhastha.</em></h1>
            <p>Plan a thoughtful visit around the Godavari with regional crowd-flow guidance, routes, and nearby sacred places.</p>
            <div className="pilgrim-intro-meta">
              <span><CalendarDays size={15} /> Nashik Simhastha · 2027</span>
              <a href={officialSimhasthaCalendarUrl} target="_blank" rel="noreferrer">Official calendar <ExternalLink size={12} /></a>
            </div>
          </div>
          <div className="pilgrim-intro-aside">
            <div className="pilgrim-aside-icon"><Sparkles size={17} /></div>
            <div className="pilgrim-aside-label">YOUR DATE OF VISIT</div>
            <label className="pilgrim-date-select">
              <select value={plannedDate} onChange={(event) => setPlannedDate(event.target.value)} aria-label="Choose a major bathing date">
                {simhasthaDates.map((date) => <option key={date.id} value={date.id}>{peakDateLabel(date)}</option>)}
              </select>
              <ChevronRight size={15} />
            </label>
            <div className="pilgrim-aside-foot"><span className="pilgrim-calendar-dot" /> {selectedDate.event} · allow extra time</div>
          </div>
        </section>

        <section className="pilgrim-status-strip" aria-label="Crowd summary">
          <div className="pilgrim-live-status">
            <div className="pilgrim-live-pulse"><Radio size={16} /></div>
            <div><span className="pilgrim-stat-label">REGIONAL FLOW</span><strong>{flowLabel(selectedFlow)}</strong></div>
            <div className="pilgrim-live-divider" />
            <div className="pilgrim-stat-sub"><span>Planning view</span><strong>{selectedLabel}</strong></div>
          </div>
          <div className="pilgrim-stat"><span className="pilgrim-stat-icon warm"><UsersRound size={16} /></span><span><small>FLOW INDEX</small><strong>{selectedFlow}<i>/100</i></strong></span></div>
          <div className="pilgrim-stat"><span className="pilgrim-stat-icon green"><Route size={16} /></span><span><small>NEARBY PLACES</small><strong>3 <i>destinations</i></strong></span></div>
          <div className="pilgrim-stat pilgrim-updated"><span><small>LAST REFRESH</small><strong>{displayedUpdatedAt || '—'}</strong></span><button onClick={() => setIsFeedPaused((paused) => !paused)} aria-label={isFeedPaused ? 'Resume demo flow updates' : 'Pause demo flow updates'}>{isFeedPaused ? <Play size={14} /> : <Pause size={14} />}{isFeedPaused ? 'Resume' : 'Pause'}</button></div>
        </section>

        <section id="map" className="pilgrim-workspace">
          <div className="pilgrim-map-card">
            <div className="pilgrim-section-heading pilgrim-map-heading">
              <div><span className="pilgrim-section-kicker">EXPLORE THE REGION</span><h2>One sacred journey, many paths.</h2></div>
              <span className="pilgrim-map-legend"><i /> Crowd flow · {!activeDestinationId && hasFreshDetector ? 'local detector' : 'demo'}</span>
            </div>

            <div className="pilgrim-map" role="group" aria-label="Schematic regional map of Nashik and nearby pilgrimage places">
              <svg className="pilgrim-map-art" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                  <pattern id="map-dots" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#b6bba9" opacity=".36" /></pattern>
                  <linearGradient id="map-wash" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#edf0e6" /><stop offset="1" stopColor="#e4ebdf" /></linearGradient>
                </defs>
                <rect width="1000" height="600" fill="url(#map-wash)" />
                <rect width="1000" height="600" fill="url(#map-dots)" />
                <path d="M70 478 C188 446 212 372 322 384 C404 393 458 472 553 437 C655 400 667 328 763 344 C833 355 908 403 1000 379" fill="none" stroke="#d6dfd0" strokeWidth="78" opacity=".65" />
                <path d="M70 478 C188 446 212 372 322 384 C404 393 458 472 553 437 C655 400 667 328 763 344 C833 355 908 403 1000 379" fill="none" stroke="#aac3b8" strokeWidth="3" opacity=".8" />
                <path d="M45 175 C211 214 320 244 441 303 S679 389 949 515" fill="none" stroke="#fffdf5" strokeWidth="20" />
                <path d="M45 175 C211 214 320 244 441 303 S679 389 949 515" fill="none" stroke="#c7b99e" strokeWidth="2" strokeDasharray="4 8" />
                <path d="M201 54 C260 162 371 213 467 284 C553 349 580 453 625 575" fill="none" stroke="#fffdf5" strokeWidth="15" />
                <path d="M201 54 C260 162 371 213 467 284 C553 349 580 453 625 575" fill="none" stroke="#c7b99e" strokeWidth="2" strokeDasharray="4 8" />
                <path d="M134 526 C234 455 311 391 459 310 C537 267 660 235 839 153" fill="none" stroke="#fffdf5" strokeWidth="13" />
                <path d="M134 526 C234 455 311 391 459 310 C537 267 660 235 839 153" fill="none" stroke="#c7b99e" strokeWidth="2" strokeDasharray="4 8" />
                <path d="M472 314 Q356 264 290 252 Q253 184 240 126" fill="none" stroke="#c95e3f" strokeWidth="4" strokeDasharray="9 9" strokeLinecap="round" opacity=".82" />
                <path d="M472 314 Q385 345 300 251" fill="none" stroke="#c95e3f" strokeWidth="4" strokeDasharray="9 9" strokeLinecap="round" opacity=".82" />
                <path d="M472 314 Q661 371 770 450" fill="none" stroke="#c95e3f" strokeWidth="4" strokeDasharray="9 9" strokeLinecap="round" opacity=".82" />
                <g fill="none" stroke="#c2ccb9" strokeWidth="1.3" opacity=".65"><path d="M70 95q105-51 192 7t185-2"/><path d="M594 78q86-46 185-2t150-13"/><path d="M695 530q93-57 189 6t115-14"/><path d="M65 314q98-53 184 2t115-16"/></g>
                <text x="755" y="257" fill="#84927f" fontSize="12" letterSpacing="2">GODAVARI</text>
                <text x="714" y="286" fill="#84927f" fontSize="10" letterSpacing="1.4">RIVER CORRIDOR</text>
                <text x="78" y="553" fill="#8c9383" fontSize="11" letterSpacing="1.7">WESTERN GHATS</text>
                <text x="782" y="547" fill="#8c9383" fontSize="11" letterSpacing="1.7">AHMEDNAGAR DISTRICT</text>
              </svg>

              <button className={`pilgrim-map-marker pilgrim-marker-kumbh ${activeDestinationId === null ? 'is-selected' : ''}`} style={{ left: '47.2%', top: '52.4%' }} onClick={() => selectDestination(null)} aria-label={`Nashik Kumbh Mela, flow index ${flow.kumbh}. Select to explore nearby places`}>
                <span className="pilgrim-marker-ring"><span className="pilgrim-marker-core"><Waves size={17} /></span></span>
                <span className="pilgrim-marker-label"><strong>Nashik Kumbh</strong><small>Simhastha · {flowLabel(flow.kumbh)}</small></span>
              </button>
              {destinations.map((destination) => (
                <button key={destination.id} className={`pilgrim-map-marker ${activeDestinationId === destination.id ? 'is-selected' : ''}`} style={{ left: `${destination.x}%`, top: `${destination.y}%` }} onClick={() => selectDestination(destination.id)} aria-label={`${destination.name}, flow index ${flow[destination.id]}. Show travel and accommodation`}>
                  <span className={`pilgrim-marker-ring flow-${flowLabel(flow[destination.id]).toLowerCase().replace(' ', '-')}`}><span className="pilgrim-marker-core"><MapPin size={15} /></span></span>
                  <span className="pilgrim-marker-label"><strong>{destination.shortName}</strong><small>{destination.distance} · {flowLabel(flow[destination.id])}</small></span>
                </button>
              ))}

              <div className="pilgrim-map-note"><LocateFixed size={13} /> Schematic route map · not to scale</div>
              <a className="pilgrim-map-directions" href={mapsLink(activeDestination?.name ?? 'Ramkund, Nashik')} target="_blank" rel="noreferrer"><Navigation size={13} /> Open map directions <ExternalLink size={11} /></a>
            </div>
            <div className="pilgrim-map-footer"><span><span className="pilgrim-legend-dot busy" />Busy</span><span><span className="pilgrim-legend-dot moderate" />Moderate</span><span><span className="pilgrim-legend-dot calm" />Calm</span><span className="pilgrim-map-date"><CalendarDays size={13} /> {peakLabel}</span></div>
          </div>

          <aside id="places" className="pilgrim-nearby-card">
            <div className="pilgrim-nearby-top"><div><span className="pilgrim-section-kicker">AROUND THE KUMBH</span><h2>Nearby sacred places</h2></div><span className="pilgrim-place-count">03</span></div>
            <p className="pilgrim-nearby-copy">Select a place to see current flow, travel options, and stays.</p>
            <div className="pilgrim-place-list">
              {destinations.map((destination, index) => (
                <button key={destination.id} className={`pilgrim-place-row ${activeDestinationId === destination.id ? 'is-active' : ''}`} onClick={() => selectDestination(destination.id)}>
                  <span className="pilgrim-place-number">0{index + 1}</span>
                  <span className="pilgrim-place-main"><strong>{destination.shortName}</strong><small>{destination.deity} · {destination.distance}</small></span>
                  <span className={`pilgrim-flow-pill flow-text-${flowLabel(flow[destination.id]).toLowerCase().replace(' ', '-')}`}><i />{flowLabel(flow[destination.id])}</span>
                  <ChevronRight size={15} className="pilgrim-row-arrow" />
                </button>
              ))}
            </div>
            <div className="pilgrim-live-callout">
              <div className="pilgrim-callout-icon"><ShieldCheck size={16} /></div>
              <div><strong>Plan with room to breathe</strong><span>Choose a quieter time or allow extra travel time on bathing days.</span></div>
            </div>
            <a className="pilgrim-official-link" href="https://simhasthamahakumbh.maharashtra.gov.in/live-event-schedule" target="_blank" rel="noreferrer">See official event schedule <ArrowRight size={14} /></a>
          </aside>
        </section>

        <section id="journey" className="pilgrim-journey-section">
          <div className="pilgrim-section-heading pilgrim-journey-heading">
            <div><span className="pilgrim-section-kicker">PLAN THE NEXT LEG</span><h2>{activeDestination ? `From Nashik to ${activeDestination.shortName}` : 'Where would you like to go?'}</h2></div>
            {activeDestination && <a href={activeDestination.infoUrl} target="_blank" rel="noreferrer" className="pilgrim-place-info-link">Place information <ExternalLink size={12} /></a>}
          </div>

          {activeDestination ? (
            <div className="pilgrim-travel-grid">
              <article className="pilgrim-travel-card">
                <div className="pilgrim-card-topline"><span className="pilgrim-card-icon"><Route size={17} /></span><span className="pilgrim-card-overline">ROUTE OVERVIEW</span><span className="pilgrim-distance-chip">{activeDestination.distance}</span></div>
                <h3>{activeDestination.routeHint}</h3>
                <p className="pilgrim-travel-muted">{activeDestination.deity} · {activeDestination.driveTime} by road, traffic dependent.</p>
                <div className="pilgrim-mode-switch" role="group" aria-label="Choose travel mode">
                  <button className={travelMode === 'bus' ? 'selected' : ''} onClick={() => setTravelMode('bus')}><BusFront size={15} /> State bus</button>
                  <button className={travelMode === 'car' ? 'selected' : ''} onClick={() => setTravelMode('car')}><CarFront size={15} /> Car / taxi</button>
                </div>
                <div className="pilgrim-route-advice">
                  {travelMode === 'bus' ? <BusFront size={17} /> : <CarFront size={17} />}
                  <span>{travelMode === 'bus' ? activeDestination.busInfo : 'Use the live road route for current diversions and traffic. During Simhastha, follow official parking and vehicle access advisories.'}</span>
                </div>
                <div className="pilgrim-estimated-journey"><span>Estimated journey</span><strong>{activeDestination.travelTime[travelMode]}</strong><small>Timing varies with traffic and event plans</small></div>
                <a className="pilgrim-action-link" href={travelMode === 'bus' ? 'https://msrtc.maharashtra.gov.in/' : mapsLink(activeDestination.name)} target="_blank" rel="noreferrer">{travelMode === 'bus' ? 'Check MSRTC services' : 'Open driving directions'} <ArrowRight size={14} /></a>
              </article>

              <article className="pilgrim-travel-card pilgrim-stay-card">
                <div className="pilgrim-card-topline"><span className="pilgrim-card-icon green"><Hotel size={17} /></span><span className="pilgrim-card-overline">STAY NEAR THE TEMPLE</span><span className="pilgrim-stay-check"><Check size={12} /> TRUST / OFFICIAL</span></div>
                <h3>{activeDestination.stayName}</h3>
                <p className="pilgrim-travel-muted">{activeDestination.stayInfo}</p>
                <div className="pilgrim-stay-note"><CircleHelp size={15} /><span>Availability and mela-period rules can change. Confirm directly before booking.</span></div>
                <a className="pilgrim-action-link" href={activeDestination.stayUrl} target="_blank" rel="noreferrer">View stay information <ArrowRight size={14} /></a>
              </article>

              <article className="pilgrim-travel-card pilgrim-flow-card">
                <div className="pilgrim-card-topline"><span className="pilgrim-card-icon warm"><Radio size={17} /></span><span className="pilgrim-card-overline">VISITOR FLOW</span><button className="pilgrim-info-button" onClick={() => setShowDataNote(true)} aria-label="About crowd data"><CircleHelp size={15} /></button></div>
                <div className="pilgrim-flow-reading"><strong>{flow[activeDestination.id]}</strong><span>/100</span><em>{flowLabel(flow[activeDestination.id])}</em></div>
                <div className="pilgrim-flow-meter"><span style={{ width: `${flow[activeDestination.id]}%` }} /></div>
                <p className="pilgrim-travel-muted">Flow index at {activeDestination.shortName}. Use this as a planning signal, not a queue-time promise.</p>
                <div className="pilgrim-flow-foot"><span><span className="pilgrim-small-live-dot" />Demo flow</span><span>Updated {lastUpdated || '—'}</span></div>
              </article>
            </div>
          ) : (
            <div className="pilgrim-choose-destination">
              <div className="pilgrim-choose-symbol"><MapPin size={21} /></div>
              <div><strong>Select a sacred place to build your route.</strong><span>Travel options and verified stay links will appear here.</span></div>
              <div className="pilgrim-quick-picks">{destinations.map((destination) => <button key={destination.id} onClick={() => selectDestination(destination.id)}>{destination.shortName}<ChevronRight size={13} /></button>)}</div>
            </div>
          )}
        </section>

        <section className="pilgrim-resources-section" aria-labelledby="pilgrim-resources-title">
          <div className="pilgrim-section-heading pilgrim-resources-heading">
            <div><span className="pilgrim-section-kicker">TRAVEL & STAY</span><h2 id="pilgrim-resources-title">Useful information, before you go.</h2></div>
            <p>Confirm schedules, accommodation availability, and event advisories with the official source before travelling.</p>
          </div>
          <div className="pilgrim-resources-grid">
            {travelResources.map((resource) => (
              <a key={resource.label} className="pilgrim-resource-link" href={resource.href} target="_blank" rel="noreferrer">
                <span><strong>{resource.label}</strong><small>{resource.description}</small></span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        <section className="pilgrim-planning-note">
          <div className="pilgrim-planning-icon"><CalendarDays size={17} /></div>
          <div><strong>Peak-day planning</strong><span>{peakLabel}. Crowd movement and access routes may change; check official updates again before you travel.</span></div>
          <a href="https://simhasthamahakumbh.maharashtra.gov.in/live-updates" target="_blank" rel="noreferrer">View live updates <ArrowRight size={14} /></a>
        </section>

        <footer className="pilgrim-footer">
          <span>© CrowdSense · Nashik pilgrimage planner</span>
          <span className="pilgrim-footer-note"><span className="pilgrim-small-live-dot" /> Only Nashik can show a recent local detector reading; other flow is illustrative.</span>
          <div><a href="https://simhasthamahakumbh.maharashtra.gov.in/" target="_blank" rel="noreferrer">Kumbh Authority</a><a href="https://nashik.gov.in/en/tourist-place/shree-saptashrungi-gad-vani/" target="_blank" rel="noreferrer">Nashik Tourism</a></div>
        </footer>
      </main>

      {showDataNote && (
        <div className="pilgrim-modal-backdrop" role="presentation" onClick={() => setShowDataNote(false)}>
          <div className="pilgrim-data-modal" role="dialog" aria-modal="true" aria-labelledby="crowd-data-title" onClick={(event) => event.stopPropagation()}>
            <button className="pilgrim-modal-close" onClick={() => setShowDataNote(false)} aria-label="Close"><X size={17} /></button>
            <span className="pilgrim-modal-icon"><Radio size={18} /></span>
            <span className="pilgrim-section-kicker">ABOUT THIS SIGNAL</span>
            <h2 id="crowd-data-title">Crowd flow data</h2>
            <p>{hasFreshDetector && detectorSnapshot ? `Nashik Kumbh uses a recent local COCO-SSD reading from ${detectorSnapshot.nodeName}: ${detectorSnapshot.peopleCount} people detected against a demo zone capacity of ${detectorSnapshot.capacity}.` : 'This prototype uses an animated demo signal for the regional map. When an operations user runs a camera detector on a Nashik event zone in this browser, its latest reading updates the Kumbh flow index for five minutes.'} Historical attendance data is not connected yet; add an approved dataset before using forecasts for travel decisions.</p>
            <div className="pilgrim-modal-source"><span><TrainFront size={15} /> Camera detections + historical data</span><ArrowDownRight size={15} /><strong>Verified area-level crowd estimate</strong></div>
            <button className="pilgrim-modal-done" onClick={() => setShowDataNote(false)}>Got it</button>
          </div>
        </div>
      )}
    </div>
  );
}
