export type DestinationId = "trimbakeshwar" | "saptashrungi" | "shirdi";
export type TransportMode = "bus" | "car";

export type SimhasthaDate = {
  id: string;
  date: string;
  day: string;
  event: string;
  place: string;
};

export type Destination = {
  id: DestinationId;
  name: string;
  subtitle: string;
  distance: string;
  status: "Calmer" | "Steady" | "Busy";
  flowIndex: number;
  mapPosition: { x: number; y: number };
  routeSummary: string;
  travelTime: Record<TransportMode, string>;
  directionsUrl: string;
  stayName: string;
  staySummary: string;
  stayUrl: string;
};

export const simhasthaDates: readonly SimhasthaDate[] = [
  {
    id: "2027-08-02",
    date: "2 Aug 2027",
    day: "Monday",
    event: "First Amrut Snan",
    place: "Nashik",
  },
  {
    id: "2027-08-31",
    date: "31 Aug 2027",
    day: "Tuesday",
    event: "Second Amrut Snan",
    place: "Nashik",
  },
  {
    id: "2027-09-11",
    date: "11 Sep 2027",
    day: "Saturday",
    event: "Amrut Snan",
    place: "Nashik",
  },
  {
    id: "2027-09-12",
    date: "12 Sep 2027",
    day: "Sunday",
    event: "Amrut Snan",
    place: "Trimbakeshwar",
  },
];

export const destinations: readonly Destination[] = [
  {
    id: "trimbakeshwar",
    name: "Trimbakeshwar Jyotirlinga",
    subtitle: "Kushavarta Tirth · Trimbakeshwar",
    distance: "≈ 30 km",
    status: "Busy",
    flowIndex: 78,
    mapPosition: { x: 27, y: 30 },
    routeSummary: "West from Nashik toward the Trimbak range",
    travelTime: { bus: "75–100 min", car: "45–70 min" },
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Trimbakeshwar+Jyotirlinga",
    stayName: "Shivprasad Bhaktniwas",
    staySummary: "Trust-run accommodation near Trimbakeshwar temple. Confirm availability and terms directly.",
    stayUrl: "https://trimbakeshwartrust.com/bhaktniwas",
  },
  {
    id: "saptashrungi",
    name: "Saptashrungi Devi",
    subtitle: "Saptashrung Gad · Vani",
    distance: "≈ 65 km",
    status: "Calmer",
    flowIndex: 34,
    mapPosition: { x: 17, y: 65 },
    routeSummary: "North from Nashik toward Vani and the Saptashrung range",
    travelTime: { bus: "2–3 hr", car: "1 hr 45 min–2 hr 30 min" },
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Saptashrungi+Devi+Temple+Vani",
    stayName: "Saptashrungi Trust Bhaktaniwas",
    staySummary: "The temple trust shares accommodation information and contact details for pilgrims.",
    stayUrl: "https://ssndtonline.org/?p=home%2Faccomodation",
  },
  {
    id: "shirdi",
    name: "Shirdi Sai Baba Temple",
    subtitle: "Shree Saibaba Sansthan Trust · Shirdi",
    distance: "≈ 90 km",
    status: "Steady",
    flowIndex: 56,
    mapPosition: { x: 77, y: 67 },
    routeSummary: "East from Nashik toward the Shirdi temple town",
    travelTime: { bus: "2–3 hr", car: "1 hr 45 min–2 hr 30 min" },
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Shirdi+Sai+Baba+Temple",
    stayName: "Shirdi Sansthan accommodation",
    staySummary: "Official information for Sai Ashram, Dwarawati, and other Sansthan stays.",
    stayUrl: "https://sai.org.in/en/accomodations",
  },
];

export const crowdSummary = {
  status: "Steady movement",
  flowIndex: 64,
  lastUpdated: "11:40 AM · sample snapshot",
  sourceLabel: "Illustrative demo data",
};

export const travelResources = [
  {
    label: "Simhastha calendar",
    description: "Official event dates",
    href: "https://simhasthamahakumbh.maharashtra.gov.in/snan-calendar",
  },
  {
    label: "Nashik District tourism",
    description: "Places and visitor information",
    href: "https://nashik.gov.in/en/tourism/",
  },
  {
    label: "MSRTC",
    description: "State bus services",
    href: "https://msrtc.maharashtra.gov.in/",
  },
  {
    label: "Saptashrungi Trust stay",
    description: "Bhaktaniwas information",
    href: "https://ssndtonline.org/?p=home%2Faccomodation",
  },
  {
    label: "Shirdi Sansthan stay",
    description: "Official accommodation details",
    href: "https://sai.org.in/en/accomodations",
  },
] as const;