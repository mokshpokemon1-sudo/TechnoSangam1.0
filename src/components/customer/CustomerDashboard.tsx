import React, { useState, useMemo, useEffect } from 'react';
import {
  Navigation,
  MapPin,
  ArrowRightLeft,
  Sparkles,
  Zap,
  ShieldCheck,
  Clock,
  ArrowRight,
  AlertTriangle,
  Layers,
  ChevronRight,
  TrendingUp,
  LogOut,
  Building2,
  CheckCircle2,
  Info,
  Radio,
  Eye,
  SlidersHorizontal,
  Compass
} from 'lucide-react';
import { UserProfile } from '../../types/auth';
import { GRAPH_PRESETS } from '../../lib/graphPresets';
import { GraphNode, GraphEdge, PathResult, RoutingStrategy } from '../../types/graph';
import { calculateAllRouteVariants, getCongestionLevel } from '../../lib/pathfinding';
import { cn } from '../../lib/utils';

interface CustomerDashboardProps {
  user: UserProfile;
  onLogout: () => void;
  onSwitchToAdmin?: () => void;
}

export default function CustomerDashboard({
  user,
  onLogout,
  onSwitchToAdmin,
}: CustomerDashboardProps) {
  // Selected facility preset
  const [selectedPresetId, setSelectedPresetId] = useState<string>('temple_campus');

  const currentPreset = useMemo(() => {
    return GRAPH_PRESETS.find((p) => p.id === selectedPresetId) || GRAPH_PRESETS[0];
  }, [selectedPresetId]);

  const [nodes, setNodes] = useState<GraphNode[]>(currentPreset.nodes);
  const [edges, setEdges] = useState<GraphEdge[]>(currentPreset.edges);
  const [sourceId, setSourceId] = useState<string>(currentPreset.defaultSourceId);
  const [targetId, setTargetId] = useState<string>(currentPreset.defaultTargetId);

  // Active view on the map: 'sophisticated' | 'shortest' | 'both'
  const [activeMapRouteView, setActiveMapRouteView] = useState<'sophisticated' | 'shortest' | 'both'>('sophisticated');

  // Real-time clock for dashboard
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Update topology when facility changes
  useEffect(() => {
    const preset = GRAPH_PRESETS.find((p) => p.id === selectedPresetId) || GRAPH_PRESETS[0];
    setNodes(JSON.parse(JSON.stringify(preset.nodes)));
    setEdges(JSON.parse(JSON.stringify(preset.edges)));
    setSourceId(preset.defaultSourceId);
    setTargetId(preset.defaultTargetId);
  }, [selectedPresetId]);

  // Node Map
  const nodeMap = useMemo(() => {
    const map = new Map<string, GraphNode>();
    nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [nodes]);

  // Compute all route variants
  const routeVariants = useMemo(() => {
    return calculateAllRouteVariants(nodes, edges, sourceId, targetId, 2.8);
  }, [nodes, edges, sourceId, targetId]);

  const shortestRoute = routeVariants.shortest;
  const sophisticatedRoute = routeVariants.optimized;

  // Comparison metrics
  const distanceDiff = shortestRoute && sophisticatedRoute
    ? sophisticatedRoute.totalDistance - shortestRoute.totalDistance
    : 0;

  const timeDiffSec = shortestRoute && sophisticatedRoute
    ? shortestRoute.estimatedTimeSec - sophisticatedRoute.estimatedTimeSec
    : 0;

  const timeSavedMins = (Math.max(0, timeDiffSec) / 60).toFixed(1);

  // Edge set lookups for SVG rendering
  const shortestEdges = useMemo(() => {
    const set = new Set<string>();
    if (shortestRoute && shortestRoute.path.length > 1) {
      for (let i = 0; i < shortestRoute.path.length - 1; i++) {
        const u = shortestRoute.path[i];
        const v = shortestRoute.path[i + 1];
        set.add(`${u}->${v}`);
        set.add(`${v}->${u}`);
      }
    }
    return set;
  }, [shortestRoute]);

  const sophisticatedEdges = useMemo(() => {
    const set = new Set<string>();
    if (sophisticatedRoute && sophisticatedRoute.path.length > 1) {
      for (let i = 0; i < sophisticatedRoute.path.length - 1; i++) {
        const u = sophisticatedRoute.path[i];
        const v = sophisticatedRoute.path[i + 1];
        set.add(`${u}->${v}`);
        set.add(`${v}->${u}`);
      }
    }
    return set;
  }, [sophisticatedRoute]);

  // Overall facility crowd health
  const totalCapacity = nodes.reduce((sum, n) => sum + n.capacity, 0);
  const totalPeople = nodes.reduce((sum, n) => sum + n.peopleCount, 0);
  const overallFacilityDensity = totalCapacity > 0 ? totalPeople / totalCapacity : 0;
  const criticalChokepoints = nodes.filter((n) => n.congestionLevel === 'critical' || n.density >= 0.85);

  return (
    <div className="temple-app min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Customer Header */}
      <header className="sticky top-0 z-40 bg-neutral-950/85 backdrop-blur-xl border-b border-neutral-800/80 px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Facility Title */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-inner">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white font-display">
                  CrowdSense <span className="text-cyan-400 font-mono text-xs uppercase px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20">Shirdi Flow</span>
                </h1>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono font-semibold">
                  Visitor guidance
                </span>
              </div>
              <p className="text-xs text-neutral-400 hidden sm:block">
                Shirdi temple premises · visitor routes and live flow
              </p>
            </div>
          </div>

          {/* User Profile & Actions */}
          <div className="flex items-center gap-3">
            {/* Facility Selector */}
            <div className="hidden md:flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-xl">
              <Building2 className="w-3.5 h-3.5 text-cyan-400" />
              <select
                value={selectedPresetId}
                onChange={(e) => setSelectedPresetId(e.target.value)}
                className="bg-transparent text-xs font-mono text-neutral-200 focus:outline-none cursor-pointer"
              >
                {GRAPH_PRESETS.map((p) => (
                  <option key={p.id} value={p.id} className="bg-neutral-900 text-white">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Profile Avatar & Name */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-xl">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-6 h-6 rounded-full object-cover border border-cyan-400/40"
              />
              <div className="flex flex-col text-left">
                <span className="text-xs font-semibold text-white leading-none">{user.name}</span>
                <span className="text-[10px] font-mono text-cyan-400 uppercase">
                  {user.authProvider === 'google' ? 'Google Verified' : 'Shirdi visitor'}
                </span>
              </div>
            </div>

            {/* Switch to Admin Terminal (for pairing/demo) */}
            {onSwitchToAdmin && (
              <button
                type="button"
                onClick={onSwitchToAdmin}
                className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 text-blue-400 hover:text-blue-300 rounded-xl text-xs font-mono transition-colors cursor-pointer"
                title="Switch to Temple Operations"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Campus operations</span>
              </button>
            )}

            {/* Logout */}
            <button
              type="button"
              onClick={onLogout}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Body */}
      <main className="max-w-7xl mx-auto w-full px-4 lg:px-8 py-6 flex flex-col gap-6 flex-1">
        {/* Welcome Banner & Facility Status */}
        <section className="relative overflow-hidden bg-gradient-to-r from-neutral-900 via-neutral-900/90 to-cyan-950/40 border border-neutral-800 rounded-2xl p-5 shadow-xl">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(circle_at_right,rgba(6,182,212,0.1),transparent_70%)] pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
                <span className="size-2 rounded-full bg-cyan-400 animate-ping" />
                <span>LIVE TEMPLE FLOW • {currentTime}</span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white font-display">
                Welcome, {user.name.split(' ')[0]}. Let’s find a calm path to darshan.
              </h2>
              <p className="text-xs text-neutral-400 mt-1 max-w-xl">
                See activity around the Samadhi Mandir, Dwarkamai, Gurusthan, and other campus places. Compare the direct path with a calmer route.
              </p>
            </div>

            {/* Quick Facility Occupancy Metric */}
            <div className="flex items-center gap-4 bg-neutral-950/70 p-3.5 rounded-xl border border-neutral-800/80 shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase text-neutral-400 block">Temple flow</span>
                <span className={cn(
                  "text-sm font-bold font-mono",
                  overallFacilityDensity > 0.65 ? "text-amber-400" : "text-emerald-400"
                )}>
                  {overallFacilityDensity > 0.65 ? "Busy areas nearby" : "Calm flow across campus"}
                </span>
                <span className="text-[10px] text-neutral-500 font-mono block">
                  {Math.round(overallFacilityDensity * 100)}% area capacity ({totalPeople}/{totalCapacity})
                </span>
              </div>

              {criticalChokepoints.length > 0 && (
                <div className="pl-4 border-l border-neutral-800 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400 animate-pulse shrink-0" />
                  <div className="text-[11px] font-mono">
                    <span className="text-amber-300 font-bold block">{criticalChokepoints.length} busy area(s)</span>
                    <span className="text-neutral-500">Choose a calmer path</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Origin & Destination Waypoint Control Bar */}
        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Origin Selection */}
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                  FROM:
                </span>
                <select
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  className="px-3 py-1.5 bg-neutral-950 border border-neutral-700 rounded-xl text-xs text-neutral-100 font-mono focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      [{n.code}] {n.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Swap Origin / Destination */}
              <button
                type="button"
                onClick={() => {
                  const temp = sourceId;
                  setSourceId(targetId);
                  setTargetId(temp);
                }}
                className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors cursor-pointer"
                title="Swap Start and Destination"
              >
                <ArrowRightLeft className="w-4 h-4" />
              </button>

              {/* Destination Selection */}
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  TO:
                </span>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="px-3 py-1.5 bg-neutral-950 border border-neutral-700 rounded-xl text-xs text-neutral-100 font-mono focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      [{n.code}] {n.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Map Path View Switcher */}
            <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
              <button
                type="button"
                onClick={() => setActiveMapRouteView('sophisticated')}
                className={cn(
                  "px-3 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer",
                  activeMapRouteView === 'sophisticated'
                    ? "bg-cyan-500 text-black font-bold shadow-md shadow-cyan-500/20"
                    : "text-neutral-400 hover:text-white"
                )}
              >
                🌿 Calmer path
              </button>
              <button
                type="button"
                onClick={() => setActiveMapRouteView('shortest')}
                className={cn(
                  "px-3 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer",
                  activeMapRouteView === 'shortest'
                    ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20"
                    : "text-neutral-400 hover:text-white"
                )}
              >
                ↗ Shortest
              </button>
              <button
                type="button"
                onClick={() => setActiveMapRouteView('both')}
                className={cn(
                  "px-3 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer",
                  activeMapRouteView === 'both'
                    ? "bg-purple-600 text-white font-bold shadow-md shadow-purple-500/20"
                    : "text-neutral-400 hover:text-white"
                )}
              >
                Compare routes
              </button>
            </div>
          </div>
        </section>

        {/* The Two Key Comparison Cards Requested: Shortest Dist vs Most Sophisticated Dist */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card 1: Shortest Distance Route */}
          <div className={cn(
            "p-5 rounded-2xl border transition-all relative flex flex-col justify-between overflow-hidden",
            activeMapRouteView === 'shortest'
              ? "bg-neutral-900 border-blue-500/60 shadow-xl shadow-blue-500/10 ring-1 ring-blue-500/30"
              : "bg-neutral-900/80 border-neutral-800 hover:border-neutral-700"
          )}>
            <div className="space-y-4">
              {/* Card Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      Shortest path
                    </h3>
                    <span className="text-[11px] font-mono text-neutral-400">
                      Direct walk across campus
                    </span>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-mono font-bold uppercase">
                  Direct route
                </span>
              </div>

              {/* Metrics Grid */}
              {shortestRoute ? (
                <>
                  <div className="grid grid-cols-3 gap-2 p-3 bg-neutral-950/80 rounded-xl border border-neutral-800">
                    <div>
                      <span className="text-[10px] font-mono text-neutral-500 block uppercase">Total Distance</span>
                      <span className="text-xl font-bold font-mono text-white">
                        {shortestRoute.totalDistance}m
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-neutral-500 block uppercase">Est. Walk Time</span>
                      <span className="text-xl font-bold font-mono text-blue-300">
                        ~{Math.ceil(shortestRoute.estimatedTimeSec / 60)} min
                      </span>
                      <span className="text-[9px] font-mono text-neutral-500 block">({shortestRoute.estimatedTimeSec}s)</span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-neutral-500 block uppercase">Busiest area</span>
                      <span className={cn(
                        "text-xl font-bold font-mono",
                        shortestRoute.maxCongestion >= 0.8 ? "text-red-400" : "text-amber-400"
                      )}>
                        {Math.round(shortestRoute.maxCongestion * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Congestion Notice */}
                  {shortestRoute.maxCongestion >= 0.75 ? (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                          <strong className="text-white block">Busy approach on this path:</strong>
                        <span>
                          This path is shorter but passes through a busy area ({shortestRoute.chokepointNodeId ? nodeMap.get(shortestRoute.chokepointNodeId)?.name : 'the main approach'}).
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-400 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-neutral-500" />
                      <span>Direct corridor flow currently stable.</span>
                    </div>
                  )}

                  {/* Route Corridor Chips */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono text-neutral-500 uppercase">Route Waypoints:</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {shortestRoute.path.map((nodeId, idx) => (
                        <React.Fragment key={nodeId}>
                          <span className="px-2 py-0.5 rounded-lg bg-neutral-800 border border-neutral-700 text-xs font-mono text-neutral-200">
                            {nodeMap.get(nodeId)?.name || nodeId}
                          </span>
                          {idx < shortestRoute.path.length - 1 && (
                            <ArrowRight className="w-3 h-3 text-neutral-600" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-xs text-neutral-500">Route calculating...</p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-800/80 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveMapRouteView('shortest')}
                className="text-xs font-mono text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
              >
                <span>Highlight on Map</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono text-neutral-500">
                {shortestRoute ? `${shortestRoute.path.length - 1} Corridors` : ''}
              </span>
            </div>
          </div>

          {/* Card 2: Most Sophisticated Distance Route (Crowd-Optimized) */}
          <div className={cn(
            "p-5 rounded-2xl border transition-all relative flex flex-col justify-between overflow-hidden",
            activeMapRouteView === 'sophisticated'
              ? "bg-neutral-900 border-cyan-500/60 shadow-xl shadow-cyan-500/15 ring-1 ring-cyan-500/30"
              : "bg-neutral-900/80 border-neutral-800 hover:border-neutral-700"
          )}>
            <div className="space-y-4">
              {/* Card Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      Calmer route
                    </h3>
                    <span className="text-[11px] font-mono text-cyan-300">
                      A path through quieter areas
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold uppercase shadow-sm">
                      Suggested path
                </span>
              </div>

              {/* Metrics Grid */}
              {sophisticatedRoute ? (
                <>
                  <div className="grid grid-cols-3 gap-2 p-3 bg-neutral-950/80 rounded-xl border border-cyan-500/20">
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 block uppercase">Route distance</span>
                      <span className="text-xl font-bold font-mono text-white">
                        {sophisticatedRoute.totalDistance}m
                      </span>
                      {distanceDiff > 0 && (
                        <span className="text-[9px] font-mono text-neutral-500 block">+{distanceDiff}m detour</span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 block uppercase">Est. Walk Time</span>
                      <span className="text-xl font-bold font-mono text-cyan-300">
                        ~{Math.ceil(sophisticatedRoute.estimatedTimeSec / 60)} min
                      </span>
                      <span className="text-[9px] font-mono text-neutral-500 block">({sophisticatedRoute.estimatedTimeSec}s)</span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 block uppercase">Comfort rating</span>
                      <span className="text-xl font-bold font-mono text-emerald-400">
                        {sophisticatedRoute.safetyScore}%
                      </span>
                      <span className="text-[9px] font-mono text-emerald-500 block">Optimal Flow</span>
                    </div>
                  </div>

                  {/* Advantage Notice */}
                  {timeDiffSec > 15 ? (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-start gap-2.5">
                      <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-white block">About {timeSavedMins} minutes saved</strong>
                        <span>
                          This route avoids the busiest approach to support a steadier, more comfortable walk.
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-200 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-cyan-400" />
                      <span>Maintains comfortable spacing with lowest pedestrian exposure.</span>
                    </div>
                  )}

                  {/* Route Corridor Chips */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono text-neutral-400 uppercase">Route landmarks:</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {sophisticatedRoute.path.map((nodeId, idx) => (
                        <React.Fragment key={nodeId}>
                          <span className="px-2 py-0.5 rounded-lg bg-cyan-950/40 border border-cyan-500/30 text-xs font-mono text-cyan-200">
                            {nodeMap.get(nodeId)?.name || nodeId}
                          </span>
                          {idx < sophisticatedRoute.path.length - 1 && (
                            <ArrowRight className="w-3 h-3 text-cyan-600" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-xs text-neutral-500">Route calculating...</p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-800/80 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveMapRouteView('sophisticated')}
                className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer font-bold"
              >
                <span>Highlight on Map</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono text-cyan-300">
                {sophisticatedRoute ? `Avg Density: ${Math.round(sophisticatedRoute.avgCrowdDensity * 100)}%` : ''}
              </span>
            </div>
          </div>
        </section>

        {/* Interactive Visual Map with Glowing Route Particles */}
        <section className="relative w-full aspect-[16/8] min-h-[440px] bg-neutral-950 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl">
          {/* Map Overlay Badge */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2 bg-neutral-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-neutral-800 text-xs font-mono text-neutral-300">
            <span className="size-2 rounded-full bg-cyan-400" />
                  <span>Shirdi campus map: </span>
            <strong className="text-white capitalize">{activeMapRouteView === 'sophisticated' ? 'Calmer' : activeMapRouteView} Route</strong>
          </div>

          <svg viewBox="0 0 1200 600" className="w-full h-full">
            <defs>
              <pattern id="cust-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(108, 91, 65, 0.12)" strokeWidth="1" />
              </pattern>

              <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <filter id="glow-blue" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width="100%" height="100%" fill="url(#cust-grid)" />

            {/* Edges */}
            {edges.map((edge) => {
              const u = nodeMap.get(edge.source);
              const v = nodeMap.get(edge.target);
              if (!u || !v) return null;

              const isShortest = shortestEdges.has(`${edge.source}->${edge.target}`);
              const isSophisticated = sophisticatedEdges.has(`${edge.source}->${edge.target}`);

              const showAsShortest = (activeMapRouteView === 'shortest' || activeMapRouteView === 'both') && isShortest;
              const showAsSophisticated = (activeMapRouteView === 'sophisticated' || activeMapRouteView === 'both') && isSophisticated;

              let strokeColor = 'rgba(108, 91, 65, 0.24)';
              let strokeWidth = 2;
              let filter: string | undefined = undefined;

              if (showAsSophisticated && showAsShortest) {
                strokeColor = '#b97837';
                strokeWidth = 5;
                filter = 'url(#glow-cyan)';
              } else if (showAsSophisticated) {
                strokeColor = '#537858';
                strokeWidth = 4;
                filter = 'url(#glow-cyan)';
              } else if (showAsShortest) {
                strokeColor = '#b97837';
                strokeWidth = 4;
                filter = 'url(#glow-blue)';
              }

              const midX = (u.x + v.x) / 2;
              const midY = (u.y + v.y) / 2;

              return (
                <g key={edge.id}>
                  <line
                    x1={u.x}
                    y1={u.y}
                    x2={v.x}
                    y2={v.y}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={showAsSophisticated || showAsShortest ? '8 4' : 'none'}
                    filter={filter}
                    className={cn((showAsSophisticated || showAsShortest) && "animate-pulse")}
                  />

                  {/* Distance label */}
                  <rect
                    x={midX - 20}
                    y={midY - 10}
                    width="40"
                    height="20"
                    rx="5"
                    fill="#fffaf0"
                    stroke={showAsSophisticated ? '#537858' : showAsShortest ? '#b97837' : '#d9cfbf'}
                    strokeWidth="1"
                  />
                  <text
                    x={midX}
                    y={midY + 4}
                    textAnchor="middle"
                    fill={showAsSophisticated ? '#537858' : showAsShortest ? '#a96e2a' : '#8d806c'}
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {edge.distance}m
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const isSource = node.id === sourceId;
              const isTarget = node.id === targetId;
              const isCritical = node.congestionLevel === 'critical';

              let ringColor = '#6f8c62';
              if (isCritical) ringColor = '#a66f52';
              else if (node.congestionLevel === 'high') ringColor = '#c18b3f';
              else if (node.congestionLevel === 'moderate') ringColor = '#be9c52';

              return (
                <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                  {/* Ping Ring for Waypoints */}
                  {(isSource || isTarget) && (
                    <circle
                      r="36"
                      fill="none"
                      stroke={isSource ? '#537858' : '#b97837'}
                      strokeWidth="2"
                      opacity="0.5"
                      className="animate-ping"
                    />
                  )}

                  {/* Main Circle */}
                  <circle
                    r="26"
                    fill="#fffaf0"
                    stroke={isSource ? '#537858' : isTarget ? '#b97837' : ringColor}
                    strokeWidth={isSource || isTarget ? 3 : 2}
                  />

                  {/* Density Arc */}
                  <circle
                    r="21"
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="3"
                    strokeDasharray={`${node.density * 132} 132`}
                    strokeLinecap="round"
                    transform="rotate(-90)"
                  />

                  {/* Center Code */}
                  <text
                    textAnchor="middle"
                    dy="4"
                    fill="#39332b"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.code}
                  </text>

                  {/* Top Flag */}
                  {isSource && (
                    <g transform="translate(0, -36)">
                      <rect x="-32" y="-11" width="64" height="18" rx="4" fill="#dce8d6" />
                      <text textAnchor="middle" dy="1" fill="#365b44" fontSize="9" fontWeight="bold" fontFamily="monospace">
                        FROM
                      </text>
                    </g>
                  )}
                  {isTarget && (
                    <g transform="translate(0, -36)">
                      <rect x="-38" y="-11" width="76" height="18" rx="4" fill="#f1dfc2" />
                      <text textAnchor="middle" dy="1" fill="#8c5a25" fontSize="9" fontWeight="bold" fontFamily="monospace">
                        DARSHAN
                      </text>
                    </g>
                  )}

                  {/* Name Label */}
                  <g transform="translate(0, 34)">
                    <rect
                      x="-60"
                      y="0"
                      width="120"
                      height="20"
                      rx="5"
                      fill="#fffaf0"
                      stroke={ringColor}
                      strokeWidth="1"
                    />
                    <text
                      textAnchor="middle"
                      dy="13"
                      fill="#51483b"
                      fontSize="9"
                      fontWeight="600"
                    >
                      {node.name.length > 16 ? node.name.slice(0, 14) + '..' : node.name}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </section>

        {/* Turn-by-Turn Wayfinding Instructions for Customer */}
        {sophisticatedRoute && (
          <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                  Suggested route to darshan
                </h3>
              </div>
              <span className="text-xs font-mono text-cyan-300">
                {sophisticatedRoute.segments.length} walking steps
              </span>
            </div>

            <div className="space-y-2.5">
              {sophisticatedRoute.segments.map((seg, idx) => (
                <div
                  key={`${seg.fromId}-${seg.toId}-${idx}`}
                  className="p-3 bg-neutral-950/70 border border-neutral-800/80 rounded-xl flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 font-mono font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="font-semibold text-white flex items-center gap-1.5">
                        <span>From {seg.fromName}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-neutral-500" />
                        <span className="text-cyan-300">{seg.toName}</span>
                      </div>
                      <div className="text-[11px] font-mono text-neutral-400 mt-0.5">
                        Distance: {seg.distance}m • Est: ~{seg.travelTimeSec} seconds
                      </div>
                    </div>
                  </div>

                  <span className={cn(
                    "px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase",
                    seg.congestionLevel === 'critical' ? "bg-red-500/20 text-red-300 border border-red-500/30" :
                    seg.congestionLevel === 'high' ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" :
                    "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  )}>
                    {seg.congestionLevel === 'critical' ? 'Heavy Crowds' :
                     seg.congestionLevel === 'high' ? 'Moderate Traffic' : 'Clear & Rapid'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Customer Footer */}
      <footer className="border-t border-neutral-800/80 bg-neutral-950 px-4 py-4 text-center text-xs text-neutral-500 font-mono">
        CrowdSense AI · Shirdi campus wayfinding · Video processed locally
      </footer>
    </div>
  );
}
