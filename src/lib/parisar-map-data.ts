import { nashikGhats, proposedTrimbakeshwarGhats } from './operations-data';

export type ParisarMapCategory = 'ghat' | 'proposed-ghat' | 'parking' | 'station' | 'bus-stop' | 'first-aid' | 'police';

export interface ParisarMapPoint {
  id: string;
  name: string;
  category: ParisarMapCategory;
  centre: 'Nashik' | 'Trimbakeshwar';
  latitude: number;
  longitude: number;
  detail: string;
  routeIds?: readonly string[];
  approach?: string;
  parkingType?: 'outer' | 'inner';
  areaSqm?: number;
}

const parkingPoints: ParisarMapPoint[] = [
  { id: 'park-nsk-mumbai-outer-1', name: 'Mumbai Road Outer Parking 1 · Rajur Bahula', category: 'parking', centre: 'Nashik', latitude: 19.906965, longitude: 73.708626, detail: 'Outer Park-and-Ride · Mumbai Road', approach: 'Mumbai Road', parkingType: 'outer', routeIds: ['nashik-mumbai-road'] },
  { id: 'park-nsk-mumbai-outer-2', name: 'Mumbai Road Outer Parking 2 · Rajur Bahula', category: 'parking', centre: 'Nashik', latitude: 19.914629, longitude: 73.705858, detail: 'Outer Park-and-Ride · Mumbai Road', approach: 'Mumbai Road', parkingType: 'outer', routeIds: ['nashik-mumbai-road'] },
  { id: 'park-nsk-mumbai-inner', name: 'Mumbai Road Inner Parking · Mahamarg Bus Stand', category: 'parking', centre: 'Nashik', latitude: 19.986748, longitude: 73.782715, detail: 'Inner parking · walk onward to the listed Lakshminarayan Ghat', approach: 'Mumbai Road', parkingType: 'inner', routeIds: ['nashik-mumbai-road'] },
  { id: 'park-nsk-pune-outer-1', name: 'Pune Road Outer Parking 1 · Moh', category: 'parking', centre: 'Nashik', latitude: 19.898099, longitude: 73.926933, detail: 'Outer Park-and-Ride · Pune Road', approach: 'Pune Road', parkingType: 'outer', routeIds: ['nashik-pune-road'] },
  { id: 'park-nsk-pune-outer-2', name: 'Pune Road Outer Parking 2 · Chincholi', category: 'parking', centre: 'Nashik', latitude: 19.888841, longitude: 73.925095, detail: 'Outer Park-and-Ride · Pune Road', approach: 'Pune Road', parkingType: 'outer', routeIds: ['nashik-pune-road'] },
  { id: 'park-nsk-pune-inner-1', name: 'Pune Road Inner Parking 1 · ISP Ground', category: 'parking', centre: 'Nashik', latitude: 19.968794, longitude: 73.82684, detail: 'Inner parking · walk onward to Dasak Ghat', approach: 'Pune Road', parkingType: 'inner', routeIds: ['nashik-pune-road'] },
  { id: 'park-nsk-pune-inner-2', name: 'Pune Road Inner Parking 2', category: 'parking', centre: 'Nashik', latitude: 19.943175, longitude: 73.843819, detail: 'Inner parking · walk onward to Dasak Ghat', approach: 'Pune Road', parkingType: 'inner', routeIds: ['nashik-pune-road'] },
  { id: 'park-nsk-dhule-outer-1', name: 'Dhule Road Outer Parking 1', category: 'parking', centre: 'Nashik', latitude: 20.050173, longitude: 73.884308, detail: 'Outer Park-and-Ride · Dhule Road', approach: 'Dhule Road', parkingType: 'outer', routeIds: ['nashik-dhule-road'] },
  { id: 'park-nsk-dhule-outer-2', name: 'Dhule Road Outer Parking 2', category: 'parking', centre: 'Nashik', latitude: 20.062576, longitude: 73.877565, detail: 'Outer Park-and-Ride · Dhule Road', approach: 'Dhule Road', parkingType: 'outer', routeIds: ['nashik-dhule-road'] },
  { id: 'park-nsk-dhule-inner', name: 'Dhule Road Inner Parking · Yuva Festival Ground', category: 'parking', centre: 'Nashik', latitude: 20.013411, longitude: 73.834353, detail: 'Inner parking · ghat assignment to be announced', approach: 'Dhule Road', parkingType: 'inner', routeIds: ['nashik-dhule-road'] },
  { id: 'park-nsk-sambhajinagar-outer-1', name: 'Chh. Sambhajinagar Road Outer Parking 1 · Bardi', category: 'parking', centre: 'Nashik', latitude: 19.99534, longitude: 73.916326, detail: 'Outer Park-and-Ride · Chh. Sambhajinagar Road', approach: 'Chh. Sambhajinagar Road', parkingType: 'outer', routeIds: ['nashik-sambhajinagar-road'] },
  { id: 'park-nsk-sambhajinagar-outer-2', name: 'Chh. Sambhajinagar Road Outer Parking 2 · Bardi', category: 'parking', centre: 'Nashik', latitude: 20.000776, longitude: 73.915651, detail: 'Outer Park-and-Ride · Chh. Sambhajinagar Road', approach: 'Chh. Sambhajinagar Road', parkingType: 'outer', routeIds: ['nashik-sambhajinagar-road'] },
  { id: 'park-nsk-sambhajinagar-inner-1', name: 'Chh. Sambhajinagar Road Inner Parking 1 · Madsangvi', category: 'parking', centre: 'Nashik', latitude: 20.00097, longitude: 73.863743, detail: 'Inner parking · walk onward to Nandur Dasak Ghat', approach: 'Chh. Sambhajinagar Road', parkingType: 'inner', routeIds: ['nashik-sambhajinagar-road'] },
  { id: 'park-nsk-sambhajinagar-inner-2', name: 'Chh. Sambhajinagar Road Inner Parking 2 · Madsangvi', category: 'parking', centre: 'Nashik', latitude: 19.998775, longitude: 73.86491, detail: 'Inner parking · walk onward to Nandur Dasak Ghat', approach: 'Chh. Sambhajinagar Road', parkingType: 'inner', routeIds: ['nashik-sambhajinagar-road'] },
  { id: 'park-nsk-peth-outer', name: 'Peth Road Outer Parking · Ramshej', category: 'parking', centre: 'Nashik', latitude: 20.11229, longitude: 73.754224, detail: 'Outer Park-and-Ride · Peth Road', approach: 'Peth Road', parkingType: 'outer', routeIds: ['nashik-peth-road'] },
  { id: 'park-nsk-peth-dindori-inner-1', name: 'Peth–Dindori Inner Parking 1', category: 'parking', centre: 'Nashik', latitude: 20.039645, longitude: 73.738145, detail: 'Shared inner parking for Peth and Dindori approaches', approach: 'Peth Road and Dindori Road', parkingType: 'inner', routeIds: ['nashik-peth-road', 'nashik-dindori-road'] },
  { id: 'park-nsk-peth-dindori-inner-2', name: 'Peth–Dindori Inner Parking 2', category: 'parking', centre: 'Nashik', latitude: 20.036014, longitude: 73.769331, detail: 'Shared inner parking for Peth and Dindori approaches', approach: 'Peth Road and Dindori Road', parkingType: 'inner', routeIds: ['nashik-peth-road', 'nashik-dindori-road'] },
  { id: 'park-nsk-dindori-outer', name: 'Dindori Road Outer Parking · Dhakambe', category: 'parking', centre: 'Nashik', latitude: 20.094155, longitude: 73.813897, detail: 'Outer Park-and-Ride · Dindori Road', approach: 'Dindori Road', parkingType: 'outer', routeIds: ['nashik-dindori-road'] },
  { id: 'park-nsk-gangapur-outer', name: 'Gangapur Road Outer Parking · Tomato Market', category: 'parking', centre: 'Nashik', latitude: 20.06633, longitude: 73.656609, detail: 'Outer Park-and-Ride · Gangapur Road', approach: 'Gangapur Road', parkingType: 'outer', routeIds: ['nashik-gangapur-road'] },
  { id: 'park-nsk-gangapur-inner', name: 'Gangapur Road Inner Parking · NMC School', category: 'parking', centre: 'Nashik', latitude: 20.028121, longitude: 73.71886, detail: 'Inner parking · ghat assignment to be announced', approach: 'Gangapur Road', parkingType: 'inner', routeIds: ['nashik-gangapur-road'] },
  { id: 'park-nsk-trimbak-road-inner', name: 'Trimbakeshwar Road Inner Parking · Idgah Maidan', category: 'parking', centre: 'Nashik', latitude: 19.995218, longitude: 73.779856, detail: 'Only inner parking is listed for this approach; no outer lot is listed', approach: 'Trimbakeshwar Road', parkingType: 'inner', routeIds: ['nashik-trimbakeshwar-road'] },
  { id: 'park-tri-mumbai-outer-bhilmal', name: 'Mumbai Route Outer Parking · Bhilmal', category: 'parking', centre: 'Trimbakeshwar', latitude: 19.896601, longitude: 73.540371, detail: 'Outer Park-and-Ride · Mumbai route via Ghoti', approach: 'Mumbai via Ghoti', parkingType: 'outer', routeIds: ['trimbak-mumbai-ghoti'] },
  { id: 'park-tri-mumbai-outer-pahine', name: 'Mumbai Route Outer Parking · Pahine', category: 'parking', centre: 'Trimbakeshwar', latitude: 19.896114, longitude: 73.547789, detail: 'Outer Park-and-Ride · Mumbai route via Ghoti', approach: 'Mumbai via Ghoti', parkingType: 'outer', routeIds: ['trimbak-mumbai-ghoti'] },
  { id: 'park-tri-mumbai-outer-samundi', name: 'Mumbai Route Outer Parking · Samundi', category: 'parking', centre: 'Trimbakeshwar', latitude: 19.886787, longitude: 73.506392, detail: 'Outer Park-and-Ride · Mumbai route via Ghoti', approach: 'Mumbai via Ghoti', parkingType: 'outer', routeIds: ['trimbak-mumbai-ghoti'] },
  { id: 'park-tri-mumbai-inner', name: 'Mumbai Route Inner Parking', category: 'parking', centre: 'Trimbakeshwar', latitude: 19.929491, longitude: 73.553165, detail: 'Inner parking · follow official signs toward Kushavarta Tirth and designated ghats', approach: 'Mumbai via Ghoti', parkingType: 'inner', routeIds: ['trimbak-mumbai-ghoti'] },
  { id: 'park-tri-gujarat-outer', name: 'Gujarat Route Outer Parking · Amboli', category: 'parking', centre: 'Trimbakeshwar', latitude: 19.974432, longitude: 73.491811, detail: 'Outer Park-and-Ride · Gujarat route', approach: 'Gujarat route', parkingType: 'outer', routeIds: ['trimbak-gujarat'] },
  { id: 'park-tri-gujarat-inner', name: 'Gujarat Route Inner Parking · Sapgaon', category: 'parking', centre: 'Trimbakeshwar', latitude: 19.958767, longitude: 73.511778, detail: 'Inner parking · follow official signs toward Kushavarta Tirth and designated ghats', approach: 'Gujarat route', parkingType: 'inner', routeIds: ['trimbak-gujarat'] },
  { id: 'park-tri-saputara-outer', name: 'Saputara Route Outer Parking · Rohile', category: 'parking', centre: 'Trimbakeshwar', latitude: 20.069774, longitude: 73.574119, detail: 'Outer Park-and-Ride · Saputara / Vani / Dindori route', approach: 'Saputara / Vani / Dindori route', parkingType: 'outer', routeIds: ['trimbak-saputara'] },
  { id: 'park-tri-saputara-inner', name: 'Saputara Route Inner Parking · Talwade', category: 'parking', centre: 'Trimbakeshwar', latitude: 19.970308, longitude: 73.556963, detail: 'Inner parking · follow official signs toward Kushavarta Tirth and designated ghats', approach: 'Saputara / Vani / Dindori route', parkingType: 'inner', routeIds: ['trimbak-saputara'] },
  { id: 'park-tri-sambhajinagar-outer-1', name: 'Chh. Sambhajinagar Route Outer Parking 1 · Khambale', category: 'parking', centre: 'Trimbakeshwar', latitude: 19.956136, longitude: 73.637711, detail: 'Outer Park-and-Ride · Chh. Sambhajinagar and Pune route', approach: 'Chh. Sambhajinagar / Pune route', parkingType: 'outer', routeIds: ['trimbak-sambhajinagar'] },
  { id: 'park-tri-sambhajinagar-outer-2', name: 'Chh. Sambhajinagar Route Outer Parking 2 · Khambale', category: 'parking', centre: 'Trimbakeshwar', latitude: 19.9607, longitude: 73.681998, detail: 'Outer Park-and-Ride · Chh. Sambhajinagar and Pune route', approach: 'Chh. Sambhajinagar / Pune route', parkingType: 'outer', routeIds: ['trimbak-sambhajinagar'] },
  { id: 'park-tri-sambhajinagar-inner', name: 'Chh. Sambhajinagar Route Inner Parking · Anjaneri', category: 'parking', centre: 'Trimbakeshwar', latitude: 19.96416, longitude: 73.606897, detail: 'Inner parking · follow official signs toward Kushavarta Tirth and designated ghats', approach: 'Chh. Sambhajinagar / Pune route', parkingType: 'inner', routeIds: ['trimbak-sambhajinagar'] },
];

