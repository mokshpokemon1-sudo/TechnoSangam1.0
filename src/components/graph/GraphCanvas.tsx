import React, { useRef, useState, useEffect } from 'react';
import {
  Plus,
  Link as LinkIcon,
  RotateCcw,
  Sparkles,
  Maximize2,
  Minimize2,
  Camera,
  Film,
  Radio,
  Play,
  Pause,
  AlertTriangle,
  Move
} from 'lucide-react';
import { GraphNode, GraphEdge, PathResult } from '../../types/graph';
import { cn } from '../../lib/utils';

interface GraphCanvasProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  sourceId: string;
  targetId: string;
  activePathResult: PathResult | null;
  onSelectNode: (node: GraphNode) => void;
  onUpdateNodePosition: (nodeId: string, x: number, y: number) => void;
  onAddNode: (x: number, y: number) => void;
  onConnectNodes: (sourceId: string, targetId: string) => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  onResetLayout: () => void;
}

export default function GraphCanvas({
  nodes,
  edges,
  sourceId,
  targetId,
  activePathResult,
  onSelectNode,
  onUpdateNodePosition,
  onAddNode,
  onConnectNodes,
  isSimulating,
  onToggleSimulation,
  onResetLayout,
}: GraphCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Canvas interaction modes
  const [mode, setMode] = useState<'select' | 'add_node' | 'connect'>('select');
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);

  // Dragging state
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Node Map for fast lookups
  const nodeMap = new Map<string, GraphNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  // Determine which edges are in active path
  const activePathEdges = new Set<string>();
  if (activePathResult && activePathResult.path.length > 1) {
    for (let i = 0; i < activePathResult.path.length - 1; i++) {
      const u = activePathResult.path[i];
      const v = activePathResult.path[i + 1];
      activePathEdges.add(`${u}->${v}`);
      activePathEdges.add(`${v}->${u}`);
    }
  }

  // Handle Dragging
  const handleMouseDown = (node: GraphNode, e: React.MouseEvent) => {
    if (mode === 'connect') {
      if (!connectSourceId) {
        setConnectSourceId(node.id);
      } else if (connectSourceId !== node.id) {
        onConnectNodes(connectSourceId, node.id);
        setConnectSourceId(null);
        setMode('select');
      }
      return;
    }

    if (mode === 'select') {
      e.stopPropagation();
      setDraggingNodeId(node.id);
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        dragOffsetRef.current = {
          x: mouseX - node.x,
          y: mouseY - node.y,
        };
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggingNodeId && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const newX = Math.round(Math.max(50, Math.min(1150, e.clientX - rect.left - dragOffsetRef.current.x)));
      const newY = Math.round(Math.max(50, Math.min(550, e.clientY - rect.top - dragOffsetRef.current.y)));
      onUpdateNodePosition(draggingNodeId, newX, newY);
    }
  };

  const handleMouseUp = () => {
    setDraggingNodeId(null);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (mode === 'add_node' && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const x = Math.round(e.clientX - rect.left);
      const y = Math.round(e.clientY - rect.top);
      onAddNode(x, y);
      setMode('select');
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[16/8] min-h-[460px] bg-neutral-950 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl select-none"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* High-tech Canvas Toolbar */}
      <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 bg-neutral-900/90 backdrop-blur-md p-1.5 rounded-xl border border-neutral-800 shadow-lg">
        <button
          type="button"
          onClick={() => {
            setMode('select');
            setConnectSourceId(null);
          }}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer",
            mode === 'select' ? "bg-cyan-500 text-black font-bold" : "text-neutral-300 hover:bg-neutral-800"
          )}
        >
          <Move className="w-3.5 h-3.5" />
          Navigate / Drag
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('add_node');
            setConnectSourceId(null);
          }}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer",
            mode === 'add_node' ? "bg-cyan-500 text-black font-bold" : "text-neutral-300 hover:bg-neutral-800"
          )}
        >
          <Plus className="w-3.5 h-3.5" />
          Add Node
        </button>

        <button
          type="button"
          onClick={() => {
            setMode(mode === 'connect' ? 'select' : 'connect');
            setConnectSourceId(null);
          }}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer",
            mode === 'connect' ? "bg-cyan-500 text-black font-bold" : "text-neutral-300 hover:bg-neutral-800"
          )}
        >
          <LinkIcon className="w-3.5 h-3.5" />
          Connect Corridors
        </button>

        <div className="h-4 w-px bg-neutral-700 mx-1" />

        <button
          type="button"
          onClick={onToggleSimulation}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer border",
            isSimulating
              ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
              : "bg-neutral-800 text-neutral-300 border-transparent hover:bg-neutral-700"
          )}
          title="Preview how changing crowd levels affect visitor routes"
        >
          {isSimulating ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          Live Flow Sim: {isSimulating ? "ON" : "OFF"}
        </button>

        <button
          type="button"
          onClick={onResetLayout}
          className="p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors cursor-pointer"
          title="Reset Topology to Default"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Mode Status Banner */}
      {mode === 'add_node' && (
        <div className="absolute top-3 right-3 z-20 px-3 py-1 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-mono animate-pulse">
          Click anywhere on the campus map to add a camera area
        </div>
      )}

      {mode === 'connect' && (
        <div className="absolute top-3 right-3 z-20 px-3 py-1 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-mono animate-pulse">
          {connectSourceId ? "Now click target node to create corridor" : "Click first node to start connecting"}
        </div>
      )}

      {/* Interactive SVG Canvas */}
      <svg
        ref={svgRef}
        viewBox="0 0 1200 600"
        className="w-full h-full cursor-crosshair"
        onClick={handleCanvasClick}
      >
        <defs>
          {/* Fine campus-map grid */}
          <pattern id="cyber-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(108, 91, 65, 0.12)" strokeWidth="1" />
          </pattern>

          {/* Neon Glow Filters */}
          <filter id="neon-glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="neon-glow-red" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grid Background */}
        <rect width="100%" height="100%" fill="url(#cyber-grid)" />

        {/* Edges / Corridors */}
        {edges.map((edge) => {
          const fromNode = nodeMap.get(edge.source);
          const toNode = nodeMap.get(edge.target);
          if (!fromNode || !toNode) return null;

          const isPathEdge =
            activePathEdges.has(`${edge.source}->${edge.target}`) ||
            activePathEdges.has(`${edge.target}->${edge.source}`);

          const midX = (fromNode.x + toNode.x) / 2;
          const midY = (fromNode.y + toNode.y) / 2;

          return (
            <g key={edge.id} className="transition-all duration-300">
              {/* Background thicker stroke for click/visibility */}
              <line
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke={isPathEdge ? '#537858' : 'rgba(108, 91, 65, 0.25)'}
                strokeWidth={isPathEdge ? 4 : 2}
                strokeDasharray={isPathEdge ? '8 4' : 'none'}
                filter={undefined}
                className={cn(isPathEdge && "animate-pulse")}
              />

              {/* Edge Distance Badge */}
              <rect
                x={midX - 22}
                y={midY - 11}
                width="44"
                height="22"
                rx="6"
                fill="#fffaf0"
                stroke={isPathEdge ? '#537858' : '#d9cfbf'}
                strokeWidth="1"
              />
              <text
                x={midX}
                y={midY + 4}
                textAnchor="middle"
                fill={isPathEdge ? '#537858' : '#847764'}
                fontSize="10"
                fontFamily="monospace"
                fontWeight="bold"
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
          const isConnectSelected = connectSourceId === node.id;
          const isCritical = node.congestionLevel === 'critical';
          const isHigh = node.congestionLevel === 'high';

          // Color scheme by congestion
          let ringColor = '#6f8c62';
          if (isCritical) ringColor = '#a66f52';
          else if (isHigh) ringColor = '#c18b3f';
          else if (node.congestionLevel === 'moderate') ringColor = '#be9c52';

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              onMouseDown={(e) => handleMouseDown(node, e)}
              onClick={(e) => {
                e.stopPropagation();
                if (mode === 'select') onSelectNode(node);
              }}
              className="cursor-pointer group"
            >
              {/* Outer Radar Pulse Ring for Critical Nodes or Waypoints */}
              {(isCritical || isSource || isTarget) && (
                <circle
                  r="36"
                  fill="none"
                  stroke={isSource ? '#537858' : isTarget ? '#b97837' : ringColor}
                  strokeWidth="1.5"
                  opacity="0.4"
                  className="animate-ping"
                />
              )}

              {/* Main Node Circular Frame */}
              <circle
                r="28"
                fill="#fffaf0"
                stroke={isSource ? '#537858' : isTarget ? '#b97837' : isConnectSelected ? '#a6785b' : ringColor}
                strokeWidth={isSource || isTarget || isConnectSelected ? 3 : 2}
                filter={isCritical ? 'url(#neon-glow-red)' : undefined}
                className="transition-transform group-hover:scale-110"
              />

              {/* Density Fill Ring Arc */}
              <circle
                r="23"
                fill="none"
                stroke={ringColor}
                strokeWidth="3"
                strokeDasharray={`${node.density * 144} 144`}
                strokeLinecap="round"
                transform="rotate(-90)"
                opacity="0.9"
              />

              {/* Center Code */}
              <text
                textAnchor="middle"
                dy="4"
                fill="#39332b"
                fontSize="11"
                fontWeight="bold"
                fontFamily="monospace"
                className="pointer-events-none"
              >
                {node.code}
              </text>

              {/* Top Source / Destination Badge */}
              {isSource && (
                <g transform="translate(0, -38)">
                  <rect x="-35" y="-12" width="70" height="18" rx="5" fill="#dce8d6" />
                  <text textAnchor="middle" dy="1" fill="#365b44" fontSize="9" fontWeight="bold" fontFamily="monospace">
                    FROM
                  </text>
                </g>
              )}

              {isTarget && (
                <g transform="translate(0, -38)">
                  <rect x="-42" y="-12" width="84" height="18" rx="5" fill="#f1dfc2" />
                  <text textAnchor="middle" dy="1" fill="#8c5a25" fontSize="9" fontWeight="bold" fontFamily="monospace">
                    DARSHAN
                  </text>
                </g>
              )}

              {/* Bottom Label Badge (Name & Count) */}
              <g transform="translate(0, 36)">
                <rect
                  x="-65"
                  y="0"
                  width="130"
                  height="22"
                  rx="6"
                  fill="#fffaf0"
                  stroke={ringColor}
                  strokeWidth="1"
                  opacity="0.95"
                />
                <text
                  textAnchor="middle"
                  dy="14"
                  fill="#51483b"
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="sans-serif"
                >
                  {node.name.length > 18 ? node.name.slice(0, 16) + '..' : node.name}
                </text>
              </g>

              {/* People Count Badge */}
              <g transform="translate(0, 62)">
                <rect
                  x="-35"
                  y="0"
                  width="70"
                  height="16"
                  rx="4"
                  fill="#f4efe5"
                  stroke="#ded3c0"
                  strokeWidth="1"
                />
                <text
                  textAnchor="middle"
                  dy="11"
                  fill={isCritical ? '#a66f52' : '#756b5b'}
                  fontSize="9"
                  fontFamily="monospace"
                >
                  👥 {node.peopleCount}/{node.capacity}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
