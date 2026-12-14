export type VerificationState = 'planning' | 'provisional' | 'needs-authority-confirmation';

export interface InstitutionRecord {
  id: string;
  name: string;
  shortName: string;
  type: 'Temple' | 'Event';
  deityOrEvent: string;
  authority: string;
  website: string;
  location: string;
  operatingHours: string;
  festivalCalendar: string;
  verification: VerificationState;
  sites: string[];
}

export interface VisitorRegistration {
  id: string;
  institutionId: string;
  institutionName: string;
  visitDate: string;
  arrivalTime: string;
  groupSize: number;
  visitorNames?: string[];
  passCategory: string;
  vehicleType: string;
  vehicleCount: number;
  assistance: string;
  language: string;
  createdAt: number;
  status: 'submitted' | 'reviewed' | 'cancelled';
}

export interface IncidentRecord {
  id: string;
  type: string;
  location: string;
  details: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'acknowledged' | 'closed';
  createdAt: number;
  updatedAt: number;
}

export interface ManualZoneReport {
  zoneId: string;
  zoneName: string;
  count: number;
  entries: number;
  exits: number;
  queueLength: number | null;
  waitingMinutes: number | null;
  reportedAt: number;
  reporter: string;
}

export interface AuditRecord {
  id: string;
  action: string;
  actor: string;
  createdAt: number;
}

export interface TransportUpdate {
  id: string;
  source: string;
  origin: string;
  destination: string;
  mode: string;
  arrivalTime: string;
  capacity: number;
  status: 'planned' | 'arrived' | 'delayed' | 'cancelled';
  updatedAt: number;
}

export interface OperationsStore {
  registrations: VisitorRegistration[];
  incidents: IncidentRecord[];
  manualReports: ManualZoneReport[];
  auditLog: AuditRecord[];
  gateStatus: Record<string, 'open' | 'closed' | 'restricted'>;
  parkingStatus: Record<string, 'unknown' | 'available' | 'full' | 'closed'>;
  parkingOccupancy: Record<string, { capacity: number; occupied: number; checkedAt: number }>;
  transportUpdates: TransportUpdate[];
  localApprovals: Record<string, 'draft' | 'approved' | 'rejected'>;
  zoneThresholds: Record<string, number>;
}

export interface DestinationCrowdSignal {
  destinationId: 'trimbakeshwar' | 'saptashrungi' | 'shirdi';
  zoneName: string;
  count: number;
  warningThreshold: number | null;
  thresholdLoadPercent: number | null;
  reportedAt: number;
}

export const OPERATIONS_STORAGE_KEY = 'crowdsense_operations_demo_v1';
export const OPERATIONS_EVENT = 'crowdsense:operations-updated';