const stationPoints: ParisarMapPoint[] = [
  { id: 'rail-nashik-road', name: 'Nashik Road Railway Station', category: 'station', centre: 'Nashik', latitude: 19.948086, longitude: 73.842237, detail: 'Rail arrival node · onward pick-up and special shuttle details are not published' },
  { id: 'rail-deolali', name: 'Deolali Railway Station', category: 'station', centre: 'Nashik', latitude: 19.896852, longitude: 73.836826, detail: 'Rail arrival node · onward pick-up and special shuttle details are not published' },
  { id: 'rail-odha', name: 'Odha Railway Station', category: 'station', centre: 'Nashik', latitude: 20.017774, longitude: 73.913623, detail: 'Rail arrival node · onward pick-up and special shuttle details are not published' },
  { id: 'rail-kherwadi', name: 'Kherwadi Railway Station', category: 'station', centre: 'Nashik', latitude: 20.047275, longitude: 73.975361, detail: 'Rail arrival node · onward pick-up and special shuttle details are not published' },
  { id: 'rail-kasbe-sukene', name: 'Kasbe Sukene Railway Station', category: 'station', centre: 'Nashik', latitude: 20.074379, longitude: 74.03157, detail: 'Rail arrival node · onward pick-up and special shuttle details are not published' },
];

