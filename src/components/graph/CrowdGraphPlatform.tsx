import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import {
  Layers,
  MapPin,
  Navigation,
  ArrowRightLeft,
  Sparkles,
  Sliders,
  Play,
  Pause,
  AlertTriangle,
  RotateCcw,
  Plus,
  Radio,
  Building2,
  Train,
  Ticket
} from 'lucide-react';
import { GRAPH_PRESETS } from '../../lib/graphPresets';
import { GraphNode, GraphEdge, RoutingStrategy, PathResult } from '../../types/graph';
import { calculateAllRouteVariants, getCongestionLevel } from '../../lib/pathfinding';
import GraphCanvas from './GraphCanvas';
import RouteAnalyticsPanel from './RouteAnalyticsPanel';
import NodeDetailModal from './NodeDetailModal';
import NodeFeedMonitor from './NodeFeedMonitor';
import { cn } from '../../lib/utils';
import { saveNashikCrowdSnapshot } from '../../lib/crowdSnapshot';
import { SAMPLE_CROWD_VIDEO_URL } from '../../lib/assetPaths';
import { useLanguage } from '../../lib/language';

interface CrowdGraphPlatformProps {
  model: cocoSsd.ObjectDetection | null;
  monitorFocus?: boolean;
  detectionRequested: boolean;
  onEnableDetection: () => void;
  modelError: string | null;
}