export const institutions: readonly InstitutionRecord[] = [
  {
    id: 'shirdi', name: 'Shri Saibaba Sansthan, Shirdi', shortName: 'Shirdi', type: 'Temple', deityOrEvent: 'Shri Sai Baba',
    authority: 'Shri Saibaba Sansthan Trust · confirm current data owner', website: 'https://sai.org.in/', location: 'Shirdi, Rahata Taluka, Ahilyanagar district',
    operatingHours: 'Not verified · confirm with the Trust', festivalCalendar: 'Ram Navami, Guru Purnima, Vijayadashami / Dussehra, Christmas–New Year and major holiday weekends · verify dates',
    verification: 'needs-authority-confirmation',
    sites: ['Shri Sai Baba Samadhi Mandir', 'Dwarkamai', 'Gurusthan', 'Chavadi', 'Lendi Baug', 'Khandoba Temple (confirm access)', 'Sai Tapobhumi, Pimpargaon / Kopargaon side (verify public name, pin and managing trust)', 'Kopargaon religious nodes (verify official names, hours and road approach)'],
  },
  {
    id: 'trimbakeshwar', name: 'Shri Trimbakeshwar Jyotirlinga Temple', shortName: 'Trimbakeshwar', type: 'Temple', deityOrEvent: 'Lord Shiva',
    authority: 'Trimbakeshwar Devasthan Trust · confirm current data owner', website: 'https://trimbakeshwartrust.com/', location: 'Trimbak, Nashik district',
    operatingHours: 'Not verified · confirm with the Trust', festivalCalendar: 'Simhastha events and temple festivals · verify calendar',
    verification: 'needs-authority-confirmation',
    sites: ['Shri Trimbakeshwar Jyotirlinga', 'Kushavarta Tirth', 'Ganga Godavari Temple (verify pin)', 'Sant Nivruttinath Samadhi', 'Swami Samarth Gurupeeth (verify listing)', 'Nilambika / Dattatreya / Matamba shrine (verify)', 'Kedareshwar shrine (verify)', 'Neel Parvat shrines (information only; not a diversion route)', 'Dindraman / Kameshwar (verify)'],
  },
  {
    id: 'vani', name: 'Saptashrungi Devi Temple, Vani', shortName: 'Vani', type: 'Temple', deityOrEvent: 'Goddess Saptashrungi',
    authority: 'Saptashrungi Gad management · confirm official authority', website: 'https://nashik.gov.in/en/tourist-place/saptashrungi/', location: 'Nanduri, Kalwan Taluka, Nashik district',
    operatingHours: 'Not verified · confirm locally', festivalCalendar: 'Chaitra and Ashwin Navratri · verify dates and access',
    verification: 'needs-authority-confirmation',
    sites: ['Saptashrungi Devi Mandir', 'Kalikund', 'Suryakund', 'Dattatreya Kund', 'Nanduri base village', 'Markandeya Hill (information only; confirm safe public access)'],
  },
  {
    id: 'nashik-kumbh', name: 'Nashik–Trimbakeshwar Simhastha Kumbh Mela', shortName: 'Nashik Kumbh', type: 'Event', deityOrEvent: 'Simhastha 2027–2028',
    authority: 'Nashik–Trimbakeshwar Kumbh Mela Authority · proposed role hierarchy', website: 'https://simhasthamahakumbh.maharashtra.gov.in/', location: 'Nashik / Panchavati and Trimbakeshwar operational centres',
    operatingHours: 'Event-specific · verify official notifications', festivalCalendar: 'Planning calendar shown below · all dates require confirmation',
    verification: 'planning',
    sites: ['Nashik / Panchavati', 'Tapovan / proposed Sadhugram', 'Ramkund and Godavari ghats', 'Trimbakeshwar', 'Kushavarta Tirth', 'Proposed Trimbakeshwar Sadhugram'],
  },
];

export const shirdiCrowdScale = {
  researchCutoff: '10 December 2026',
  averageDailyReference: 'Approximately 25,000 devotees',
  festivalDailyReference: 'Above 1,00,000 devotees on festival days',
  recentFestivalReference: 'Over 8 lakh devotees, 25 Dec 2025–2 Jan 2026',
  note: 'Published planning references only; confirm the latest figures with the Trust. The holiday-period total is not an annual estimate.',
} as const;

export const shirdiSurgeWindows = [
  'Ram Navami', 'Guru Purnima', 'Vijayadashami / Dussehra', 'Christmas–New Year', 'Major holiday weekends',
] as const;

export const shirdiExistingServices = [
  { title: 'Online services', detail: 'Darshan, aarti, accommodation and visitor information; online darshan includes identity verification.' },
  { title: 'Paid Darshan Pass kiosks', detail: 'Trust material describes four kiosks near Entry Gate 1, plus facilities at the PRO office near Gate 6 and accommodation locations.' },
  { title: 'Trust facilities', detail: 'Darshan lanes, prasadalaya, donation and prasad counters, accommodation, hospitals, education and welfare services.' },
  { title: 'Technology baseline', detail: 'Public evidence in the reference does not establish one integrated, real-time AI crowd platform across every gate.' },
] as const;

export const shirdiGates = [
  {
    id: 'shirdi-gate-1', gate: 'Entry Gate 1 · kiosk point',
    verifiedInfo: 'Trust material reports four Paid Darshan Pass kiosks near Entry Gate 1.',
    integrationOpportunity: 'Queue length, kiosk workload, authorized pass-validation throughput and multilingual directions.',
    note: 'Current layout, approach, active entry use and accessibility require confirmation.',
  },
  {
    id: 'shirdi-gate-6', gate: 'Gate 6 · PRO office',
    verifiedInfo: 'PRO office with a self-service kiosk and digital payment facility is documented near Gate 6.',
    integrationOpportunity: 'Pass issue-to-entry reconciliation, queue estimates and counter workload dashboard.',
    note: 'Paid-pass operations and exact current procedure must be reconfirmed with the Trust.',
  },
  {
    id: 'shirdi-shani-gate', gate: 'Shani Gate · verification point',
    verifiedInfo: 'Trust terms identify this as the online darshan acknowledgement and original-ID verification gate.',
    integrationOpportunity: 'Pre-arrival verification checklist, arrival-window alerts, occupancy and misroute warnings.',
    note: 'Gate names, verification process and active entry point can change; always follow current Trust instructions.',
  },
  {
    id: 'shirdi-other-gates', gate: 'Other gate points · unnumbered',
    verifiedInfo: 'No other numbered gate or privilege is assigned in this register.',
    integrationOpportunity: 'Authority-editable directory for status, purpose, accessibility and live closure flags.',
    note: 'Do not publish a gate number, pass privilege or visitor route unless the current Sansthan plan confirms it.',
  },
] as const;