const busStopPoints: ParisarMapPoint[] = [
  { id: 'bus-cbs-nashik', name: 'Central Bus Stand (CBS)', category: 'bus-stop', centre: 'Nashik', latitude: 20.001196, longitude: 73.782065, detail: 'Public map reference · confirm current MSRTC/Citilinc operations and event-day access' },
  { id: 'bus-nimani', name: 'Nimani Bus Station', category: 'bus-stop', centre: 'Nashik', latitude: 20.011676, longitude: 73.796822, detail: 'Public map reference · routes and event-day boarding arrangements may change' },
  { id: 'bus-panchavati', name: 'Panchavati Bus Station', category: 'bus-stop', centre: 'Nashik', latitude: 20.008377, longitude: 73.803809, detail: 'Public map reference · confirm current local bus routes and event-day access' },
  { id: 'bus-thakkar-bazzar', name: 'Thakkar Bazzar Bus Stand', category: 'bus-stop', centre: 'Nashik', latitude: 19.997563, longitude: 73.780286, detail: 'Public map reference · confirm current MSRTC/Citilinc operations and event-day access' },
  { id: 'bus-trimbakeshwar', name: 'Trimbakeshwar Bus Station', category: 'bus-stop', centre: 'Trimbakeshwar', latitude: 19.93438, longitude: 73.53158, detail: 'Public map reference · check current MSRTC departures before travel' },
];

