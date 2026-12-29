import { useLanguage } from "../../lib/language";
import {
  shirdiCrowdScale,
  shirdiExistingServices,
  shirdiMobilityLayers,
  shirdiMovementRequirements,
  shirdiReligiousNodes,
  shirdiSources,
  shirdiSurgeWindows,
} from '../../lib/operations-data';

const shirdiOrigin = 'Shri Saibaba Samadhi Mandir, Shirdi';

const mapsRoute = (destination: string, mode: 'driving' | 'two-wheeler' | 'walking') =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(shirdiOrigin)}&destination=${encodeURIComponent(destination)}&travelmode=${mode}`;

export default function ShirdiInstitutionGuide() {
  const { t } = useLanguage();
  return (
    <section id="shirdi-guide" className="pilgrim-parisar-section" aria-labelledby="shirdi-guide-title">
      <div className="pilgrim-section-heading pilgrim-parisar-heading">
        <div>
          <span className="pilgrim-section-kicker">SHIRDI · INSTITUTION BRIEF · REFERENCE CUT-OFF 10 DECEMBER 2026</span>
          <h2 id="shirdi-guide-title">{t("Sai Sansthan visit and crowd guide")}</h2>
        </div>
        <a href="https://sai.org.in/en/temple-complex" target="_blank" rel="noreferrer">{t("Check Sansthan updates")} <span aria-hidden="true">↗</span></a>
      </div>

      <div className="parisar-alert" role="note">
        {t("Planning reference, not an official communication or approved crowd-control plan. Gate names, procedures, routes, facilities and counts may change. TechnoSangam does not sell or issue passes, promise privileged entry, or decide gate assignments. Follow current Sansthan instructions and on-site signage.")}
      </div>

      <div className="parisar-overview-grid">
        <article><small>{t("INSTITUTION")}</small><strong>Shri Saibaba Sansthan Trust</strong><span>{t("Temple administration, darshan, devotee amenities, accommodation and associated welfare services.")}</span></article>
        <article><small>{t("PUBLISHED DAILY REFERENCE")}</small><strong>{shirdiCrowdScale.averageDailyReference}</strong><span>{shirdiCrowdScale.festivalDailyReference}; not a verified live count.</span></article>
        <article><small>{t("HISTORIC PEAK EXAMPLE")}</small><strong>{shirdiCrowdScale.recentFestivalReference}</strong><span>{t("Defined holiday-period count, not an annual estimate.")}</span></article>
      </div>

      <details className="parisar-disclosure">
        <summary><span>{t("Temple complex and nearby religious circuit")}</span><small>{t("Indicative route bands · open live directions before travel")}</small></summary>
        <p className="parisar-note">{t("Distances are indicative road/walk planning bands from the brief, not certified live Google Maps measurements. Exact route length depends on entrance, current one-way rules, closures and travel mode. A motor-vehicle or walking route may be unavailable in a restricted temple zone.")}</p>
        <div className="shirdi-node-grid">
          {shirdiReligiousNodes.map((node) => (
            <article className="shirdi-node-card" key={node.id}>
              <div className="shirdi-node-heading"><strong>{node.name}</strong><span>{node.distance}</span></div>
              <small>{node.regional ? 'Regional circuit · verify before listing' : 'Temple precinct'}</small>
              <p>{node.access}</p>
              <p><b>{t("Planning treatment:")}</b> {node.treatment}</p>
              <div className="shirdi-route-links" aria-label={`Live map routes to ${node.name}`}>
                {([['driving', 'Car'], ['two-wheeler', 'Two-wheeler'], ['walking', 'Walk']] as const).map(([mode, label]) => (
                  <a key={mode} href={mapsRoute(node.mapsName, mode)} target="_blank" rel="noreferrer">{label} ↗</a>
                ))}
              </div>
            </article>
          ))}
        </div>
      </details>

      <details className="parisar-disclosure">
        <summary><span>{t("What the Trust already operates")}</span><small>{t("Existing digital and devotee services")}</small></summary>
        <div className="parisar-site-grid">
          {shirdiExistingServices.map((service) => <article key={service.title}><strong>{service.title}</strong><p>{service.detail}</p></article>)}
        </div>
        <p className="parisar-note">The brief’s public-source review does not establish a complete, integrated, real-time AI crowd platform across every gate.</p>
      </details>

      <details className="parisar-disclosure">
        <summary><span>{t("Parking, roads and visitor movement")}</span><small>{t("Separate GIS layers · no invented capacities or access claims")}</small></summary>
        <p className="parisar-note">The reference calls for distinct map layers rather than a single parking pin layer:</p>
        <div className="parisar-category-grid">{shirdiMobilityLayers.map((layer) => <span key={layer}>{layer}</span>)}</div>
        <ul className="parisar-pending-list">{shirdiMovementRequirements.map((item) => <li key={item}>{item}</li>)}</ul>
        <p className="parisar-alert compact">Parking sites, gate-to-node distances, capacities, accessible drop-offs and event-day routes are not supplied as confirmed locations here. Follow the current authority-issued traffic plan.</p>
      </details>

      <details className="parisar-disclosure">
        <summary><span>{t("Seasonality and operating context")}</span><small>Planning baseline should segment ordinary and peak days</small></summary>
        <p className="parisar-note">The brief recommends maintaining daily counts by weekday, weekend, festival, aarti window and special event. Do not extrapolate a short holiday peak into an annual estimate.</p>
        <div className="parisar-category-grid">{shirdiSurgeWindows.map((window) => <span key={window}>{window}</span>)}</div>
        <p className="parisar-note">The published average and festival references above may not represent the latest year-round count. Confirm figures and dates with the Trust before publication.</p>
      </details>

      <div className="parisar-source-links" aria-label="Shirdi official reference links">
        <strong>{t("Official source links")}</strong>
        {shirdiSources.map((source) => <a key={source.href} href={source.href} target="_blank" rel="noreferrer">{source.label}<span aria-hidden="true">↗</span></a>)}
      </div>
    </section>
  );
}