export const shirdiReligiousNodes = [
  { id: 'samadhi', name: 'Shri Sai Baba Samadhi Mandir', distance: 'Primary destination', access: 'Highest-priority crowd node.', treatment: 'Core occupancy, queue, entry/exit and emergency coverage.', mapsName: 'Shri Saibaba Samadhi Mandir, Shirdi', regional: false },
  { id: 'dwarkamai', name: 'Dwarkamai', distance: '≈0.2–0.4 km walk', access: 'Inside/adjacent temple precinct; vehicle access is generally not a useful routing mode.', treatment: 'Pedestrian route sequencing; prevent reverse-flow at narrow passages.', mapsName: 'Dwarkamai, Shirdi', regional: false },
  { id: 'gurusthan', name: 'Gurusthan', distance: '≈0.2–0.5 km walk', access: 'Temple-precinct pedestrian circuit; use signed route.', treatment: 'Dwell-time and internal circulation monitoring.', mapsName: 'Gurusthan, Shirdi', regional: false },
  { id: 'chavadi', name: 'Chavadi', distance: '≈0.2–0.4 km walk', access: 'Temple-precinct pedestrian circuit.', treatment: 'Timed flow coordination with precinct operations.', mapsName: 'Chavadi, Shirdi', regional: false },
  { id: 'lendi-baug', name: 'Lendi Baug', distance: '≈0.3–0.7 km walk', access: 'Temple complex / nearby precinct; confirm the current pedestrian entry.', treatment: 'Pathway occupancy, shade, water and accessibility information.', mapsName: 'Lendi Baug, Shirdi', regional: false },
  { id: 'khandoba', name: 'Khandoba Temple', distance: '≈0.5–1.5 km', access: 'Short local road/walk route; exact origin gate matters.', treatment: 'Optional circuit stop only after Trust/local authority confirms access and safe capacity.', mapsName: 'Khandoba Temple, Shirdi', regional: false },
  { id: 'sai-tapobhumi', name: 'Sai Tapobhumi, Pimpargaon / Kopargaon side', distance: '≈15–25 km road planning band', access: 'Regional trip; verify the exact public name, institution pin, managing trust and access before listing.', treatment: 'Voluntary itinerary stop only when open and approved; never an overflow queue destination.', mapsName: 'Sai Tapobhumi, Pimpargaon, Kopargaon, Maharashtra', regional: true },
  { id: 'kopargaon', name: 'Kopargaon religious nodes / town centre', distance: '≈15–20 km road planning band', access: 'Regional connector, not a temple-specific pin; verify names, opening hours and road approach.', treatment: 'Create verified point-of-interest records before publication.', mapsName: 'Kopargaon, Maharashtra', regional: true },
] as const;

export const shirdiMobilityLayers = [
  'Trust parking', 'Public parking', 'Bus drop-off', 'Taxi / auto stands', 'Railway-station arrival corridor', 'Bus-stand arrival corridor',
] as const;

export const shirdiMovementRequirements = [
  'Map a parking-to-gate walking route, not only the vehicle route.',
  'Show accessible drop-off and wheelchair / elderly assistance only after Trust confirmation.',
  'Record pedestrian and vehicle entry / exit counts as separate streams at each operational gate.',
  'Communicate only authority-issued closures and one-way pedestrian routes; never route visitors through closed or private areas.',
  'Do not publish unverified parking capacity, exact gate-to-node distances or universal vehicle-access claims.',
] as const;

export const shirdiCapabilities = [
  { title: 'Live crowd intelligence', detail: 'Anonymous people counts, zone occupancy, queue length, density bands, entry/exit rate and congestion heatmaps; no facial recognition by default.' },
  { title: 'Queue forecasting', detail: 'Waiting-time bands based on arrival and service rates, authorized pass category, aarti schedule and historical patterns.' },
  { title: 'Gate and pass orchestration', detail: 'Trust-controlled QR verification, active-gate mapping, wrong-gate alerts, duplicate-scan detection and audit trail.' },
  { title: 'Devotee journey planner', detail: 'Official temple map, walking distances, confirmed accessible routes, facilities, toilets, drinking water, medical help and lost-and-found.' },
  { title: 'Role-specific operations', detail: 'Separate views for Trust command, security, queue supervisors, medical teams, facilities and the public information desk.' },
  { title: 'Emergency response workflow', detail: 'SOS, geolocated incident, ambulance dispatch, missing-person workflow and crowd-flow isolation with role-restricted personal data.' },
  { title: 'Planning analytics', detail: 'Daily / weekly footfall, festival comparisons, bottleneck heatmaps, service-level reporting and infrastructure planning.' },
] as const;

