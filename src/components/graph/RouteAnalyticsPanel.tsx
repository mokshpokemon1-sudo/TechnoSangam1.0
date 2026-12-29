import { useLanguage } from "../../lib/language";
import React from 'react';
import {
  Navigation,
  ShieldCheck,
  Zap,
  Clock,
  MapPin,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Radio,
  Sparkles,
  Info,
  Layers,
  ChevronRight
} from 'lucide-react';
import { PathResult, RoutingStrategy, GraphNode } from '../../types/graph';
import { cn } from '../../lib/utils';

interface RouteAnalyticsPanelProps {
  activeResult: PathResult | null;
  allVariants: {
    optimized: PathResult | null;
    shortest: PathResult | null;
    safest: PathResult | null;
  };
  activeStrategy: RoutingStrategy;
  onSelectStrategy: (strat: RoutingStrategy) => void;
  nodes: GraphNode[];
  onInspectNode: (node: GraphNode) => void;
  crowdSensitivity: number;
  onCrowdSensitivityChange: (val: number) => void;
}

export default function RouteAnalyticsPanel({
  activeResult,
  allVariants,
  activeStrategy,
  onSelectStrategy,
  nodes,
  onInspectNode,
  crowdSensitivity,
  onCrowdSensitivityChange,
}: RouteAnalyticsPanelProps) {
  const { t } = useLanguage();
  const nodeMap = new Map<string, GraphNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  if (!activeResult) {
    return (
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-center text-neutral-400">
        <Navigation className="w-8 h-8 text-neutral-600 mx-auto mb-2" />
        <h4 className="text-sm font-semibold text-neutral-300">No Active Route Selected</h4>
        <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
          Choose a Start Node and Destination Node from the controls above or click directly on the graph nodes to calculate the most sophisticated crowd-aware route.
        </p>
      </div>
    );
  }

  // Calculate comparisons vs shortest path
  const shortest = allVariants.shortest;
  const timeDifferenceSec = shortest ? shortest.estimatedTimeSec - activeResult.estimatedTimeSec : 0;
  const timeSavedMins = (timeDifferenceSec / 60).toFixed(1);

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl flex flex-col gap-5">
      {/* Route Strategy Selector Tabs */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Route-planning simulation
          </span>
          <span className="text-[11px] font-mono text-cyan-400">
            Multi-Objective Evaluation
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Tab 1: AI Crowd Optimized */}
          <button
            type="button"
            onClick={() => onSelectStrategy('crowd_optimized')}
            className={cn(
              "p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1",
              activeStrategy === 'crowd_optimized'
                ? "bg-cyan-500/15 border-cyan-500/60 ring-1 ring-cyan-500/30 text-white shadow-lg shadow-cyan-500/10"
                : "bg-neutral-950/60 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Calmer route
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
              Lowest modeled cost
              </span>
            </div>
            <span className="text-[11px] text-neutral-300 font-mono mt-0.5">
              {allVariants.optimized ? `~${Math.ceil(allVariants.optimized.estimatedTimeSec / 60)} min • ${allVariants.optimized.totalDistance}m` : 'Analyzing'}
            </span>
            <span className="text-[10px] text-neutral-500">
              Steers around busy areas
            </span>
          </button>

          {/* Tab 2: Shortest Distance */}
          <button
            type="button"
            onClick={() => onSelectStrategy('shortest_distance')}
            className={cn(
              "p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1",
              activeStrategy === 'shortest_distance'
                ? "bg-blue-500/15 border-blue-500/60 ring-1 ring-blue-500/30 text-white shadow-lg shadow-blue-500/10"
                : "bg-neutral-950/60 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Shortest Distance
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                Geometric
              </span>
            </div>
            <span className="text-[11px] text-neutral-300 font-mono mt-0.5">
              {allVariants.shortest ? `~${Math.ceil(allVariants.shortest.estimatedTimeSec / 60)} min • ${allVariants.shortest.totalDistance}m` : 'Analyzing'}
            </span>
            <span className="text-[10px] text-neutral-500">
              Ignores crowd bottlenecks
            </span>
          </button>

          {/* Tab 3: Safest / Lowest Density */}
          <button
            type="button"
            onClick={() => onSelectStrategy('safest_lowest_density')}
            className={cn(
              "p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1",
              activeStrategy === 'safest_lowest_density'
                ? "bg-emerald-500/15 border-emerald-500/60 ring-1 ring-emerald-500/30 text-white shadow-lg shadow-emerald-500/10"
                : "bg-neutral-950/60 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Lowest modeled exposure
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                Low Exposure
              </span>
            </div>
            <span className="text-[11px] text-neutral-300 font-mono mt-0.5">
              {allVariants.safest ? `~${Math.ceil(allVariants.safest.estimatedTimeSec / 60)} min • ${allVariants.safest.totalDistance}m` : 'Analyzing'}
            </span>
            <span className="text-[10px] text-neutral-500">
              Prefers lower sample density; not a certified safety route
            </span>
          </button>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Metric 1: Estimated Travel Time */}
        <div className="p-3.5 bg-neutral-950/80 rounded-xl border border-neutral-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              Estimated Walk
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-white">
              {Math.ceil(activeResult.estimatedTimeSec / 60)}
            </span>
            <span className="text-xs text-neutral-400 font-mono">min ({activeResult.estimatedTimeSec}s)</span>
          </div>
          {timeDifferenceSec > 15 && (
            <span className="text-[10px] font-mono text-emerald-400 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Saves {timeSavedMins}m vs congested path!
            </span>
          )}
        </div>

        {/* Metric 2: Total Walking Distance */}
        <div className="p-3.5 bg-neutral-950/80 rounded-xl border border-neutral-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              {t("Distance")}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-white">
              {activeResult.totalDistance}
            </span>
            <span className="text-xs text-neutral-400 font-mono">meters ({activeResult.path.length - 1} corridors)</span>
          </div>
          <span className="text-[10px] font-mono text-neutral-500 mt-1">
            Free flow speed: 1.35 m/s
          </span>
        </div>

        {/* Metric 3: Safety & Distancing Index */}
        <div className="p-3.5 bg-neutral-950/80 rounded-xl border border-neutral-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Safety Index
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className={cn(
              "text-2xl font-bold font-mono",
              activeResult.safetyScore >= 80 ? "text-emerald-400" :
              activeResult.safetyScore >= 60 ? "text-yellow-400" : "text-red-400"
            )}>
              {activeResult.safetyScore}%
            </span>
            <span className="text-xs text-neutral-400 font-mono">rating</span>
          </div>
          <div className="w-full bg-neutral-800 rounded-full h-1 mt-1 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                activeResult.safetyScore >= 80 ? "bg-emerald-400" :
                activeResult.safetyScore >= 60 ? "bg-yellow-400" : "bg-red-400"
              )}
              style={{ width: `${activeResult.safetyScore}%` }}
            />
          </div>
        </div>

        {/* Metric 4: Average Density Encountered */}
        <div className="p-3.5 bg-neutral-950/80 rounded-xl border border-neutral-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              Avg. Density
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-white">
              {Math.round(activeResult.avgCrowdDensity * 100)}%
            </span>
            <span className="text-xs text-neutral-400 font-mono">capacity</span>
          </div>
          <span className="text-[10px] font-mono text-neutral-400 mt-1">
            Max node: {Math.round(activeResult.maxCongestion * 100)}%
          </span>
        </div>
      </div>

      {/* AI Route Intelligence Briefing Box */}
      <div className="p-4 bg-gradient-to-r from-cyan-950/30 via-neutral-950 to-blue-950/30 rounded-xl border border-cyan-500/25 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-2 font-mono text-xs font-bold text-cyan-300">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>Route-planning rationale · sample topology</span>
        </div>
        <p className="text-xs text-neutral-300 leading-relaxed font-sans">
          {activeResult.aiBriefing}
        </p>
      </div>
      <p className="-mt-3 text-[10px] leading-4 text-amber-300">Routes use the configured demo graph and crowd readings. They are not official gate assignments or approved diversions; follow current instructions from on-site authorities.</p>

      {/* Turn-by-Turn Route Itinerary */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
          <span className="font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
            <Navigation className="w-3.5 h-3.5 text-cyan-400" />
            Turn-by-Turn Corridors
          </span>
          <span>{activeResult.segments.length} Legs</span>
        </div>

        <div className="space-y-2">
          {activeResult.segments.map((seg, idx) => {
            const destNode = nodeMap.get(seg.toId);
            return (
              <div
                key={`${seg.fromId}-${seg.toId}-${idx}`}
                className={cn(
                  "p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors",
                  seg.congestionLevel === 'critical' ? "bg-red-950/20 border-red-500/30" :
                  seg.congestionLevel === 'high' ? "bg-amber-950/20 border-amber-500/30" :
                  seg.congestionLevel === 'moderate' ? "bg-yellow-950/15 border-yellow-500/30" :
                  "bg-neutral-950/60 border-neutral-800/80"
                )}
              >
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center font-mono text-xs text-neutral-300 font-bold shrink-0">
                    {idx + 1}
                  </span>

                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <span>{seg.fromName}</span>
                      <ArrowRight className="w-3 h-3 text-neutral-500 shrink-0" />
                      <span className="text-cyan-300">{seg.toName}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] font-mono text-neutral-400">
                      <span>{seg.distance}m</span>
                      <span>•</span>
                      <span>~{seg.travelTimeSec}s transit</span>
                      <span>•</span>
                      <span className={cn(
                        "font-semibold",
                        seg.congestionLevel === 'critical' ? "text-red-400" :
                        seg.congestionLevel === 'high' ? "text-amber-400" :
                        seg.congestionLevel === 'moderate' ? "text-yellow-400" :
                        "text-emerald-400"
                      )}>
                        {Math.round(seg.density * 100)}% density ({seg.congestionLevel})
                      </span>
                    </div>

                    {seg.warning && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-red-300 font-mono">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                        <span>{seg.warning}</span>
                      </div>
                    )}
                  </div>
                </div>

                {destNode && (
                  <button
                    type="button"
                    onClick={() => onInspectNode(destNode)}
                    className="self-end sm:self-center px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Radio className="w-3 h-3 text-cyan-400" />
                    Inspect Camera
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Route Surveillance Feeds Matrix */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
          <span className="font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
            Waypoints Live Feeds Preview
          </span>
          <span className="text-[11px] text-neutral-500">
            Click feed to open full AI monitor
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {activeResult.path.map((nodeId, idx) => {
            const n = nodeMap.get(nodeId);
            if (!n) return null;
            return (
              <div
                key={nodeId}
                onClick={() => onInspectNode(n)}
                className="group relative aspect-video bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden cursor-pointer hover:border-cyan-500/50 transition-all p-2 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between font-mono text-[9px] text-neutral-300">
                  <span className="font-bold text-white flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-cyan-400" />
                    {n.code}
                  </span>
                  <span className={cn(
                    "px-1 py-0.2 rounded font-bold uppercase text-[8px]",
                    n.congestionLevel === 'critical' ? "bg-red-500/20 text-red-400" :
                    n.congestionLevel === 'high' ? "bg-amber-500/20 text-amber-400" :
                    n.congestionLevel === 'moderate' ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-emerald-500/20 text-emerald-400"
                  )}>
                    {Math.round(n.density * 100)}%
                  </span>
                </div>

                <div className="text-[10px] text-neutral-400 truncate group-hover:text-white transition-colors">
                  {n.name}
                </div>

                <div className="flex items-center justify-between text-[9px] font-mono text-neutral-500">
                  <span>👥 {n.peopleCount}/{n.capacity}</span>
                  <span className="uppercase text-neutral-400">{n.feedConfig.type}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
