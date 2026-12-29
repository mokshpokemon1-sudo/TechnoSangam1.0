import { useLanguage } from "../../lib/language";
import type { ReactNode } from 'react';
import {
  finalDetailsPendingConfirmation,
  indicativeDistancesFromRamkund,
  kumbhEvents,
  nashikGhats,
  nashikParking,
  parisarAttentionAreas,
  parisarFacilityCategories,
  parisarSources,
  publishedDistances,
  proposedTrimbakeshwarGhats,
  railwayStations,
  religiousSites,
  trimbakeshwarParking,
} from '../../lib/operations-data';

function ReferenceTable({ children }: { children: ReactNode }) {
  return <div className="parisar-table-wrap"><table className="parisar-table">{children}</table></div>;
}

export default function KumbhParisarGuide() {
  const { t } = useLanguage();
  const snanEvents = kumbhEvents.filter((event) => event.name.includes('Amrut'));

  return (
    <section id="parisar-guide" className="pilgrim-parisar-section" aria-labelledby="parisar-guide-title">
      <div className="pilgrim-section-heading pilgrim-parisar-heading">
        <div>
          <span className="pilgrim-section-kicker">KUMBH PARISAR · REFERENCE DATED 10 DECEMBER 2026</span>
          <h2 id="parisar-guide-title">{t("Ghats, access, parking and places")}</h2>
        </div>
        <a href={parisarSources[0].href} target="_blank" rel="noreferrer">{t("Check NTKMA updates")} <span aria-hidden="true">↗</span></a>
      </div>

      <div className="parisar-alert" role="note">
        This guide transcribes the attached reference. Map overlays use the NTKMA portal's published “show on map” targets for ghats, proposed ghat sites, parking and railway stations; they are point references, not surveyed boundaries. Dates, road assignments and facilities may change. The map does not show live closures, capacity or approved diversions; follow current NTKMA, police, volunteer and onsite signage. Do not rely only on ordinary navigation apps on Snan days.
      </div>

      <div className="parisar-overview-grid">
        <article><small>{t("EVENT PERIOD")}</small><strong>31 Oct 2026 – 24 Jul 2028</strong><span>{t("Dhwajarohan began 31 Oct 2026; major Mela period is listed as 15 Jun 2027–24 Jul 2028.")}</span></article>
        <article><small>NASHIK</small><strong>Godavari · Panchavati · Ramkund</strong><span>{t("Bathing areas are distributed along the Godavari riverfront.")}</span></article>
        <article><small>TRIMBAKESHWAR</small><strong>Jyotirlinga · Kushavarta Tirth</strong><span>{t("Kushavarta Tirth is the principal sacred bathing location.")}</span></article>
      </div>

      <div className="parisar-snan-dates" aria-label="Major Amrit Snan dates">
        {snanEvents.map((event) => <div key={event.id}><span>{event.centre}</span><strong>{new Date(`${event.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong><small>{event.name}</small></div>)}
      </div>

      <details className="parisar-disclosure">
        <summary><span>{t("Official Nashik ghat register")}</span><small>{t("17 listed ghats · riverbank only, not ritual assignment or capacity")}</small></summary>
        <p className="parisar-note">{t("Left and right bank mean the river’s direction of flow, not the visitor’s viewpoint. The reference does not establish final ritual allocations, bathing capacities or ghat-specific visitor limits.")}</p>
        <ReferenceTable><thead><tr><th>#</th><th>{t("Official ghat name")}</th><th>{t("Godavari riverbank")}</th></tr></thead><tbody>{nashikGhats.map((ghat, index) => <tr key={ghat.name}><td>{index + 1}</td><td>{ghat.name}</td><td>{ghat.riverbank}</td></tr>)}</tbody></ReferenceTable>
      </details>

      <details className="parisar-disclosure">
        <summary><span>{t("Ramkund and Panchavati sacred places")}</span><small>{t("13 locations and their context")}</small></summary>
        <div className="parisar-site-grid">{religiousSites.map((site) => <article key={site.name}><strong>{site.name}</strong><small>{site.location}</small><p>{site.note}</p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name}, Nashik, Maharashtra`)}`} target="_blank" rel="noreferrer">{t("Search current map listing ↗")}</a></article>)}</div>
      </details>

      <details className="parisar-disclosure">
        <summary><span>{t("Published distances and local estimates")}</span><small>{t("Government-published values separated from indicative estimates")}</small></summary>
        <h3>{t("Distances published by government sources")}</h3>
        <ReferenceTable><thead><tr><th>{t("From")}</th><th>{t("To")}</th><th>{t("Distance")}</th></tr></thead><tbody>{publishedDistances.map((row) => <tr key={`${row.from}-${row.to}`}><td>{row.from}</td><td>{row.to}</td><td>{row.distance}</td></tr>)}</tbody></ReferenceTable>
        <h3>{t("Indicative local-map estimates from Ramkund")}</h3>
        <p className="parisar-note">Independent-source estimates, not official surveyed distances. Actual route lengths vary with one-way roads, barricades and event access.</p>
        <ReferenceTable><thead><tr><th>{t("Destination")}</th><th>{t("Approximate distance")}</th></tr></thead><tbody>{indicativeDistancesFromRamkund.map((row) => <tr key={row.to}><td>{row.to}</td><td>{row.distance}</td></tr>)}</tbody></ReferenceTable>
      </details>

      <details className="parisar-disclosure">
        <summary><span>Nashik Park-and-Ride and ghat access</span><small>8 road-specific outer-to-inner parking routes</small></summary>
        <p className="parisar-alert compact">Use only the designated parking on your approach road. When Park-and-Ride is in force, take the official shuttle from outer to inner parking, then walk to the listed ghat using official directions. Do not drive toward the ghats expecting nearby parking or cross the city to use another approach. Shuttle times and Amrit Snan arrangements may change.</p>
        <ReferenceTable><thead><tr><th>{t("Approach road")}</th><th>{t("Outer parking")}</th><th>{t("Inner parking")}</th><th>Ghat assigned / listed</th></tr></thead><tbody>{nashikParking.map((route) => <tr key={route.id}><td>{route.approach}</td><td>{route.outer}</td><td>{route.inner}</td><td>{route.ghat}</td></tr>)}</tbody></ReferenceTable>
      </details>

      <details className="parisar-disclosure">
        <summary><span>Trimbakeshwar parking and proposed ghats</span><small>4 approach routes · proposed bathing areas only</small></summary>
        <h3>Official parking routes</h3>
        <p className="parisar-note">After inner parking, follow official signs toward Kushavarta Tirth and designated ghats. Final ghat names have not been assigned to the proposed approach-route areas.</p>
        <ReferenceTable><thead><tr><th>Approach route</th><th>{t("Outer parking")}</th><th>{t("Inner parking")}</th></tr></thead><tbody>{trimbakeshwarParking.map((route) => <tr key={route.id}><td>{route.approach}</td><td>{route.outer}</td><td>{route.inner}</td></tr>)}</tbody></ReferenceTable>
        <h3>{t("Proposed ghat areas")}</h3>
        <ReferenceTable><thead><tr><th>Approach route</th><th>{t("Proposed area name")}</th><th>{t("Area")}</th></tr></thead><tbody>{proposedTrimbakeshwarGhats.map((ghat) => <tr key={ghat.id}><td>{ghat.approach}</td><td>{ghat.name}</td><td>{ghat.areaSqm.toLocaleString('en-IN')} sq. m</td></tr>)}</tbody></ReferenceTable>
        <p className="parisar-alert compact">These areas are proposed. Final names, exact operational boundaries and event-day allocation depend on a subsequent NTKMA announcement.</p>
      </details>

      <details className="parisar-disclosure">
        <summary><span>Rail, facilities and crowd-planning notes</span><small>Stations, directory categories and areas needing attention</small></summary>
        <p className="parisar-note">Nashik to Trimbakeshwar is approximately 28 km by road. Ordinary-day transport includes buses and taxis; during the Mela, NTKMA’s transport plan governs. Pick-up points, shuttle arrangements and onward station transport were not yet published in the reference.</p>
        <div className="parisar-station-grid">{railwayStations.map((station) => <span key={station}>{station}</span>)}</div>
        <h3>Official facilities directory categories</h3>
        <div className="parisar-category-grid">{parisarFacilityCategories.map((category) => <span key={category}>{category}</span>)}</div>
        <p className="parisar-note">The directory is being updated; check the official portal for facility locations and availability.</p>
        <h3>Areas requiring special attention</h3>
        <div className="parisar-site-grid">{parisarAttentionAreas.map((area) => <article key={area.area}><strong>{area.area}</strong><p>{area.details}</p></article>)}</div>
      </details>

      <details className="parisar-disclosure">
        <summary><span>Details awaiting final official confirmation</span><small>{finalDetailsPendingConfirmation.length} items</small></summary>
        <ul className="parisar-pending-list">{finalDetailsPendingConfirmation.map((item) => <li key={item}>{item}</li>)}</ul>
        <p className="parisar-note">For travel, confirm the latest NTKMA announcements and live facilities/parking directory, then follow police, volunteers and event signage.</p>
      </details>

      <div className="parisar-source-links" aria-label={t("Official reference links")}>
        <strong>{t("Official reference links")}</strong>
        {parisarSources.map((source) => <a key={source.href} href={source.href} target="_blank" rel="noreferrer">{source.label}<span aria-hidden="true">↗</span></a>)}
      </div>
    </section>
  );
}
