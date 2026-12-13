export interface CrowdCell {
  latitude: number;
  longitude: number;
  participants: number;
}

export interface CrowdSummary {
  activeParticipants: number;
  cells: CrowdCell[];
  updatedAt: number;
}

export interface CoarseLocation {
  latitude: number;
  longitude: number;
}

export const NASHIK_MAP_BOUNDS = {
  minLatitude: 19.55,
  maxLatitude: 20.65,
  minLongitude: 73.25,
  maxLongitude: 74.7,
} as const;

export const CROWD_CELL_SIZE = 0.005;

export const regionalLandmarks = {
  kumbh: { latitude: 19.9975, longitude: 73.7898 },
  trimbakeshwar: { latitude: 19.9322, longitude: 73.5301 },
  saptashrungi: { latitude: 20.4822, longitude: 73.9075 },
  shirdi: { latitude: 19.7667, longitude: 74.4774 },
} as const;

export function snapToCrowdCell(latitude: number, longitude: number): CoarseLocation {
  const snap = (value: number) => Math.floor(value / CROWD_CELL_SIZE) * CROWD_CELL_SIZE + CROWD_CELL_SIZE / 2;
  return {
    latitude: Number(snap(latitude).toFixed(4)),
    longitude: Number(snap(longitude).toFixed(4)),
  };
}

export function isInsideNashikMap(latitude: number, longitude: number): boolean {
  return latitude >= NASHIK_MAP_BOUNDS.minLatitude &&
    latitude <= NASHIK_MAP_BOUNDS.maxLatitude &&
    longitude >= NASHIK_MAP_BOUNDS.minLongitude &&
    longitude <= NASHIK_MAP_BOUNDS.maxLongitude;
}

export function mapPosition(latitude: number, longitude: number) {
  return {
    x: ((longitude - NASHIK_MAP_BOUNDS.minLongitude) /
      (NASHIK_MAP_BOUNDS.maxLongitude - NASHIK_MAP_BOUNDS.minLongitude)) * 100,
    y: ((NASHIK_MAP_BOUNDS.maxLatitude - latitude) /
      (NASHIK_MAP_BOUNDS.maxLatitude - NASHIK_MAP_BOUNDS.minLatitude)) * 100,
  };
}

export function crowdLevel(participants: number): 'Crowded' | 'Busy' | 'Moderate' | 'Quiet' {
  if (participants >= 15) return 'Crowded';
  if (participants >= 6) return 'Busy';
  if (participants >= 3) return 'Moderate';
  return 'Quiet';
}
