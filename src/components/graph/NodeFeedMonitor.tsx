import React, { useEffect, useRef, useState } from 'react';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { Camera, Film, Radio, AlertCircle } from 'lucide-react';
import { GraphNode } from '../../types/graph';
import { cn } from '../../lib/utils';
import { SAMPLE_CROWD_VIDEO_URL } from '../../lib/assetPaths';
import { StableTracker } from '../../lib/tracker';
import { useLanguage } from '../../lib/language';

const DETECTION_MIN_SCORE = 0.25;
const MAX_DETECTIONS = 50;

interface NodeFeedMonitorProps {
  node: GraphNode;
  model: cocoSsd.ObjectDetection | null;
  onUpdatePeopleCount?: (nodeId: string, count: number) => void;
  compact?: boolean;
  enableDetection?: boolean;
}

export default function NodeFeedMonitor({
  node,
  model,
  onUpdatePeopleCount,
  compact = false,
  enableDetection = true,
}: NodeFeedMonitorProps) {
  const { t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastReportAt = useRef(0);
  const trackerRef = useRef(new StableTracker(18, 0.15, 120));

  const [isLoadingFeed, setIsLoadingFeed] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [detectionError, setDetectionError] = useState<string | null>(null);
  const [detectedCount, setDetectedCount] = useState<number>(node.peopleCount);
  const [hasDetection, setHasDetection] = useState(false);
  const [uniqueTrackedCount, setUniqueTrackedCount] = useState(0);
  const [timecode, setTimecode] = useState<string>('00:00:00');
  const [mediaReady, setMediaReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [cameraRequest, setCameraRequest] = useState('');
  const [cameraRetry, setCameraRetry] = useState(0);
  const cameraKey = `${node.id}:${node.feedConfig.deviceId || 'default'}`;
  const sourceUrl = node.feedConfig.type === 'cctv' ? node.feedConfig.cctvUrl :
    node.feedConfig.type === 'file' ? node.feedConfig.fileUrl : undefined;
  const sourceLabel = node.feedConfig.type === 'camera' ? 'Device camera' :
    node.feedConfig.type === 'cctv' ? (sourceUrl ? 'Configured stream' : 'No footage selected') :
    sourceUrl === SAMPLE_CROWD_VIDEO_URL ? 'Sample footage' : sourceUrl ? 'Uploaded footage' : 'No footage selected';

  // Synthetic OSD clock
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTimecode(now.toTimeString().split(' ')[0]);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Setup video stream based on feedConfig
  useEffect(() => {
    let isCancelled = false;
    setFeedError(null);
    setMediaReady(false);
    setPlaying(false);
    setHasDetection(false);
    lastReportAt.current = 0;
    setIsLoadingFeed(false);

    const setupFeed = async () => {
      trackerRef.current.reset();
      setUniqueTrackedCount(0);
      // Clean up previous camera stream if active
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }

      if (node.feedConfig.type === 'camera') {
        if (cameraRequest !== cameraKey) return;
        setIsLoadingFeed(true);
        try {
          const constraints: MediaStreamConstraints = {
            video: node.feedConfig.deviceId ? { deviceId: { exact: node.feedConfig.deviceId } } : true,
            audio: false,
          };
          const stream = await navigator.mediaDevices.getUserMedia(constraints);
          if (isCancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
          }
          if (!isCancelled) setMediaReady(true);
          setIsLoadingFeed(false);
        } catch (err: any) {
          if (!isCancelled) {
            console.warn(`Camera feed error for node ${node.id}:`, err);
            setFeedError(err?.message || 'Camera access denied or unavailable');
            setIsLoadingFeed(false);
          }
        }
      } else {
        // File or CCTV
        if (videoRef.current) {
          videoRef.current.srcObject = null;
          videoRef.current.removeAttribute('src');
          if (sourceUrl) {
            setIsLoadingFeed(true);
            videoRef.current.src = sourceUrl;
            videoRef.current.load();
            videoRef.current.play().catch(() => {
              // Native controls allow playback when autoplay is blocked.
            });
          }
        }
      }
    };

    setupFeed();

    return () => {
      isCancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [node.feedConfig.type, sourceUrl, node.feedConfig.deviceId, cameraRequest, cameraKey, cameraRetry]);

  // Object Detection Loop on Active Video
  useEffect(() => {
    if (!enableDetection || !model) return;
    let isRunning = true;
    let frameSkip = 0;

    const detect = async () => {
      if (!isRunning) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (enableDetection && model && video && video.readyState >= 2 && canvas) {
        frameSkip++;
        // Run detection every 5th frame for optimal performance across multiple nodes
        if (frameSkip % 5 === 0) {
          try {
            if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
              canvas.width = video.videoWidth || 320;
              canvas.height = video.videoHeight || 180;
            }

            const predictions = await model.detect(video, MAX_DETECTIONS, DETECTION_MIN_SCORE);
            if (!isRunning) return;
            setDetectionError(null);

            const people = predictions
              .filter((prediction) => prediction.class === 'person' && prediction.score >= DETECTION_MIN_SCORE)
              .map((prediction) => ({ x: prediction.bbox[0], y: prediction.bbox[1], width: prediction.bbox[2], height: prediction.bbox[3] }));
            const tracks = trackerRef.current.update(people);
            const count = tracks.length;
            setDetectedCount(count);
            setHasDetection(true);
            setUniqueTrackedCount(trackerRef.current.getTotalUnique());

            // Report count back to parent node state if detected
            if (onUpdatePeopleCount && Date.now() - lastReportAt.current >= 1500) {
              lastReportAt.current = Date.now();
              onUpdatePeopleCount(node.id, count);
            }

            // Draw bounding boxes on canvas
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              ctx.lineWidth = Math.max(2, Math.round(canvas.width / 200));

              tracks.forEach((track) => {
                const { x, y, width: w, height: h } = track.rect;
                // High-tech neon bounding box
                ctx.strokeStyle = '#00F0FF';
                ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
                ctx.fillRect(x, y, w, h);
                ctx.strokeRect(x, y, w, h);

                // Label tag
                ctx.fillStyle = '#00F0FF';
                ctx.fillRect(x, Math.max(0, y - 18), 75, 18);
                ctx.fillStyle = '#000000';
                ctx.font = 'bold 11px monospace';
                ctx.fillText(`P-${track.id}`, x + 4, Math.max(12, y - 5));
              });
            }
          } catch (e) {
            setDetectionError(e instanceof Error ? e.message : 'Unknown inference error');
          }
        }
      }

      if (isRunning) {
        animFrameRef.current = requestAnimationFrame(detect);
      }
    };

    animFrameRef.current = requestAnimationFrame(detect);

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [model, enableDetection, node.id, onUpdatePeopleCount]);

  return (
    <div className={cn(
      "relative bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden shadow-inner group",
      compact ? "aspect-video" : "w-full aspect-video"
    )}>
      {/* Video Element */}
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        playsInline
        muted
        loop
        crossOrigin="anonymous"
        controls={node.feedConfig.type !== 'camera' && Boolean(sourceUrl)}
        onLoadedData={() => { setMediaReady(true); setIsLoadingFeed(false); setFeedError(null); }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onWaiting={() => { if (!mediaReady) setIsLoadingFeed(true); }}
        onPlaying={() => { setIsLoadingFeed(false); setMediaReady(true); }}
        onError={() => {
          if (sourceUrl) {
            setMediaReady(false);
            setIsLoadingFeed(false);
            setFeedError('This media could not be played. Check the file or browser stream format.');
          }
        }}
      />

      {/* Canvas for AI Bounding Boxes */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {detectionError && (
        <div className="absolute inset-x-2 bottom-2 rounded bg-red-950/90 border border-red-500/40 px-2 py-1 text-[10px] text-red-200 font-mono">
          Detection failed: {detectionError}
        </div>
      )}

      {/* Synthetic CCTV Fallback / Simulation Graphic if no real video or camera error */}
      {(feedError || isLoadingFeed || (!sourceUrl && node.feedConfig.type !== 'camera')) && (
        <div className="absolute inset-0 bg-neutral-950/90 flex flex-col items-center justify-center p-3 text-center">
          <AlertCircle className="w-6 h-6 text-amber-400 mb-1" />
          <span className="text-sm font-medium text-amber-200">{t(feedError ? 'Media unavailable' : isLoadingFeed ? 'Loading footage' : 'No footage selected')}</span>
          <span className="text-xs text-neutral-400 mt-1 max-w-sm">{feedError || (!isLoadingFeed ? t('Choose a video or configure a camera source.') : '')}</span>
        </div>
      )}
      {node.feedConfig.type === 'camera' && !isLoadingFeed && (
        <div className={cn('absolute inset-0 flex items-center justify-center', cameraRequest !== cameraKey || feedError ? 'bg-neutral-950/90' : 'pointer-events-none items-end justify-end p-2')}>
          <button type="button" onClick={() => {
            if (feedError) setCameraRetry((value) => value + 1);
            else setCameraRequest(cameraRequest === cameraKey ? '' : cameraKey);
          }}
            className="pointer-events-auto rounded-lg border border-neutral-600 bg-neutral-900 px-3 py-2 text-sm text-white">
            {t(feedError ? 'Retry camera' : cameraRequest === cameraKey ? 'Stop camera' : 'Start camera')}
          </button>
        </div>
      )}

      {/* CCTV OSD Overlay (Timecode, Camera Tag, Congestion Status) */}
      <div className="absolute inset-x-0 top-0 p-2 flex items-center justify-between pointer-events-none bg-gradient-to-b from-black/80 via-black/30 to-transparent">
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-white">
          <span className={cn("w-2 h-2 rounded-full", mediaReady ? "bg-emerald-400" : "bg-neutral-500")} />
          <span className="font-bold tracking-wider">{node.code}</span>
          <span className="text-neutral-400 hidden sm:inline">| {node.name}</span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10px]">
          <span className="text-neutral-300">{timecode}</span>
          <span className={cn(
            "px-1.5 py-0.5 rounded text-[9px] font-bold uppercase",
            node.congestionLevel === 'critical' ? "bg-red-500/80 text-white animate-pulse" :
            node.congestionLevel === 'high' ? "bg-amber-500/80 text-black" :
            node.congestionLevel === 'moderate' ? "bg-yellow-500/80 text-black" :
            "bg-emerald-500/80 text-black"
          )}>
            {node.congestionLevel}
          </span>
        </div>
      </div>

      {/* Bottom OSD Stats */}
      <div className="absolute inset-x-0 bottom-0 p-2 flex items-center justify-between pointer-events-none bg-gradient-to-t from-black/85 via-black/40 to-transparent font-mono text-[10px]">
        <div className="flex items-center gap-2">
          <span className="text-cyan-300 font-bold">
            {hasDetection ? `${t('Last frame count')}: ${detectedCount}` :
              `${t(node.readingSource === 'manual' ? 'Manual count' : node.readingSource ? 'Last recorded count' : 'Illustrative count')}: ${node.peopleCount} / ${node.capacity}`}
          </span>
          {!hasDetection && node.readingAt && <span className="text-neutral-400">
            {new Date(node.readingAt).toLocaleTimeString('en-IN')}
          </span>}
          <span className="text-neutral-400">
            ({Math.round(node.density * 100)}%)
          </span>
        </div>

        <div className="flex items-center gap-1 text-[9px] text-neutral-400">
          <span title="Anonymous IDs persist only within this camera session; no identity recognition or cross-camera deduplication">Tracks {uniqueTrackedCount}</span>
          {node.feedConfig.type === 'camera' && <Camera className="w-3 h-3 text-emerald-400" />}
          {node.feedConfig.type === 'file' && <Film className="w-3 h-3 text-blue-400" />}
          {node.feedConfig.type === 'cctv' && <Radio className="w-3 h-3 text-purple-400" />}
          <span className="text-neutral-300">{t(sourceLabel)} · {t(playing ? 'Playing' : mediaReady ? 'Preview ready' : 'No active preview')}</span>
        </div>
      </div>
    </div>
  );
}