const firstAidPoints: ParisarMapPoint[] = [
  { id: 'ramtirth-clinic', name: 'Ramtirth First Aid Clinic', category: 'first-aid', centre: 'Nashik', latitude: 20.008397, longitude: 73.792208, detail: 'Temporary clinic (OPD) · planning reference; confirm service availability onsite' },
  { id: 'nashik-road-clinic', name: 'Nashik Road Station First Aid Clinic', category: 'first-aid', centre: 'Nashik', latitude: 19.949504, longitude: 73.843389, detail: 'Temporary clinic (OPD) · planning reference; confirm service availability onsite' },
];

const policePoints: ParisarMapPoint[] = [
  { id: 'ramtirth-police-post', name: 'Ramtirth Police Post · area reference', category: 'police', centre: 'Nashik', latitude: 20.008397, longitude: 73.792208, detail: 'Listed in the official Simhastha facilities directory · approximate area pin, not a confirmed post or live deployment; follow police and event signs' },
];

export const parisarMapPoints: readonly ParisarMapPoint[] = [
  ...nashikGhats.map((ghat, index) => ({
    id: `ghat-${String(index + 1).padStart(2, '0')}`,
    name: ghat.name,
    category: 'ghat' as const,
    centre: 'Nashik' as const,
    latitude: ghat.latitude,
    longitude: ghat.longitude,
    detail: `Official ghat register · ${ghat.riverbank}; no ritual allocation or bathing capacity is implied`,
  })),
  ...proposedTrimbakeshwarGhats.map((ghat) => ({
    id: `proposed-${ghat.id}`,
    name: ghat.name,
    category: 'proposed-ghat' as const,
    centre: 'Trimbakeshwar' as const,
    latitude: ghat.latitude,
    longitude: ghat.longitude,
    detail: `${ghat.approach} · proposed area ${ghat.areaSqm.toLocaleString('en-IN')} sq. m; not a final operational boundary`,
    approach: ghat.approach,
    areaSqm: ghat.areaSqm,
  })),
  ...parkingPoints,
  ...stationPoints,
  ...busStopPoints,
  ...firstAidPoints,
  ...policePoints,
];