export default function CrowdGraphPlatform({ model, monitorFocus = false, detectionRequested, onEnableDetection, modelError }: CrowdGraphPlatformProps) {
  const { t } = useLanguage();
  // Preset Selection
  const [selectedPresetId, setSelectedPresetId] = useState<string>(monitorFocus ? 'temple_campus' : 'nashik_simhastha');

  // Active Topology
  const currentPreset = useMemo(() => {
    return GRAPH_PRESETS.find((p) => p.id === selectedPresetId) || GRAPH_PRESETS[0];
  }, [selectedPresetId]);

  const [nodes, setNodes] = useState<GraphNode[]>(currentPreset.nodes);
  const [edges, setEdges] = useState<GraphEdge[]>(currentPreset.edges);
  const [sourceId, setSourceId] = useState<string>(currentPreset.defaultSourceId);
  const [targetId, setTargetId] = useState<string>(currentPreset.defaultTargetId);

  // Pathfinding Options
  const [activeStrategy, setActiveStrategy] = useState<RoutingStrategy>('crowd_optimized');
  const [crowdSensitivity, setCrowdSensitivity] = useState<number>(2.5);

  // Inspector Modal State
  const [inspectingNode, setInspectingNode] = useState<GraphNode | null>(null);
  const [previewIds, setPreviewIds] = useState<string[]>([]);
  const [showPreviews, setShowPreviews] = useState(monitorFocus);

  // Camera Devices
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);

  // Simulation Loop State
  const [isSimulating, setIsSimulating] = useState(false);
  const simIntervalRef = useRef<number | null>(null);
  const lastSnapshotWriteAtRef = useRef(0);

  useEffect(() => {
    setSelectedPresetId(monitorFocus ? 'temple_campus' : 'nashik_simhastha');
    setShowPreviews(monitorFocus);
    setPreviewIds([]);
  }, [monitorFocus]);

  // Enumerate cameras
  const refreshCameras = async () => {
    try {
      const devices = await navigator.mediaDevices?.enumerateDevices();
      setCameraDevices((devices || []).filter((device) => device.kind === 'videoinput'));
    } catch {
      setCameraDevices([]);
    }
  };
  useEffect(() => {
    void refreshCameras();
    navigator.mediaDevices?.addEventListener('devicechange', refreshCameras);
    return () => navigator.mediaDevices?.removeEventListener('devicechange', refreshCameras);
  }, []);

  // Update topology when preset changes
  useEffect(() => {
    const preset = GRAPH_PRESETS.find((p) => p.id === selectedPresetId) || GRAPH_PRESETS[0];
    setPreviewIds([]);
    setInspectingNode(null);
    setNodes(JSON.parse(JSON.stringify(preset.nodes)));
    setEdges(JSON.parse(JSON.stringify(preset.edges)));
    setSourceId(preset.defaultSourceId);
    setTargetId(preset.defaultTargetId);
  }, [selectedPresetId]);

  // Simulation Loop: periodically fluctuates crowd levels to test real-time dynamic rerouting
  useEffect(() => {
    if (isSimulating) {
      simIntervalRef.current = window.setInterval(() => {
        setNodes((prevNodes) => {
          return prevNodes.map((node) => {
            // Pick some nodes to fluctuate
            if (Math.random() > 0.4) {
              const delta = (Math.floor(Math.random() * 5) - 2); // -2 to +2
              const newCount = Math.max(0, Math.min(Math.round(node.capacity * 1.2), node.peopleCount + delta));
              const density = Math.min(1.2, newCount / node.capacity);
              const level = getCongestionLevel(density);
              return {
                ...node,
                peopleCount: newCount,
                density,
                congestionLevel: level,
              };
            }
            return node;
          });
        });
      }, 2500);
    } else {
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    }

    return () => {
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    };
  }, [isSimulating]);

  // Calculate Route Variants
  const allVariants = useMemo(() => {
    return calculateAllRouteVariants(nodes, edges, sourceId, targetId, crowdSensitivity);
  }, [nodes, edges, sourceId, targetId, crowdSensitivity]);

  const activePathResult: PathResult | null = useMemo(() => {
    switch (activeStrategy) {
      case 'shortest_distance':
        return allVariants.shortest;
      case 'safest_lowest_density':
        return allVariants.safest;
      case 'crowd_optimized':
      default:
        return allVariants.optimized;
    }
  }, [activeStrategy, allVariants]);

  // Node position drag update
  const handleUpdateNodePosition = (nodeId: string, x: number, y: number) => {
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, x, y } : n)));
  };

  // Add new node
  const handleAddNode = (x: number, y: number) => {
    const nextIndex = nodes.length + 1;
    const newNode: GraphNode = {
      id: `custom_node_${Date.now()}`,
      code: `N-${nextIndex}`,
      name: `Surveillance Zone ${nextIndex}`,
      description: 'Custom designated monitoring station',
      x,
      y,
      capacity: 40,
      peopleCount: 8,
      density: 8 / 40,
      congestionLevel: 'low',
      baseTransitTimeSec: 30,
      isActive: true,
      isDetecting: true,
      history: [],
      feedConfig: {
        type: 'file',
        fileUrl: SAMPLE_CROWD_VIDEO_URL,
        fileName: 'sample-crowd.mp4',
      },
    };

    // Automatically link to closest existing node if any
    let closestNode: GraphNode | null = null;
    let minDistance = Infinity;
    nodes.forEach((n) => {
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < minDistance) {
        minDistance = d;
        closestNode = n;
      }
    });

    setNodes((prev) => [...prev, newNode]);

    if (closestNode) {
      const newEdge: GraphEdge = {
        id: `edge_${Date.now()}`,
        source: (closestNode as GraphNode).id,
        target: newNode.id,
        distance: Math.max(25, Math.round(minDistance * 0.4)),
        bidirectional: true,
      };
      setEdges((prev) => [...prev, newEdge]);
    }
  };

  // Connect two nodes
  const handleConnectNodes = (uId: string, vId: string) => {
    const exists = edges.some(
      (e) => (e.source === uId && e.target === vId) || (e.source === vId && e.target === uId)
    );
    if (!exists) {
      const u = nodes.find((n) => n.id === uId);
      const v = nodes.find((n) => n.id === vId);
      const dist = u && v ? Math.max(20, Math.round(Math.hypot(u.x - v.x, u.y - v.y) * 0.4)) : 50;
      const newEdge: GraphEdge = {
        id: `edge_${Date.now()}`,
        source: uId,
        target: vId,
        distance: dist,
        bidirectional: true,
      };
      setEdges((prev) => [...prev, newEdge]);
    }
  };

  // Node update from modal
  const handleUpdateNode = (updated: GraphNode) => {
    setNodes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    if (inspectingNode && inspectingNode.id === updated.id) {
      setInspectingNode(updated);
    }
  };

  const handleDetectedPeopleCount = (nodeId: string, count: number) => {
    if (selectedPresetId !== 'nashik_simhastha') return;
    const now = Date.now();
    if (now - lastSnapshotWriteAtRef.current < 1500) return;
    const node = nodes.find((candidate) => candidate.id === nodeId);
    if (!node) return;
    lastSnapshotWriteAtRef.current = now;
    const density = Math.min(1.2, count / node.capacity);
    saveNashikCrowdSnapshot({
      nodeId,
      nodeName: node.name,
      peopleCount: count,
      capacity: node.capacity,
      density,
      updatedAt: now,
    });
  };

  const handlePreviewCount = (nodeId: string, count: number) => {
    handleDetectedPeopleCount(nodeId, count);
    setNodes((previous) => previous.map((area) => {
      if (area.id !== nodeId) return area;
      const density = Math.min(1.2, count / area.capacity);
      const readingSource = area.feedConfig.type === 'camera' ? 'camera' :
        area.feedConfig.type === 'cctv' ? 'stream' :
        area.feedConfig.fileUrl === SAMPLE_CROWD_VIDEO_URL ? 'sample' : 'uploaded';
      return { ...area, peopleCount: count, density, congestionLevel: getCongestionLevel(density), readingSource, readingAt: Date.now() };
    }));
  };

  // Delete node
  const handleDeleteNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setEdges((prev) => prev.filter((e) => e.source !== nodeId && e.target !== nodeId));
    if (sourceId === nodeId && nodes.length > 1) {
      setSourceId(nodes.find((n) => n.id !== nodeId)?.id || '');
    }
    if (targetId === nodeId && nodes.length > 1) {
      setTargetId(nodes.find((n) => n.id !== nodeId && n.id !== sourceId)?.id || '');
    }
  };

  // Reset topology
  const handleResetLayout = () => {
    const preset = GRAPH_PRESETS.find((p) => p.id === selectedPresetId) || GRAPH_PRESETS[0];
    setNodes(JSON.parse(JSON.stringify(preset.nodes)));
    setEdges(JSON.parse(JSON.stringify(preset.edges)));
    setSourceId(preset.defaultSourceId);
    setTargetId(preset.defaultTargetId);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Controls Bar */}
      <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-lg flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-neutral-800/80">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              <span>{t(monitorFocus ? 'Area monitor' : 'Campus flow')}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 uppercase font-semibold">
                {t('Campus map')}
              </span>
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              {t('Sample area readings are illustrative. Select an area to inspect its footage.')}
            </p>
          </div>

          {/* Facility Preset Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-neutral-400">{t('Map preset')}:</span>
            <select
              aria-label={t('Map preset')}
              value={selectedPresetId}
              onChange={(e) => setSelectedPresetId(e.target.value)}
              className="px-3 py-1.5 bg-neutral-950 border border-neutral-700 rounded-xl text-xs text-neutral-200 font-mono focus:outline-none focus:border-cyan-500"
            >
              {GRAPH_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name} ({preset.nodes.length} Nodes)
                </option>
              ))}
            </select>
          </div>
        </div>
        <label className="flex flex-wrap items-center gap-3 text-sm text-neutral-300">
          {t('Select area')}
          <select value={inspectingNode?.id || ''} onChange={(event) => {
            const area = nodes.find((candidate) => candidate.id === event.target.value);
            setInspectingNode(area || null);
          }} className="min-w-0 flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white">
            <option value="">{t('Choose an area to inspect')}</option>
            {nodes.map((area) => <option key={area.id} value={area.id}>{area.code} · {area.name}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-400">
          {model ? <span>{t('People detection ready')}</span> : detectionRequested && !modelError
            ? <span role="status">{t('Loading detection model')}</span>
            : <button type="button" onClick={onEnableDetection} className="rounded-lg border border-cyan-800 px-3 py-2 text-cyan-300">{t('Enable people detection')}</button>}
          {modelError && !model && <span role="status">{t('Detection unavailable. Footage preview still works.')}</span>}
        </div>
        <div className="space-y-3 border-t border-neutral-800 pt-3">
          <button type="button" aria-expanded={showPreviews} onClick={() => {
            setShowPreviews(!showPreviews);
            if (showPreviews) setPreviewIds([]);
          }} className="rounded-lg border border-neutral-700 px-3 py-2 text-sm text-neutral-200">
            {t(showPreviews ? 'Hide multi-area previews' : 'Show multi-area previews')}
          </button>
          {showPreviews && <>
            <p className="text-sm text-neutral-400">{t('Select up to four areas to preview their configured sources.')}</p>
            <div className="flex flex-wrap gap-2">
              {nodes.map((area) => <button key={area.id} type="button" aria-pressed={previewIds.includes(area.id)}
                disabled={!previewIds.includes(area.id) && previewIds.length >= 4}
                onClick={() => setPreviewIds((ids) => ids.includes(area.id) ? ids.filter((id) => id !== area.id) : [...ids, area.id])}
                className={cn('rounded-lg border px-3 py-2 text-sm disabled:opacity-40', previewIds.includes(area.id) ? 'border-cyan-500 bg-cyan-950 text-cyan-200' : 'border-neutral-700 text-neutral-300')}>
                {area.code} · {area.name}
              </button>)}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {nodes.filter((area) => previewIds.includes(area.id)).map((area) => <article key={area.id} className="space-y-2 rounded-xl border border-neutral-800 bg-neutral-950 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm text-white">{area.code} · {area.name}</strong>
                  <button type="button" onClick={() => setInspectingNode(area)} className="text-sm text-cyan-300">{t('Configure source')}</button>
                </div>
                {inspectingNode?.id === area.id
                  ? <p className="p-4 text-sm text-neutral-400">{t('Preview open in area inspector')}</p>
                  : <NodeFeedMonitor node={area} model={model} enableDetection={Boolean(model)}
                      onUpdatePeopleCount={handlePreviewCount} compact />}
              </article>)}
            </div>
          </>}
        </div>

        {!monitorFocus && <>
        {/* Source & Destination Navigation Hub */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-neutral-950/70 p-3.5 rounded-xl border border-neutral-800/70">
          <div className="flex flex-wrap items-center gap-3">
            {/* Start Node Selector */}
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                FROM:
              </span>
              <select
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                className="px-3 py-1.5 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-neutral-100 font-mono focus:outline-none focus:border-emerald-500"
              >
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    [{n.code}] {n.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <button
              type="button"
              onClick={() => {
                const temp = sourceId;
                setSourceId(targetId);
                setTargetId(temp);
              }}
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors cursor-pointer"
              title="Reverse Direction (Swap Start and Destination)"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>

            {/* Destination Selector */}
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                TO:
              </span>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="px-3 py-1.5 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-neutral-100 font-mono focus:outline-none focus:border-cyan-500"
              >
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    [{n.code}] {n.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Crowd Aversion Sensitivity Slider */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-neutral-400 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              Crowd Sensitivity:
            </span>
            <input
              type="range"
              min="0.5"
              max="5.0"
              step="0.5"
              value={crowdSensitivity}
              onChange={(e) => setCrowdSensitivity(parseFloat(e.target.value))}
              className="w-24 accent-cyan-400 cursor-pointer h-1.5 bg-neutral-800 rounded-lg"
              title={`Crowd penalty multiplier: ${crowdSensitivity}x`}
            />
            <span className="text-xs font-mono font-bold text-cyan-300">
              {crowdSensitivity}x
            </span>
          </div>
        </div>
        </>}
      </section>

      {/* Interactive Map Visualizer */}
      {!monitorFocus && <>
      <GraphCanvas
        nodes={nodes}
        edges={edges}
        sourceId={sourceId}
        targetId={targetId}
        activePathResult={activePathResult}
        onSelectNode={(node) => setInspectingNode(node)}
        onUpdateNodePosition={handleUpdateNodePosition}
        onAddNode={handleAddNode}
        onConnectNodes={handleConnectNodes}
        isSimulating={isSimulating}
        onToggleSimulation={() => setIsSimulating(!isSimulating)}
        onResetLayout={handleResetLayout}
      />

      {/* Comprehensive Route Analytics & Itinerary */}
      <RouteAnalyticsPanel
        activeResult={activePathResult}
        allVariants={allVariants}
        activeStrategy={activeStrategy}
        onSelectStrategy={setActiveStrategy}
        nodes={nodes}
        onInspectNode={(node) => setInspectingNode(node)}
        crowdSensitivity={crowdSensitivity}
        onCrowdSensitivityChange={setCrowdSensitivity}
      />
      </>}

      {/* Node Detail Modal / Inspector */}
      {inspectingNode && (
        <NodeDetailModal
          node={inspectingNode}
          areas={nodes}
          onSelectArea={setInspectingNode}
          model={model}
          cameraDevices={cameraDevices}
          onRefreshCameras={refreshCameras}
          isSource={inspectingNode.id === sourceId}
          isTarget={inspectingNode.id === targetId}
          onClose={() => setInspectingNode(null)}
          onUpdateNode={handleUpdateNode}
          onDetectedPeopleCount={handleDetectedPeopleCount}
          onSetSource={(id) => {
            setSourceId(id);
          }}
          onSetTarget={(id) => {
            setTargetId(id);
          }}
          onDeleteNode={handleDeleteNode}
        />
      )}
    </div>
  );
}