export const shirdiBeneficiaryKpis = [
  { beneficiary: 'Devotees', value: 'Clear route/pass instructions, less uncertainty, safety and facility discovery.', kpis: 'Queue time · wrong-gate rate · help requests resolved' },
  { beneficiary: 'Sansthan administration', value: 'One operational picture across gates, queues and facilities.', kpis: 'Peak occupancy · throughput · incident response time' },
  { beneficiary: 'Police / security', value: 'Early warning for density build-up and reverse flow.', kpis: 'Alert lead time · crowd-pressure events · evacuation readiness' },
  { beneficiary: 'Medical / ambulance', value: 'Incident geolocation and dispatch coordination.', kpis: 'Dispatch time · location accuracy · case closure' },
  { beneficiary: 'Local businesses / transport', value: 'Arrival/departure information without directing crowds into unsafe areas.', kpis: 'Transport dwell · parking turnover · congestion' },
  { beneficiary: 'District administration', value: 'Evidence for festival planning and resource allocation.', kpis: 'Daily footfall accuracy · facility utilisation' },
] as const;

export const shirdiImplementationPhases = [
  { title: '1 · Discovery and MoU', detail: 'Confirm Trust sponsor, permissions, camera access, current gate map, pass APIs and data-retention policy.' },
  { title: '2 · Baseline survey', detail: 'Map every gate, queue lane, parking area, medical point, facility and internal pedestrian path.' },
  { title: '3 · Controlled pilot', detail: 'Pilot one or two high-traffic gates and one queue zone; compare automated counts against manual counts.' },
  { title: '4 · Approved integration', detail: 'Integrate official pass verification only after written API and data-sharing approval.' },
  { title: '5 · Expansion', detail: 'Expand to the full temple complex and regional circuit only after accuracy and safety acceptance.' },
] as const;

export const shirdiSources = [
  { label: 'Sansthan · Temple Complex', href: 'https://sai.org.in/en/temple-complex' },
  { label: 'Sansthan · New Initiatives', href: 'https://sai.org.in/en/content/shree-saibaba-sansthan-shirdi-%E2%80%93-new-initiatives' },
  { label: 'Sansthan · Terms & Conditions', href: 'https://sai.org.in/en/terms-and-conditions' },
  { label: 'Sansthan · Shirdi Festival report', href: 'https://sai.org.in/en/news-detail/shirdi-festival-records-8-lakh-devotees-shri-saibaba-sansthan-receives-%E2%82%B92329-crore-donations' },
  { label: 'Sansthan · Annual Report FY 2023–24', href: 'https://sai.org.in/sites/default/files/Annual%20Report%20FY%202023-24%20Final.pdf' },
] as const;

export const nashikParking = [
  { id: 'nashik-mumbai-road', centre: 'Nashik', approach: 'Mumbai Road', outer: 'Rajur Bahula Parking 1 and 2', inner: 'Mahamarg Bus Stand', ghat: 'Lakshminarayan Ghat' },
  { id: 'nashik-pune-road', centre: 'Nashik', approach: 'Pune Road', outer: 'Moh and Chincholi', inner: 'ISP Ground and Pune Road Inner Parking 2', ghat: 'Dasak Ghat' },
  { id: 'nashik-dhule-road', centre: 'Nashik', approach: 'Dhule Road', outer: 'Dhule Road Parking 1 and 2', inner: 'Yuva Festival Ground', ghat: 'To be announced' },
  { id: 'nashik-sambhajinagar-road', centre: 'Nashik', approach: 'Chh. Sambhajinagar Road', outer: 'Bardi Parking 1 and 2', inner: 'Madsangvi Parking 1 and 2', ghat: 'Nandur Dasak Ghat' },
  { id: 'nashik-peth-road', centre: 'Nashik', approach: 'Peth Road', outer: 'Ramshej', inner: 'Peth-Dindori Inner Parking 1 and 2', ghat: 'Anandvalli Ghat 2' },
  { id: 'nashik-dindori-road', centre: 'Nashik', approach: 'Dindori Road', outer: 'Dhakambe', inner: 'Peth-Dindori Inner Parking 1 and 2', ghat: 'Anandvalli Ghat 2' },
  { id: 'nashik-gangapur-road', centre: 'Nashik', approach: 'Gangapur Road', outer: 'Tomato Market', inner: 'NMC School', ghat: 'To be announced' },
  { id: 'nashik-trimbakeshwar-road', centre: 'Nashik', approach: 'Trimbakeshwar Road', outer: 'No separate outer parking listed', inner: 'Idgah Maidan', ghat: 'Talkuteshwar Ghat (downstream)' },
] as const;

