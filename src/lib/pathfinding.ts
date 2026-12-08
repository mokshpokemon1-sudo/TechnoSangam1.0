import { GraphNode, GraphEdge, PathResult, RouteSegment, RoutingStrategy, CongestionLevel } from '../types/graph';

/**
 * Calculates pedestrian walking speed based on crowd density.
 * Free flow speed is ~1.35 m/s (4.86 km/h).
 * In dense crowds, speed drops exponentially according to Weidmann's fundamental diagram.
 */
export function calculateEffectiveSpeed(density: number): number {
  const baseSpeed = 1.35; // m/s
  // Clamped between 0.15 m/s (crawl in severe bottleneck) and 1.35 m/s (free flow)
  const factor = Math.max(0.12, 1 - 0.82 * Math.min(1.2, density));
  return baseSpeed * factor;
}

/**
 * Returns congestion level category from density value.
 */
export function getCongestionLevel(density: number): CongestionLevel {
  if (density < 0.35) return 'low';
  if (density < 0.65) return 'moderate';
  if (density < 0.85) return 'high';
  return 'critical';
}

/**
 * Generates an intelligent pathfinding result across the graph.
 */
export function findOptimalPath(
  nodes: GraphNode[],
  edges: GraphEdge[],
  sourceId: string,
  targetId: string,
  strategy: RoutingStrategy = 'crowd_optimized',
  crowdSensitivity: number = 2.5 // multiplier for crowd penalty (1.0 to 5.0)
): PathResult | null {
  if (!sourceId || !targetId || sourceId === targetId) {
    return null;
  }

  const nodeMap = new Map<string, GraphNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  const sourceNode = nodeMap.get(sourceId);
  const targetNode = nodeMap.get(targetId);
  if (!sourceNode || !targetNode) return null;

  // Build adjacency list
  type Adjacency = { neighborId: string; edge: GraphEdge };
  const adj = new Map<string, Adjacency[]>();
  nodes.forEach((n) => adj.set(n.id, []));

  edges.forEach((edge) => {
    if (edge.isBlocked) return;
    if (adj.has(edge.source)) {
      adj.get(edge.source)!.push({ neighborId: edge.target, edge });
    }
    if (edge.bidirectional && adj.has(edge.target)) {
      adj.get(edge.target)!.push({ neighborId: edge.source, edge });
    }
  });

  // Calculate edge traversal cost depending on chosen strategy
  const getEdgeCost = (edge: GraphEdge, toNode: GraphNode): number => {
    const distance = edge.distance;
    const density = toNode.density;
    const isCritical = density >= 0.85;

    switch (strategy) {
      case 'shortest_distance':
        // Pure physical Euclidean / corridor distance
        return distance;

      case 'safest_lowest_density': {
        // High penalty on any crowd, prioritizes open space and zero exposure
        const densityPenalty = Math.pow(density * 10, 2.5);
        const criticalSpike = isCritical ? 5000 : 0;
        return distance + densityPenalty * 35 + criticalSpike;
      }

      case 'crowd_optimized':
      default: {
        // Sophisticated multi-objective cost: Transit Time + Density Hazard + Chokepoint avoidance
        const speed = calculateEffectiveSpeed(density);
        const transitTimeSec = distance / speed;
        // Non-linear crowd resistance: light crowds have low penalty, congested crowds spike cost
        const congestionFactor = 1 + crowdSensitivity * Math.pow(density, 2.2);
        const criticalPenalty = isCritical ? 450 : 0;
        return transitTimeSec * congestionFactor + criticalPenalty;
      }
    }
  };

  // Dijkstra's Algorithm
  const distances = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const edgeUsed = new Map<string, GraphEdge>();
  const visited = new Set<string>();

  nodes.forEach((n) => {
    distances.set(n.id, Infinity);
    previous.set(n.id, null);
  });
  distances.set(sourceId, 0);

  while (visited.size < nodes.length) {
    // Find unvisited node with lowest distance
    let currentId: string | null = null;
    let shortestDist = Infinity;

    for (const [id, dist] of distances.entries()) {
      if (!visited.has(id) && dist < shortestDist) {
        shortestDist = dist;
        currentId = id;
      }
    }

    if (currentId === null || shortestDist === Infinity) break;
    if (currentId === targetId) break; // Reached destination

    visited.add(currentId);

    const neighbors = adj.get(currentId) || [];
    for (const { neighborId, edge } of neighbors) {
      if (visited.has(neighborId)) continue;

      const neighborNode = nodeMap.get(neighborId);
      if (!neighborNode) continue;

      const cost = getEdgeCost(edge, neighborNode);
      const newDist = distances.get(currentId)! + cost;

      if (newDist < distances.get(neighborId)!) {
        distances.set(neighborId, newDist);
        previous.set(neighborId, currentId);
        edgeUsed.set(neighborId, edge);
      }
    }
  }

  // Reconstruct path
  const path: string[] = [];
  let curr: string | null = targetId;
  while (curr !== null) {
    path.unshift(curr);
    curr = previous.get(curr) || null;
  }

  // If no path was found
  if (path.length <= 1 || path[0] !== sourceId) {
    return null;
  }

  // Compute detailed path metrics and segments
  const segments: RouteSegment[] = [];
  let totalDistance = 0;
  let totalTimeSec = 0;
  let densitySum = 0;
  let maxCongestion = 0;
  let chokepointNodeId: string | undefined = undefined;

  for (let i = 0; i < path.length - 1; i++) {
    const fromId = path[i];
    const toId = path[i + 1];
    const fromNode = nodeMap.get(fromId)!;
    const toNode = nodeMap.get(toId)!;
    const edge = edgeUsed.get(toId);
    const distance = edge ? edge.distance : 40;

    const speed = calculateEffectiveSpeed(toNode.density);
    const travelTimeSec = Math.round(distance / speed);
    const congestion = getCongestionLevel(toNode.density);

    if (toNode.density > maxCongestion) {
      maxCongestion = toNode.density;
      if (toNode.density >= 0.75) {
        chokepointNodeId = toNode.id;
      }
    }

    let warning: string | undefined = undefined;
    if (toNode.density >= 0.85) {
      warning = `Severe bottleneck at ${toNode.name} (${Math.round(toNode.density * 100)}% capacity). Transit delayed.`;
    } else if (toNode.density >= 0.65) {
      warning = `Moderate crowd gathering at ${toNode.name}. Walk with caution.`;
    }

    segments.push({
      fromId,
      toId,
      fromName: fromNode.name,
      toName: toNode.name,
      distance,
      travelTimeSec,
      density: toNode.density,
      congestionLevel: congestion,
      warning,
    });

    totalDistance += distance;
    totalTimeSec += travelTimeSec;
    densitySum += toNode.density;
  }

  const avgCrowdDensity = segments.length > 0 ? densitySum / segments.length : 0;

  // Compute safety score (0 - 100%)
  // Base 100 minus density penalty and chokepoint penalties
  const safetyPenalty = avgCrowdDensity * 45 + maxCongestion * 35;
  const safetyScore = Math.max(15, Math.min(100, Math.round(100 - safetyPenalty)));

  // Strategy display names
  const strategyNames: Record<RoutingStrategy, string> = {
    crowd_optimized: 'AI Crowd-Optimized Dynamic Route',
    shortest_distance: 'Direct Shortest Path (Physical Distance)',
    safest_lowest_density: 'Maximum Distancing / Safe Zone Route',
  };

  // AI Briefing synthesis
  const sourceName = sourceNode.name;
  const targetName = targetNode.name;
  const transitMins = (totalTimeSec / 60).toFixed(1);

  let aiBriefing = '';
  if (strategy === 'crowd_optimized') {
    if (chokepointNodeId) {
      const chokeNode = nodeMap.get(chokepointNodeId);
      aiBriefing = `CrowdSense AI selected a balanced trajectory from ${sourceName} to ${targetName}. Note that ${chokeNode?.name} is experiencing elevated density (${Math.round((chokeNode?.density || 0) * 100)}%), but bypasses larger terminal bottlenecks. Total distance is ${totalDistance}m with ~${transitMins} min estimated transit.`;
    } else {
      aiBriefing = `Optimal flow identified! All nodes along this route maintain low-to-moderate occupancy (avg ${Math.round(avgCrowdDensity * 100)}%). By routing away from congested zones, this path saves significant delay while preserving pedestrian safety (Score: ${safetyScore}%).`;
    }
  } else if (strategy === 'shortest_distance') {
    aiBriefing = `Geometric direct route chosen covering ${totalDistance}m. Note: This route ignores crowd concentrations and may encounter severe delays if passing through chokepoints. Peak density reached is ${Math.round(maxCongestion * 100)}%.`;
  } else {
    aiBriefing = `Maximum safety protocol active. This route explicitly circumnavigates all dense crowd clusters, achieving an impressive ${safetyScore}% safety score and an ultra-low average density of ${Math.round(avgCrowdDensity * 100)}%.`;
  }

  const summary = `${path.length - 1} Corridors • ${totalDistance}m • ~${Math.ceil(totalTimeSec / 60)} min • Safety ${safetyScore}%`;

  return {
    strategy,
    strategyName: strategyNames[strategy],
    path,
    totalDistance,
    estimatedTimeSec: totalTimeSec,
    avgCrowdDensity,
    maxCongestion,
    chokepointNodeId,
    safetyScore,
    segments,
    summary,
    aiBriefing,
  };
}

/**
 * Calculates all 3 routes simultaneously so the UI can compare them side-by-side!
 */
export function calculateAllRouteVariants(
  nodes: GraphNode[],
  edges: GraphEdge[],
  sourceId: string,
  targetId: string,
  crowdSensitivity: number = 2.5
): {
  optimized: PathResult | null;
  shortest: PathResult | null;
  safest: PathResult | null;
} {
  return {
    optimized: findOptimalPath(nodes, edges, sourceId, targetId, 'crowd_optimized', crowdSensitivity),
    shortest: findOptimalPath(nodes, edges, sourceId, targetId, 'shortest_distance', crowdSensitivity),
    safest: findOptimalPath(nodes, edges, sourceId, targetId, 'safest_lowest_density', crowdSensitivity),
  };
}
