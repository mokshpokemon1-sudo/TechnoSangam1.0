# TechnoSangam blueprint implementation status

This repository now contains a usable product demonstration for the blueprint's visitor and operations workflows. It is not a certified public-safety system. The uploaded blueprint itself flags several dates, locations, capacities, routes, gate assignments, and authorities for verification; all such items remain planning data until the responsible authority confirms them.

The visitor planner and operations console also include the full Kumbh Parisar reference supplied separately, dated 10 December 2026: Nashik ghat and riverbank register, Panchavati/Ramkund religious sites, published and indicative distances, Nashik and Trimbakeshwar parking routes, proposed Trimbakeshwar ghat areas, railway stations, facility categories, crowd-attention notes, pending confirmations, and official source links. The new visitor **Kumbh guide** and operations **Parisar reference** views keep those details available without treating them as live instructions.

The Shirdi visitor guide and **Shirdi plan** operations view now include the institution brief’s visitor-scale and seasonality references, trust service baseline, specifically documented Gate 1 / Gate 6 / Shani Gate facts, nearby religious circuit and route links, parking and transport map-layer requirements, proposed crowd-intelligence capabilities, beneficiary KPIs, implementation sequence, and source register. Gate assignments, pass rules, routes, capacities, facilities and counts remain subject to current Trust confirmation; the app does not issue or promise passes.

## Implemented in this prototype

- **Crowd map and sensing:** Browser-based people detection remains available. The visitor map accepts opt-in phone GPS, rounds coordinates to coarse cells, returns only aggregate counts, shows a cell only after at least three active app sessions, and expires sessions after two minutes. The operations console accepts manually reported occupancy, entries/exits, queue length, and wait time. Camera tracking IDs are local to an individual feed.
- **Visitor journey:** The map includes the four configured destinations, route and accommodation links, transport mode, approximate visit date, pass selection and cost summary, and a RoutePass-style advance registration request. Shirdi, Vani, and Trimbakeshwar fee/entry choices shown in the UI are estimates from the requested brief; checkout, payment, official ticket, QR issuance, and validation are not implemented.
- **Help and operations:** Visitors can save a local incident/help report. The operations command center provides overview, zones, registrations, institution profiles, candidate gate records, parking/transport, event calendar, medical/incident reports, analytics, and governance views. Operators can edit demo statuses, maintain manual readings, and export registration CSV.
- **Planning records:** Kumbh parking approaches, ghat names, event dates, proposed zones, and medical location candidates are represented as planning inputs. Each is labeled as unverified where operational reliance would be unsafe. Simple trend extrapolation is explicitly not an AI forecast.
- **Parisar guide:** Full published route and location registers are visible to visitors and operators; published distances are separated from indicative local estimates. Ghat riverbanks are defined by river flow. Parking routes are road-specific and include Park-and-Ride cautions. Proposed Trimbakeshwar ghat areas are not presented as final names or boundaries.
- **Shirdi institution brief:** Visitor-facing sacred-site circuit has indicative distances and live Google Maps mode links. Operations exposes documented Gate 1, Gate 6 and Shani Gate context, access/movement requirements, crowd-intelligence proposal, KPIs and staged pilot plan. Unconfirmed gate numbers and pass privileges are not published as valid instructions.
- **Conversational help:** Visitor and operations chatbot entry points are present. They are informational and do not dispatch emergency services or issue operational commands.

## Demo limitations and production blockers

- Operations records, incident reports, registrations, local approvals, audit entries, and dashboard state use the browser's `localStorage`. They are not shared across devices, backed up, protected by server-side access control, or durable as an authority record.
- GPS crowd aggregation is in-memory in the Node service. It is a coarse opt-in activity signal, not a total headcount; it loses state on process restart and is not configured as a durable, multi-instance shared store. Do not use it for evacuation, dispatch, or capacity decisions.
- No identity provider, role enforcement, multi-tenant isolation, immutable audit trail, approved data lifecycle, or administrator provisioning is wired up. The governance screen is a proposal, not a security boundary.
- Camera/device inputs are browser-side demonstrations. There are no installed authority CCTV feeds, multi-camera deduplication, identity matching, calibrated occupancy estimates, verified geofences, or automatically generated entry/exit counts in the operations console.
- No official gate/ghat/parking capacity, route closure, emergency corridor, hospital readiness, transport arrival, live train/bus, accommodation availability, or authority notification integration is connected. Candidate map data must be validated and published by its data owner.
- Shirdi crowd counts, gate procedures and nearby regional-site access are reference material only. Google Maps route links are live third-party directions and can change; they are not approved pedestrian or emergency routes.
- There is no payment processor, signed pass/QR system, scanner, anti-duplication workflow, refund flow, or real ticket issuance. A submitted request or locally changed status is not an approved pass.
- Incident reporting only stores a local record. It does not contact control rooms, medical teams, police, or emergency services; immediate emergencies must use official onsite/emergency channels.
- The analytics and forecast views work on demo/manual data only. No historical data warehouse, tested model, scenario simulation, or validated forecasting/alert thresholds are configured.

## Recommended delivery phases

1. Obtain signed, versioned source records from the relevant temple trusts and Kumbh/local authorities: boundaries, dates, gates, routes, capacities, parking, medical points, closures, public wording, and named data owners.
2. Deploy a secured backend with identity provider, role-based authorization, database, retention/consent policy, audit trail, API rate limits, monitoring, backup and recovery. Replace local-only operations storage and in-memory GPS aggregation.
3. Integrate and field-test approved camera, scanner, transport, and emergency systems; independently validate detector counts, zones, thresholds, accessibility, and fail-safe behavior before showing live statuses.
4. Implement payment and signed pass issuance only with the competent authority and payment provider; test verification, duplicate handling, offline operations, refunds, reconciliation, and support procedures.
5. Run controlled pilots at one approved site, measure accuracy and operational impact, conduct privacy/security review and load testing, train staff, then expand only after sign-off.

## Safe interpretation

Treat every unverified map item as a research/planning reference, never as a live instruction. This prototype is suitable for walkthroughs and requirements validation, not real crowd control or emergency response.