export const trimbakeshwarParking = [
  { id: 'trimbak-mumbai-ghoti', centre: 'Trimbakeshwar', approach: 'Mumbai via Ghoti', outer: 'Bhilmal, Pahine and Samundi', inner: 'Mumbai Route Inner Parking', ghat: 'Final ghat assignment not published' },
  { id: 'trimbak-gujarat', centre: 'Trimbakeshwar', approach: 'Gujarat route', outer: 'Amboli', inner: 'Sapgaon', ghat: 'Final ghat assignment not published' },
  { id: 'trimbak-saputara', centre: 'Trimbakeshwar', approach: 'Saputara / Vani / Dindori route', outer: 'Rohile', inner: 'Talwade', ghat: 'Final ghat assignment not published' },
  { id: 'trimbak-sambhajinagar', centre: 'Trimbakeshwar', approach: 'Chh. Sambhajinagar / Pune route', outer: 'Khambale Parking 1 and 2', inner: 'Anjaneri', ghat: 'Final ghat assignment not published' },
] as const;

export const parkingRoutes = [...nashikParking, ...trimbakeshwarParking] as const;

export const nashikGhats = [
  { name: 'Ramtirth (Ramkund)', riverbank: 'Left bank', latitude: 20.008059, longitude: 73.792475 },
  { name: 'Anandvalli Ghat 1', riverbank: 'Left bank', latitude: 20.01901, longitude: 73.745786 },
  { name: 'Anandvalli Ghat 2', riverbank: 'Left bank', latitude: 20.0197, longitude: 73.746792 },
  { name: 'Anandvalli Ghat', riverbank: 'Right bank', latitude: 20.018229, longitude: 73.746896 },
  { name: 'Gandhi Talao Ghat', riverbank: 'Right bank', latitude: 20.007265, longitude: 73.791504 },
  { name: 'Gandhi Talao Ghats', riverbank: 'Left bank', latitude: 20.007966, longitude: 73.791792 },
  { name: 'June Bhaji Patangan Ghats', riverbank: 'Left bank', latitude: 20.006468, longitude: 73.792842 },
  { name: 'Rokdoba Maidan Ghat', riverbank: 'Right bank', latitude: 20.003582, longitude: 73.793255 },
  { name: 'Mhasoba Patangan Ghats', riverbank: 'Left bank', latitude: 20.005026, longitude: 73.793308 },
  { name: 'Gauri Patangan Ghat', riverbank: 'Left bank', latitude: 20.003643, longitude: 73.794064 },
  { name: 'Talkuteshwar Ghat (upstream)', riverbank: 'Right bank', latitude: 20.001402, longitude: 73.79837 },
  { name: 'Talkuteshwar Ghat (downstream)', riverbank: 'Right bank', latitude: 20.001425, longitude: 73.800466 },
  { name: 'Lakshminarayan Ghat', riverbank: 'Right bank', latitude: 20.000092, longitude: 73.80996 },
  { name: 'Kapila Sangam Ghat', riverbank: 'Left bank', latitude: 20.000276, longitude: 73.814348 },
  { name: 'Takli Sangam Ghat', riverbank: 'Right bank', latitude: 19.988807, longitude: 73.824661 },
  { name: 'Nandur Dasak Ghat', riverbank: 'Left bank', latitude: 19.989695, longitude: 73.846977 },
  { name: 'Dasak Ghat', riverbank: 'Right bank', latitude: 19.988608, longitude: 73.847745 },
] as const;

export const proposedTrimbakeshwarGhats = [
  { id: 'mumbai-route', approach: 'Mumbai route via Ghoti', name: 'Proposed Ghat - Mumbai Route', areaSqm: 9380, latitude: 19.943939, longitude: 73.541447 },
  { id: 'gujarat-route', approach: 'Gujarat route', name: 'Proposed Ghat - Gujarat Route', areaSqm: 10612, latitude: 19.944247, longitude: 73.538742 },
  { id: 'saputara-route', approach: 'Saputara route', name: 'Proposed Ghat - Saputara Route', areaSqm: 10840, latitude: 19.947067, longitude: 73.547356 },
  { id: 'sambhajinagar-route', approach: 'Chh. Sambhajinagar and Pune route', name: 'Proposed Ghat - Chh. Sambhajinagar Route', areaSqm: 11637, latitude: 19.947917, longitude: 73.549614 },
] as const;