export const parisarMapLayerMeta: Record<ParisarMapCategory, { label: string; count: number }> = {
  ghat: { label: 'Nashik ghats', count: nashikGhats.length },
  'proposed-ghat': { label: 'Proposed Trimbakeshwar ghats', count: proposedTrimbakeshwarGhats.length },
  parking: { label: 'Park-and-Ride locations', count: parkingPoints.length },
  station: { label: 'Railway stations', count: stationPoints.length },
  'bus-stop': { label: 'Bus stops & stations', count: busStopPoints.length },
  'first-aid': { label: 'First aid', count: firstAidPoints.length },
  police: { label: 'Police posts', count: policePoints.length },
};

export const mapPointDirections = (point: Pick<ParisarMapPoint, 'latitude' | 'longitude'>) =>
  `https://www.google.com/maps/dir/?api=1&destination=${point.latitude},${point.longitude}`;

export const shirdiMapReference = {
  label: 'Shirdi temple precinct · regional marker only',
  detail: 'The Shirdi brief names the temple complex, gates and nearby religious nodes but does not provide verified coordinates or boundaries for those individual points. Do not treat the regional Shirdi marker as a gate, entrance, parking or walking-route pin.',
  sourceHref: 'https://sai.org.in/en/temple-complex',
} as const;
