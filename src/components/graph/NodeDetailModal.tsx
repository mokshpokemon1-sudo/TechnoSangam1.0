import React, { useState } from 'react';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import {
  X,
  Camera,
  Film,
  Radio,
  Upload,
  Sparkles,
  Sliders,
  CheckCircle2,
  Users,
  Navigation,
  Clock,
  Trash2,
  ShieldAlert
} from 'lucide-react';
import { GraphNode, FeedType } from '../../types/graph';
import NodeFeedMonitor from './NodeFeedMonitor';
import { cn } from '../../lib/utils';
import { SAMPLE_CROWD_VIDEO_URL } from '../../lib/assetPaths';

interface NodeDetailModalProps {
  node: GraphNode;
  model: cocoSsd.ObjectDetection | null;
  cameraDevices: MediaDeviceInfo[];
  isSource: boolean;
  isTarget: boolean;
  onClose: () => void;
  onUpdateNode: (updated: GraphNode) => void;
  onDetectedPeopleCount?: (nodeId: string, count: number) => void;
  onSetSource: (nodeId: string) => void;
  onSetTarget: (nodeId: string) => void;
  onDeleteNode?: (nodeId: string) => void;
}

export default function NodeDetailModal({
  node,
  model,
  cameraDevices,
  isSource,
  isTarget,
  onClose,
  onUpdateNode,
  onDetectedPeopleCount,
  onSetSource,
  onSetTarget,
  onDeleteNode,
}: NodeDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'feed' | 'settings'>('feed');
  const [cctvUrlInput, setCctvUrlInput] = useState(node.feedConfig.cctvUrl || '');

  // Handle feed type switch
  const handleSwitchFeedType = (type: FeedType) => {
    let updatedConfig = { ...node.feedConfig, type };
    if (type === 'file' && !updatedConfig.fileUrl) {
      updatedConfig.fileUrl = SAMPLE_CROWD_VIDEO_URL;
      updatedConfig.fileName = 'sample-crowd.mp4';
    } else if (type === 'camera' && cameraDevices.length > 0 && !updatedConfig.deviceId) {
      updatedConfig.deviceId = cameraDevices[0].deviceId;
      updatedConfig.deviceName = cameraDevices[0].label || 'Camera 1';
    }
    onUpdateNode({
      ...node,
      feedConfig: updatedConfig,
    });
  };

  // Handle local video file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onUpdateNode({
        ...node,
        feedConfig: {
          ...node.feedConfig,
          type: 'file',
          fileUrl: url,
          fileName: file.name,
        },
      });
    }
  };

  // Handle manual crowd override
  const handleCrowdSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const count = parseInt(e.target.value, 10);
    const density = Math.min(1.2, count / node.capacity);
    let level: GraphNode['congestionLevel'] = 'low';
    if (density >= 0.85) level = 'critical';
    else if (density >= 0.65) level = 'high';
    else if (density >= 0.35) level = 'moderate';

    onUpdateNode({
      ...node,
      peopleCount: count,
      density,
      congestionLevel: level,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-neutral-800/80 flex items-center justify-between bg-neutral-950/60">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-9 h-9 rounded-xl flex items-center justify-center font-mono font-bold text-sm",
              node.congestionLevel === 'critical' ? "bg-red-500/20 text-red-400 border border-red-500/30" :
              node.congestionLevel === 'high' ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" :
              node.congestionLevel === 'moderate' ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30" :
              "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
            )}>
              {node.code}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-white">{node.name}</h3>
                {isSource && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold">
                    START / SOURCE
                  </span>
                )}
                {isTarget && (
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold">
                    DESTINATION
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400">{node.description || 'Facility network node'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Quick Route Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSetSource(node.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer",
                isSource
                  ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                  : "bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700"
              )}
            >
              <Navigation className="w-3.5 h-3.5" />
              {isSource ? "Current Start Node" : "Set as Start (Source)"}
            </button>

            <button
              type="button"
              onClick={() => onSetTarget(node.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer",
                isTarget
                  ? "bg-cyan-500 text-black shadow-lg shadow-cyan-500/20"
                  : "bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700"
              )}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isTarget ? "Current Destination" : "Set as Destination"}
            </button>
          </div>

          {/* Video Feed Monitor */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-neutral-400 font-mono">
              <span className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-cyan-400" />
                Live Node Surveillance Feed & AI Detection
              </span>
              <span className="text-neutral-500">Local TF.js COCO-SSD</span>
            </div>

            <NodeFeedMonitor
              node={node}
              model={model}
              enableDetection={true}
              onUpdatePeopleCount={(id, count) => {
                onDetectedPeopleCount?.(id, count);
                const density = Math.min(1.2, count / node.capacity);
                let level: GraphNode['congestionLevel'] = 'low';
                if (density >= 0.85) level = 'critical';
                else if (density >= 0.65) level = 'high';
                else if (density >= 0.35) level = 'moderate';

                onUpdateNode({
                  ...node,
                  peopleCount: count,
                  density,
                  congestionLevel: level,
                });
              }}
            />
          </div>

          {/* Video Source Configuration (3 Options: Media File, System Camera, CCTV Access) */}
          <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800/80 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold font-mono text-neutral-300 uppercase tracking-wider">
                Video Feed Source Selection
              </h4>
              <span className="text-[11px] font-mono text-neutral-500">
                Configure feed assigned to {node.code}
              </span>
            </div>

            {/* 3 Option Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Option 1: Media File */}
              <button
                type="button"
                onClick={() => handleSwitchFeedType('file')}
                className={cn(
                  "p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer",
                  node.feedConfig.type === 'file'
                    ? "bg-blue-600/15 border-blue-500/60 ring-1 ring-blue-500/30 text-white"
                    : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700"
                )}
              >
                <div className="flex items-center justify-between">
                  <Film className="w-4 h-4 text-blue-400" />
                  {node.feedConfig.type === 'file' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                </div>
                <span className="text-xs font-semibold">1. Media File</span>
                <span className="text-[10px] text-neutral-500">Upload video / sample</span>
              </button>

              {/* Option 2: System Camera */}
              <button
                type="button"
                onClick={() => handleSwitchFeedType('camera')}
                className={cn(
                  "p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer",
                  node.feedConfig.type === 'camera'
                    ? "bg-emerald-600/15 border-emerald-500/60 ring-1 ring-emerald-500/30 text-white"
                    : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700"
                )}
              >
                <div className="flex items-center justify-between">
                  <Camera className="w-4 h-4 text-emerald-400" />
                  {node.feedConfig.type === 'camera' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <span className="text-xs font-semibold">2. System Camera</span>
                <span className="text-[10px] text-neutral-500">Hardware webcam</span>
              </button>

              {/* Option 3: CCTV Access */}
              <button
                type="button"
                onClick={() => handleSwitchFeedType('cctv')}
                className={cn(
                  "p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer",
                  node.feedConfig.type === 'cctv'
                    ? "bg-purple-600/15 border-purple-500/60 ring-1 ring-purple-500/30 text-white"
                    : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700"
                )}
              >
                <div className="flex items-center justify-between">
                  <Radio className="w-4 h-4 text-purple-400" />
                  {node.feedConfig.type === 'cctv' && <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />}
                </div>
                <span className="text-xs font-semibold">3. CCTV Access</span>
                <span className="text-[10px] text-neutral-500">IP stream / phone</span>
              </button>
            </div>

            {/* Sub-controls depending on chosen feed type */}
            {node.feedConfig.type === 'file' && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <label className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium cursor-pointer transition-colors shadow-sm">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Custom Video (MP4/WebM)
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateNode({
                      ...node,
                      feedConfig: {
                        ...node.feedConfig,
                        type: 'file',
                        fileUrl: SAMPLE_CROWD_VIDEO_URL,
                        fileName: 'sample-crowd.mp4',
                      },
                    });
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-neutral-900 hover:bg-neutral-800 text-blue-300 border border-neutral-700 rounded-lg text-xs font-medium transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Load Sample Crowd Video
                </button>

                {node.feedConfig.fileName && (
                  <span className="text-xs font-mono text-neutral-400 truncate max-w-xs">
                    File: {node.feedConfig.fileName}
                  </span>
                )}
              </div>
            )}

            {node.feedConfig.type === 'camera' && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <span className="text-xs text-neutral-400 font-mono">Select Camera Device:</span>
                <select
                  value={node.feedConfig.deviceId || ''}
                  onChange={(e) => {
                    const dev = cameraDevices.find((d) => d.deviceId === e.target.value);
                    onUpdateNode({
                      ...node,
                      feedConfig: {
                        ...node.feedConfig,
                        type: 'camera',
                        deviceId: e.target.value,
                        deviceName: dev?.label || 'Camera',
                      },
                    });
                  }}
                  className="px-3 py-1.5 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-neutral-200 font-mono focus:outline-none focus:border-emerald-500"
                >
                  {cameraDevices.length === 0 && <option value="">Default Web Camera</option>}
                  {cameraDevices.map((dev, idx) => (
                    <option key={dev.deviceId || idx} value={dev.deviceId}>
                      {dev.label || `Camera ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {node.feedConfig.type === 'cctv' && (
              <div className="space-y-3 pt-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cctvUrlInput}
                    onChange={(e) => setCctvUrlInput(e.target.value)}
                    placeholder="Enter IP Camera / RTSP stream URL (e.g. http://192.168.1.50:8080/video)"
                    className="flex-1 px-3 py-1.5 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-neutral-200 font-mono focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateNode({
                        ...node,
                        feedConfig: {
                          ...node.feedConfig,
                          type: 'cctv',
                          cctvUrl: cctvUrlInput,
                          cctvName: `CCTV Feed (${cctvUrlInput.slice(0, 18)}...)`,
                        },
                      });
                    }}
                    className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-medium cursor-pointer transition-colors shadow-sm"
                  >
                    Set URL
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 text-[10px] text-neutral-400">
                  <span>Quick Presets:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setCctvUrlInput('http://192.168.1.101:8080/cctv/gate_a');
                      onUpdateNode({
                        ...node,
                        feedConfig: {
                          ...node.feedConfig,
                          type: 'cctv',
                          cctvUrl: 'http://192.168.1.101:8080/cctv/gate_a',
                          cctvName: 'CCTV-HQ-01 (Gate Concourse)',
                          fileUrl: SAMPLE_CROWD_VIDEO_URL,
                        },
                      });
                    }}
                    className="px-2 py-0.5 bg-neutral-900 hover:bg-neutral-800 rounded border border-neutral-700 text-purple-300"
                  >
                    Gate Stream
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCctvUrlInput('http://192.168.1.105:8080/cctv/chokepoint');
                      onUpdateNode({
                        ...node,
                        feedConfig: {
                          ...node.feedConfig,
                          type: 'cctv',
                          cctvUrl: 'http://192.168.1.105:8080/cctv/chokepoint',
                          cctvName: 'CCTV-HQ-05 (Chokepoint Hall)',
                          fileUrl: SAMPLE_CROWD_VIDEO_URL,
                        },
                      });
                    }}
                    className="px-2 py-0.5 bg-neutral-900 hover:bg-neutral-800 rounded border border-neutral-700 text-purple-300"
                  >
                    Chokepoint Stream
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Crowd Simulator & Node Parameters */}
          <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800/80 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                Crowd Density & Chokepoint Stress Testing
              </span>
              <span className={cn(
                "px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase",
                node.congestionLevel === 'critical' ? "bg-red-500/20 text-red-400 border border-red-500/30" :
                node.congestionLevel === 'high' ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" :
                node.congestionLevel === 'moderate' ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30" :
                "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
              )}>
                {node.congestionLevel} ({Math.round(node.density * 100)}%)
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Simulated People Count at Node:</span>
                <span className="font-mono font-bold text-white text-sm">
                  {node.peopleCount} / {node.capacity} people
                </span>
              </div>

              <input
                type="range"
                min="0"
                max={Math.round(node.capacity * 1.25)}
                value={node.peopleCount}
                onChange={handleCrowdSliderChange}
                className="w-full accent-cyan-400 cursor-pointer h-2 bg-neutral-800 rounded-lg"
              />

              <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                <span>0 (Empty)</span>
                <span>{Math.round(node.capacity * 0.35)} (Low)</span>
                <span>{Math.round(node.capacity * 0.65)} (Moderate)</span>
                <span>{node.capacity} (Max Capacity)</span>
                <span className="text-red-400">Bottleneck &gt; {node.capacity}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-[11px] text-neutral-400 font-mono block mb-1">Max Capacity (pedestrians)</label>
                <input
                  type="number"
                  min="5"
                  max="500"
                  value={node.capacity}
                  onChange={(e) => {
                    const cap = Math.max(5, parseInt(e.target.value, 10) || 5);
                    const density = Math.min(1.2, node.peopleCount / cap);
                    onUpdateNode({ ...node, capacity: cap, density });
                  }}
                  className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-700 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-neutral-400 font-mono block mb-1">Base Transit Time (seconds)</label>
                <input
                  type="number"
                  min="5"
                  max="600"
                  value={node.baseTransitTimeSec}
                  onChange={(e) => {
                    const time = Math.max(5, parseInt(e.target.value, 10) || 5);
                    onUpdateNode({ ...node, baseTransitTimeSec: time });
                  }}
                  className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-700 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-neutral-800/80 flex items-center justify-between bg-neutral-950/60">
          {onDeleteNode && (
            <button
              type="button"
              onClick={() => {
                onDeleteNode(node.id);
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Node
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-5 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