export const religiousSites = [
  { name: 'Ganga Godavari Mandir', location: 'Adjacent to Ramkund', note: 'Immediately beside Ramkund.' },
  { name: 'Kapaleshwar Mahadev Temple', location: 'Near Ramkund', note: 'Important Shiva temple close to the Ramkund area.' },
  { name: 'Naroshankar Temple', location: 'Godavari riverfront area', note: 'Historic riverfront temple.' },
  { name: 'Sundarnarayan Temple', location: 'Historic old Nashik', note: 'Important historic temple.' },
  { name: 'Kalaram Mandir', location: 'Panchavati', note: 'One of the major religious landmarks in Panchavati.' },
  { name: 'Sita Gufa', location: 'Panchavati', note: 'Narrow cave-like site; visitor movement needs attention.' },
  { name: 'Gora Ram Mandir', location: 'Panchavati', note: 'Religious site in the Panchavati area.' },
  { name: 'Dutondya Maruti Temple', location: 'Panchavati area', note: 'Religious site in the Panchavati area.' },
  { name: 'Ahilyaram Temple', location: 'Old Nashik religious area', note: 'Religious site in the old Nashik area.' },
  { name: 'Murlidhar Temple', location: 'Panchavati area', note: 'Religious site in the Panchavati area.' },
  { name: 'Nilkantheshwar Temple', location: 'Nashik religious area', note: 'Religious site in Nashik.' },
  { name: 'Talkuteshwar Temple', location: 'Godavari ghat vicinity', note: 'Temple near the ghat area.' },
  { name: 'Lakshmana Temple', location: 'Tapovan', note: 'Tapovan is associated with the Kapila-Godavari confluence and planned Sadhugram.' },
] as const;

export const publishedDistances = [
  { from: 'Ramkund', to: 'Nashik Central Bus Stand', distance: 'Approx. 2 km' },
  { from: 'Kalaram Mandir', to: 'Nashik Central Bus Stand', distance: 'Approx. 3 km' },
  { from: 'Kalaram Mandir', to: 'Sundarnarayan Temple', distance: 'Approx. 1.5 km' },
  { from: 'Kalaram Mandir', to: 'Kapaleshwar Mahadev Temple', distance: 'Approx. 1.8 km' },
  { from: 'Nashik city', to: 'Trimbakeshwar', distance: 'Approx. 28 km by road' },
  { from: 'Trimbakeshwar Jyotirlinga Temple', to: 'Kushavarta Tirth', distance: 'Approx. 400 m' },
] as const;

export const indicativeDistancesFromRamkund = [
  { to: 'Kapaleshwar Mahadev Temple', distance: '0.1-0.2 km' },
  { to: 'Naroshankar Temple', distance: 'Around 0.2 km' },
  { to: 'Sundarnarayan Temple', distance: 'Around 0.3 km' },
  { to: 'Kalaram Mandir', distance: 'Around 0.4-0.5 km' },
  { to: 'Sita Gufa', distance: 'Around 0.5-0.7 km' },
] as const;

export const railwayStations = [
  'Nashik Road Railway Station', 'Deolali Railway Station', 'Odha Railway Station',
  'Kherwadi Railway Station', 'Kasbe Sukene Railway Station',
] as const;

export const parisarFacilityCategories = [
  'Ghats', 'Temples', 'Akhadas', 'Medical camps and hospitals', 'Police posts', 'Help desks',
  'Toilets', 'Drinking-water points', 'Food and langars', 'Parking and Park-and-Ride',
  'Cloakrooms', 'Bus and railway facilities', 'Accommodation',
] as const;

export const parisarAttentionAreas = [
  { area: 'Ramkund-Panchavati', details: 'Dense religious-site concentration, narrow streets and pedestrian movement, Sita Gufa narrow entrance, and possible riverfront crowd concentration.' },
  { area: 'Tapovan', details: 'Religious and river-confluence area; planned Sadhugram location; event-day access must follow the final traffic plan.' },
  { area: 'Trimbakeshwar-Kushavarta', details: 'Major sacred bathing and temple area; heavy crowds expected on Amrit Snan days; follow designated parking, shuttle and pedestrian arrangements.' },
] as const;

