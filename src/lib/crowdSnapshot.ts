export interface RegionalCrowdSnapshot {
  nodeId: string;
  nodeName: string;
  peopleCount: number;
  capacity: number;
  density: number;
  updatedAt: number;
}

const NASHIK_SNAPSHOT_KEY = 'crowdsense_nashik_latest_detection';

export function saveNashikCrowdSnapshot(snapshot: RegionalCrowdSnapshot) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NASHIK_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch (error) {
    console.warn('Unable to share the local Nashik crowd snapshot:', error);
  }
}

export function readNashikCrowdSnapshot(): RegionalCrowdSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const value = window.localStorage.getItem(NASHIK_SNAPSHOT_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as Partial<RegionalCrowdSnapshot>;
    if (
      typeof parsed.nodeId !== 'string' ||
      typeof parsed.nodeName !== 'string' ||
      typeof parsed.peopleCount !== 'number' ||
      typeof parsed.capacity !== 'number' ||
      typeof parsed.density !== 'number' ||
      typeof parsed.updatedAt !== 'number'
    ) return null;
    return parsed as RegionalCrowdSnapshot;
  } catch {
    return null;
  }
}
