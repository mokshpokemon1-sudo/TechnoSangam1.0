export type FeedType = 'file' | 'camera' | 'cctv';

export type CongestionLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface NodeFeedConfig {
  type: FeedType;
  // Media file options
  fileUrl?: string;
  fileName?: string;
  // Camera options
  deviceId?: string;
  deviceName?: string;
  // CCTV options
  cctvUrl?: string;
  cctvPresetId?: string;
  cctvName?: string;
  // Fallback / mock stream id
  syntheticFeedId?: string;
}

export interface GraphNode {
  id: string;
  name: string;
  code: string;
  description: string;
  x: number;
  y: number;
  capacity: number;
  peopleCount: number;
  readingSource?: 'manual' | 'sample' | 'uploaded' | 'camera' | 'stream';
  readingAt?: number;
  density: number; // peopleCount / capacity (0 to 1+)
  congestionLevel: CongestionLevel;
  feedConfig: NodeFeedConfig;
  isActive: boolean;
  isDetecting: boolean;
  history: { timestamp: number; count: number }[];
  tags?: string[];
  baseTransitTimeSec: number;
}

export interface GraphEdge {
  id: string;
  source: string; // node ID
  target: string; // node ID
  distance: number; // in meters
  bidirectional: boolean;
  isBlocked?: boolean;
}

export type RoutingStrategy = 'crowd_optimized' | 'shortest_distance' | 'safest_lowest_density';

export interface RouteSegment {
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  distance: number; // meters
  travelTimeSec: number; // seconds
  density: number; // 0 - 1+
  congestionLevel: CongestionLevel;
  warning?: string;
}

export interface PathResult {
  strategy: RoutingStrategy;
  strategyName: string;
  path: string[]; // ordered node IDs from source to destination
  totalDistance: number; // meters
  estimatedTimeSec: number; // seconds
  avgCrowdDensity: number; // 0 - 1
  maxCongestion: number; // 0 - 1
  chokepointNodeId?: string;
  safetyScore: number; // 0 - 100%
  segments: RouteSegment[];
  summary: string;
  aiBriefing: string;
}

export interface GraphTopology {
  id: string;
  name: string;
  category: string;
  description: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  defaultSourceId: string;
  defaultTargetId: string;
}