export const finalDetailsPendingConfirmation = [
  'Ritual or Akhada-wise ghat allocation', 'Bathing capacity and ghat-wise visitor limits',
  'Shuttle timings and frequencies', 'Traffic diversions, one-way roads and closure timings',
  'Walking routes and barricade locations', 'Final names and boundaries of proposed Trimbakeshwar ghats',
  'Parking capacities and additional private parking', 'Station pick-up points and special shuttle schedules',
  'Facility operating hours and service capacity',
] as const;

export const parisarSources = [
  { label: 'Official Simhastha Kumbh portal', href: 'https://simhasthamahakumbh.maharashtra.gov.in/' },
  { label: 'Ghat Register and Significance', href: 'https://simhasthamahakumbh.maharashtra.gov.in/ghat-register-and-significance' },
  { label: 'Temple Register and Significance', href: 'https://simhasthamahakumbh.maharashtra.gov.in/temple-register-and-significance' },
  { label: 'Directions to Ghats and Parking', href: 'https://simhasthamahakumbh.maharashtra.gov.in/directions-to-ghats-and-parking' },
  { label: 'Facilities Directory', href: 'https://simhasthamahakumbh.maharashtra.gov.in/facilities-directory' },
  { label: 'How to Reach', href: 'https://simhasthamahakumbh.maharashtra.gov.in/how-to-reach' },
  { label: 'Park-and-Ride and Shuttle Timings', href: 'https://simhasthamahakumbh.maharashtra.gov.in/park-and-ride-and-shuttle-timings' },
  { label: 'Official FAQs', href: 'https://simhasthamahakumbh.maharashtra.gov.in/faqs' },
  { label: 'Nashik District Administration', href: 'https://nashik.gov.in/' },
  { label: 'Maharashtra Tourism', href: 'https://maharashtratourism.gov.in/' },
] as const;

export const kumbhEvents = [
  { id: 'dhwajarohan', name: 'Dhwajarohan', date: '2026-10-31', centre: 'Trimbakeshwar' },
  { id: 'mela-start', name: 'Major Mela period begins', date: '2027-06-15', centre: 'Nashik–Trimbakeshwar' },
  { id: 'nagar-pradakshina', name: 'Nagar Pradakshina', date: '2027-07-29', centre: 'Nashik' },
  { id: 'amrut-1', name: 'First Amrut Snan', date: '2027-08-02', centre: 'Nashik' },
  { id: 'amrut-2', name: 'Second Amrut Snan', date: '2027-08-31', centre: 'Nashik' },
  { id: 'amrut-3-nashik', name: 'Third Amrut Snan', date: '2027-09-11', centre: 'Ramtirth, Nashik' },
  { id: 'amrut-3-trimbak', name: 'Third Amrut Snan', date: '2027-09-12', centre: 'Kushavarta Tirth, Trimbakeshwar' },
  { id: 'dhwajavatarana', name: 'Dhwajavatarana', date: '2028-07-24', centre: 'Simhastha conclusion' },
] as const;

export const kumbhZones = [
  { id: 'NKH-01', name: 'Ramkund / Ramtirth approach', centre: 'Nashik', purpose: 'Ghat approach and bathing access' },
  { id: 'NKH-02', name: 'Panchavati visitor corridor', centre: 'Nashik', purpose: 'Pedestrian movement and religious-site access' },
  { id: 'NKH-03', name: 'Tapovan / proposed Sadhugram', centre: 'Nashik', purpose: 'Camp perimeter; versioned approvals required' },
  { id: 'TRI-01', name: 'Trimbakeshwar temple approach', centre: 'Trimbakeshwar', purpose: 'Temple access and queue' },
  { id: 'TRI-02', name: 'Kushavarta bathing perimeter', centre: 'Trimbakeshwar', purpose: 'Bathing access and crowd movement' },
  { id: 'TRI-03', name: 'Trimbakeshwar proposed Sadhugram', centre: 'Trimbakeshwar', purpose: 'Camp perimeter; versioned approvals required' },
] as const;

export const vaniZones = [
  ['VANI-01', 'Nanduri arrival'], ['VANI-02', 'Parking and holding'], ['VANI-03', 'Transport / ropeway queue'],
  ['VANI-04', 'Stairway approach'], ['VANI-05', 'Temple entry'], ['VANI-06', 'Main Darshan queue'],
  ['VANI-07', 'Temple exit'], ['VANI-08', 'Medical assistance'], ['VANI-09', 'Emergency corridor'],
] as const;

