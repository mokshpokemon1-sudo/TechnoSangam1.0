/**
 * Visitor-planner content shared by the Nashik dashboard.
 * Crowd values are illustrative starting points; the Nashik event reading can
 * be replaced by a recent local detector snapshot at runtime.
 */
export type DestinationId = 'trimbakeshwar' | 'saptashrungi' | 'shirdi';
export type TransportMode = 'bus' | 'train' | 'car' | 'own-vehicle';

export interface SimhasthaDate {
  id: string;
  date: string;
  day: string;
  event: string;
  place: string;
}

export interface Destination {
  id: DestinationId;
  name: string;
  shortName: string;
  deity: string;
  subtitle: string;
  distance: string;
  status: 'Calmer' | 'Steady' | 'Busy';
  flow: number;
  x: number;
  y: number;
  routeHint: string;
  routeSummary: string;
  driveTime: string;
  travelTime: Record<TransportMode, string>;
  busInfo: string;
  directionsUrl: string;
  stayName: string;
  stayInfo: string;
  stayUrl: string;
  infoUrl: string;
}

export const simhasthaDates: readonly SimhasthaDate[] = [
  { id: '2027-08-02', date: '2 Aug 2027', day: 'Monday', event: 'First Amrut Snan', place: 'Nashik' },
  { id: '2027-08-31', date: '31 Aug 2027', day: 'Tuesday', event: 'Second Amrut Snan', place: 'Nashik' },
  { id: '2027-09-11', date: '11 Sep 2027', day: 'Saturday', event: 'Amrut Snan', place: 'Nashik' },
  { id: '2027-09-12', date: '12 Sep 2027', day: 'Sunday', event: 'Amrut Snan', place: 'Trimbakeshwar' },
];

export const destinations: readonly Destination[] = [
  {
    id: 'trimbakeshwar',
    name: 'Trimbakeshwar Jyotirlinga',
    shortName: 'Trimbakeshwar',
    deity: 'Lord Shiva',
    subtitle: 'Kushavarta Tirth · Trimbakeshwar',
    distance: '≈ 28 km by road',
    status: 'Busy',
    flow: 54,
    x: 29,
    y: 42,
    routeHint: 'Nashik → Trimbak Road',
    routeSummary: 'West from Nashik toward the Trimbak range',
    driveTime: 'about 1 hr',
    travelTime: { bus: '75–100 min', train: 'Check rail connections', car: '45–70 min', 'own-vehicle': '45–70 min' },
    busInfo: 'MSRTC services connect Nashik and Trimbakeshwar. Confirm the day’s departures locally, especially during Simhastha.',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Trimbakeshwar+Jyotirlinga',
    stayName: 'Shivprasad Bhakta Niwas',
    stayInfo: 'Trust-run accommodation near Trimbakeshwar temple. Confirm dates and availability directly.',
    stayUrl: 'https://trimbakeshwartrust.com/bhaktniwas',
    infoUrl: 'https://nashik.gov.in/en/tourist-place/trimbakeshwar-temple/',
  },
  {
    id: 'saptashrungi',
    name: 'Saptashrungi Devi, Vani',
    shortName: 'Saptashrungi · Vani',
    deity: 'Goddess Saptashrungi',
    subtitle: 'Saptashrung Gad · Vani',
    distance: '≈ 65 km',
    status: 'Calmer',
    flow: 38,
    x: 24,
    y: 19,
    routeHint: 'Nashik → Dindori → Vani → Nanduri',
    routeSummary: 'North from Nashik toward Vani and the Saptashrung range',
    driveTime: 'about 2 hr',
    travelTime: { bus: '2–3 hr', train: 'Check rail connections', car: '1 hr 45 min–2 hr 30 min', 'own-vehicle': '1 hr 45 min–2 hr 30 min' },
    busInfo: 'MSRTC services connect Nashik with Vani and Nanduri. Check current departures with the depot before setting out.',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Saptashrungi+Devi+Temple+Vani',
    stayName: 'Saptashrungi Trust Bhaktaniwas',
    stayInfo: 'The temple trust shares accommodation information and contact details for pilgrims.',
    stayUrl: 'https://ssndtonline.org/?p=home%2Faccomodation',
    infoUrl: 'https://nashik.gov.in/en/tourist-place/shree-saptashrungi-gad-vani/',
  },
  {
    id: 'shirdi',
    name: 'Shree Saibaba Temple, Shirdi',
    shortName: 'Shirdi',
    deity: 'Sai Baba',
    subtitle: 'Shree Saibaba Sansthan Trust · Shirdi',
    distance: '≈ 90 km',
    status: 'Steady',
    flow: 67,
    x: 77,
    y: 75,
    routeHint: 'Nashik → Sinnar → Shirdi',
    routeSummary: 'East from Nashik toward the Shirdi temple town',
    driveTime: 'about 2–3 hr',
    travelTime: { bus: '2–3 hr', train: 'Check rail connections', car: '1 hr 45 min–2 hr 30 min', 'own-vehicle': '1 hr 45 min–2 hr 30 min' },
    busInfo: 'MSRTC buses connect Nashik and Shirdi. Check the official site for current services on your travel date.',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Shirdi+Sai+Baba+Temple',
    stayName: 'Shirdi Sansthan accommodation',
    stayInfo: 'Official information for Sai Ashram, Dwarawati, and other Sansthan stays.',
    stayUrl: 'https://www.sai.org.in/en/accomodations',
    infoUrl: 'https://www.sai.org.in/en/accomodations',
  },
];

export const crowdSummary = {
  flowIndex: 76,
  sourceLabel: 'Illustrative demo flow',
  lastUpdated: 'Sample snapshot',
} as const;

export const travelResources = [
  {
    label: 'Simhastha calendar',
    description: 'Official Amrut Snan dates and event schedule',
    href: 'https://simhasthamahakumbh.maharashtra.gov.in/snan-calendar',
  },
  {
    label: 'Nashik District tourism',
    description: 'Local places and visitor information',
    href: 'https://nashik.gov.in/en/tourism/',
  },
  {
    label: 'MSRTC',
    description: 'Maharashtra state bus services',
    href: 'https://msrtc.maharashtra.gov.in/',
  },
  {
    label: 'Saptashrungi Trust stay',
    description: 'Bhaktaniwas information',
    href: 'https://ssndtonline.org/?p=home%2Faccomodation',
  },
  {
    label: 'Shirdi Sansthan stay',
    description: 'Official accommodation details',
    href: 'https://sai.org.in/en/accomodations',
  },
] as const;

export const officialSimhasthaCalendarUrl =
  'https://simhasthamahakumbh.maharashtra.gov.in/snan-calendar';