export const medicalDirectory = [
  { id: 'medical-ramtirth', name: 'Ramtirth First Aid Clinic', location: 'Ramtirth', type: 'Temporary clinic / OPD', verification: 'needs-authority-confirmation' as const, latitude: 20.008397, longitude: 73.792208 },
  { id: 'medical-nashik-road', name: 'Nashik Road Station First Aid Clinic', location: 'Nashik Road Railway Station (Sinnar Phata side)', type: 'Temporary clinic / OPD', verification: 'needs-authority-confirmation' as const, latitude: 19.949504, longitude: 73.843389 },
] as const;

export const proposedRoles = [
  { role: 'State / apex oversight', scope: 'Policy-level overview and high-level review' },
  { role: 'NTKMA', scope: 'District-wide Kumbh monitoring and coordination' },
  { role: 'Nashik command', scope: 'Nashik / Panchavati operational zones' },
  { role: 'Trimbakeshwar command', scope: 'Temple, Kushavarta and local zones' },
  { role: 'Police / traffic / medical', scope: 'Assigned functional department scope' },
  { role: 'Temple authority', scope: 'Own premises and visitor operations' },
  { role: 'Ghat / parking supervisor', scope: 'Assigned site reports and updates' },
  { role: 'Volunteer / field staff', scope: 'Assigned tasks and emergency reporting' },
  { role: 'Public user', scope: 'Approved public information only' },
] as const;

export const costCentres = [
  'Central command', 'AI and technology', 'Nashik operations', 'Trimbakeshwar operations', 'Transport',
  'Medical', 'Disaster management', 'Human resources', 'Maintenance', 'Contingency',
] as const;

export const initialOperationsStore: OperationsStore = {
  registrations: [], incidents: [], manualReports: [], auditLog: [], gateStatus: {}, parkingStatus: {},
  parkingOccupancy: {}, transportUpdates: [], localApprovals: {}, zoneThresholds: {},
};

export function loadOperationsStore(): OperationsStore {
  if (typeof window === 'undefined') return initialOperationsStore;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(OPERATIONS_STORAGE_KEY) ?? 'null') as Partial<OperationsStore> | null;
    return {
      registrations: Array.isArray(parsed?.registrations) ? parsed.registrations : [],
      incidents: Array.isArray(parsed?.incidents) ? parsed.incidents : [],
      manualReports: Array.isArray(parsed?.manualReports) ? parsed.manualReports : [],
      auditLog: Array.isArray(parsed?.auditLog) ? parsed.auditLog : [],
      gateStatus: parsed?.gateStatus && typeof parsed.gateStatus === 'object' ? parsed.gateStatus : {},
      parkingStatus: parsed?.parkingStatus && typeof parsed.parkingStatus === 'object' ? parsed.parkingStatus : {},
      parkingOccupancy: parsed?.parkingOccupancy && typeof parsed.parkingOccupancy === 'object' ? parsed.parkingOccupancy : {},
      transportUpdates: Array.isArray(parsed?.transportUpdates) ? parsed.transportUpdates : [],
      localApprovals: parsed?.localApprovals && typeof parsed.localApprovals === 'object' ? parsed.localApprovals : {},
      zoneThresholds: parsed?.zoneThresholds && typeof parsed.zoneThresholds === 'object' ? parsed.zoneThresholds : {},
    };
  } catch {
    return initialOperationsStore;
  }
}

export function readDestinationCrowdSignals(): Partial<Record<DestinationCrowdSignal['destinationId'], DestinationCrowdSignal>> {
  const store = loadOperationsStore();
  const latest: Partial<Record<DestinationCrowdSignal['destinationId'], DestinationCrowdSignal>> = {};

  store.manualReports.forEach((report) => {
    const destinationId = report.zoneId.startsWith('TRI-')
      ? 'trimbakeshwar'
      : report.zoneId.startsWith('VANI-')
        ? 'saptashrungi'
        : report.zoneId.startsWith('SHI-')
          ? 'shirdi'
          : null;
    if (!destinationId || (latest[destinationId]?.reportedAt ?? 0) >= report.reportedAt) return;

    const warningThreshold = store.zoneThresholds[report.zoneId] ?? null;
    latest[destinationId] = {
      destinationId,
      zoneName: report.zoneName,
      count: report.count,
      warningThreshold,
      thresholdLoadPercent: warningThreshold ? Math.round((report.count / warningThreshold) * 100) : null,
      reportedAt: report.reportedAt,
    };
  });

  return latest;
}

export function saveOperationsStore(store: OperationsStore) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(OPERATIONS_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new Event(OPERATIONS_EVENT));
    return true;
  } catch {
    return false;
  }
}
