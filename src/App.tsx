import React, { useEffect, useRef, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import {
  Upload,
  Play,
  Pause,
  RotateCcw,
  Users,
  Activity,
  Video,
  ArrowLeft,
  Film,
  Camera,
  Radio,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  Info,
  Layers,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  ShieldCheck,
  Compass,
  LogOut
} from 'lucide-react';
import { StableTracker } from './lib/tracker';
import { cn } from './lib/utils';
import TechIntroOverlay from './components/TechIntroOverlay';
import { soundFx } from './lib/soundFx';
import { SAMPLE_CROWD_VIDEO_URL } from './lib/assetPaths';
import CrowdGraphPlatform from './components/graph/CrowdGraphPlatform';
import CrowdSenseChatbot from './components/assistant/CrowdSenseChatbot';
import OperationsCommandCenter from './components/operations/OperationsCommandCenter';
import TechnoSangamMark from './components/brand/TechnoSangamMark';
import { UserProfile } from './types/auth';
import { useLanguage, LanguagePicker } from './lib/language';
import { useWorkspaceNavigation } from './lib/workspaceNavigation';

const DETECTION_MIN_SCORE = 0.25;
const MAX_DETECTIONS = 50;
let modelLoadingPromise: Promise<cocoSsd.ObjectDetection> | null = null;

const loadDetectionModel = () => {
  if (!modelLoadingPromise) {
    modelLoadingPromise = (async () => {
      await tf.ready();
      return cocoSsd.load({ base: 'lite_mobilenet_v2' });
    })().catch((error) => {
      modelLoadingPromise = null;
      throw error;
    });
  }

  return modelLoadingPromise;
};

export type DetectionMode = 'upload' | 'camera' | 'external';
export type AppView = 'graph' | 'single' | 'area' | 'operations';

export interface AppProps {
  initialSource?: 'camera' | 'file' | 'network' | null;
  initialView?: AppView;
  adminUser?: UserProfile;
  onLogout?: () => void;
  onSwitchToCustomer?: () => void;
  onBack?: () => void;
}

export default function App({
  initialSource,
  initialView = 'operations',
  adminUser,
  onLogout,
  onSwitchToCustomer,
  onBack,
}: AppProps = {}) {
  // Main view switcher: CrowdGraph Platform vs Single Stream Analyzer
  const { route, navigate } = useWorkspaceNavigation();
  const { t } = useLanguage();
  const currentView: AppView = route.screen === 'area-monitor' ? 'area' : route.screen === 'graph' || route.screen === 'single' ? route.screen : 'operations';
  const setCurrentView = (view: AppView) => navigate({ workspace: 'operations', screen: view === 'operations' ? 'overview' : view === 'area' ? 'area-monitor' : view });

  // Detection Mode tab state
  const [activeMode, setActiveMode] = useState<DetectionMode>(() => {
    if (initialSource === 'camera') return 'camera';
    if (initialSource === 'network') return 'external';
    return 'upload';
  });

  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(initialView !== 'operations');
  const [modelError, setModelError] = useState<string | null>(null);
  const [detectionRequests, setDetectionRequests] = useState(0);
  const detectionRequested = detectionRequests > 0;
  
  // Media states
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [stats, setStats] = useState({ current: 0, total: 0 });
  const [hasReading, setHasReading] = useState(false);
  const [crowdStatus, setCrowdStatus] = useState<'Crowded' | 'Not Crowded'>('Not Crowded');
  const [crowdDensity, setCrowdDensity] = useState<number>(0);
  const [sourceType, setSourceType] = useState<'file' | 'image' | 'camera' | 'network' | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  
  // Camera device state
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [isCameraActive, setIsCameraActive] = useState(false);

  // Network / Phone CCTV stream state
  const [networkUrl, setNetworkUrl] = useState<string>('');
  const [isConnectingStream, setIsConnectingStream] = useState(false);
  const [showPhoneGuide, setShowPhoneGuide] = useState(false);

  // Error feedback
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);
  const trackerRef = useRef<StableTracker>(new StableTracker(30, 0.15, 150));
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setHasReading(false);
  }, [sourceType, videoUrl, imageUrl, selectedCameraId]);

  // Load the detection model only when a monitoring workspace needs it.
  useEffect(() => {
    if (currentView === 'operations' || !detectionRequested) {
      setIsModelLoading(false);
      return;
    }
    setIsModelLoading(true);
    setModelError(null);
    let isMounted = true;
    const loadModel = async () => {
      try {
        const loadedModel = await loadDetectionModel();
        if (isMounted) {
          setModel(loadedModel);
          setModelError(null);
          setIsModelLoading(false);
        }
      } catch (error) {
        console.error("Failed to load detection model:", error);
        if (isMounted) {
          setModelError(error instanceof Error ? error.message : 'Unknown model loading error');
          setIsModelLoading(false);
        }
      }
    };
    loadModel();
    return () => { isMounted = false; };
  }, [currentView, detectionRequests]);

  // Enumerate camera devices
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        if (navigator.mediaDevices?.enumerateDevices) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const videoInputs = devices.filter((d) => d.kind === 'videoinput');
          setCameraDevices(videoInputs);
          if (videoInputs.length > 0 && !selectedCameraId) {
            setSelectedCameraId(videoInputs[0].deviceId);
          }
        }
      } catch (err) {
        console.warn("Could not list video devices:", err);
      }
    };
    fetchDevices();
  }, []);

  // Handle auto-start if navigated with 'camera' or 'file'
  useEffect(() => {
    if (model && initialSource === 'camera') {
      startCamera();
    }
  }, [model, initialSource]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      stopCamera();
      if (videoUrl && !videoUrl.startsWith('/')) {
        URL.revokeObjectURL(videoUrl);
      }
      if (imageUrl && !imageUrl.startsWith('/')) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, []);

  // Ensure camera MediaStream is attached to the video element when the
  // component mounts or when camera activation changes. This handles the
  // race where `startCamera` obtains a stream before the <video> element
  // is mounted into the DOM by React.
  useEffect(() => {
    const attachStream = async () => {
      if (sourceType === 'camera' && streamRef.current && videoRef.current) {
        try {
          // Attach stream if not already attached
          if (videoRef.current.srcObject !== streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
          }
          // Try to play and start detection loop
          await videoRef.current.play();
          setIsPlaying(true);
          if (requestRef.current) cancelAnimationFrame(requestRef.current);
          requestRef.current = requestAnimationFrame(detectFrame);
        } catch (err: any) {
          console.warn('Failed to autoplay camera after mount:', err);
          setPlaybackError(err?.message || 'Failed to start camera preview.');
        }
      }
    };
    attachStream();
    // We only need to run when sourceType or camera active flag changes
  }, [sourceType, isCameraActive]);

  // Clear canvas helper
  const clearCanvas = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  // Switch between the 3 main detection modes
  const handleModeChange = (mode: DetectionMode) => {
    if (mode === activeMode) return;
    setPlaybackError(null);

    // Stop current feed
    if (activeMode === 'camera' || sourceType === 'camera') {
      stopCamera();
    } else if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }

    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = null;
    }

    clearCanvas();
    trackerRef.current.reset();
    setStats({ current: 0, total: 0 });
    setActiveMode(mode);

    // If switching to camera, can automatically start it
    if (mode === 'camera') {
      startCamera(selectedCameraId);
    }
  };

  // Handle video file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPlaybackError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    stopCamera();

    // Revoke previous blob
    if (videoUrl && !videoUrl.startsWith('/')) {
      URL.revokeObjectURL(videoUrl);
    }
    if (imageUrl && !imageUrl.startsWith('/')) {
      URL.revokeObjectURL(imageUrl);
    }

    const url = URL.createObjectURL(file);
    setVideoFile(file);
    setImageUrl(null);
    setVideoUrl(url);
    setSourceType('file');
    setIsPlaying(false);
    trackerRef.current.reset();
    setStats({ current: 0, total: 0 });
    clearCanvas();

    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.load();
    }
  };

  // Handle image upload
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPlaybackError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    stopCamera();

    if (imageUrl && !imageUrl.startsWith('/')) URL.revokeObjectURL(imageUrl);
    if (videoUrl && !videoUrl.startsWith('/')) URL.revokeObjectURL(videoUrl);

    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setVideoUrl(null);
    setVideoFile(null);
    setSourceType('image');
    setIsPlaying(false);
    trackerRef.current.reset();
    setStats({ current: 0, total: 0 });
    clearCanvas();
  };

  // Load bundled demo crowd video
  const loadSampleVideo = () => {
    setPlaybackError(null);
    stopCamera();

    if (videoUrl && !videoUrl.startsWith('/')) {
      URL.revokeObjectURL(videoUrl);
    }
    if (imageUrl && !imageUrl.startsWith('/')) {
      URL.revokeObjectURL(imageUrl);
    }

    setVideoFile(null);
    setImageUrl(null);
    setVideoUrl(SAMPLE_CROWD_VIDEO_URL);
    setSourceType('file');
    setIsPlaying(false);
    trackerRef.current.reset();
    setStats({ current: 0, total: 0 });
    clearCanvas();

    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.load();
    }
  };

  // Start system / laptop camera
  const startCamera = async (deviceId?: string) => {
    setPlaybackError(null);
    try {
      stopCamera();

      const constraints: MediaStreamConstraints = {
        video: deviceId
          ? { deviceId: { exact: deviceId } }
          : { facingMode: 'environment' },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.removeAttribute('src');
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setVideoUrl(null);
      setImageUrl(null);
      setVideoFile(null);
      setSourceType('camera');
      setIsCameraActive(true);
      setIsPlaying(true);
      trackerRef.current.reset();
      clearCanvas();

      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      requestRef.current = requestAnimationFrame(detectFrame);
    } catch (err: any) {
      console.error('Camera error:', err);
      setIsCameraActive(false);
      setPlaybackError(err.message || "Failed to access system camera. Check browser camera permissions.");
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject = null;
      videoRef.current.pause();
    }
    setIsCameraActive(false);
    setIsPlaying(false);
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = null;
    }
  };

  // Connect to Network / CCTV / Phone IP camera stream
  const handleNetworkConnect = async () => {
    if (!networkUrl.trim()) return;
    setPlaybackError(null);
    setIsConnectingStream(true);

    try {
      stopCamera();
      if (videoUrl && !videoUrl.startsWith('/')) URL.revokeObjectURL(videoUrl);
      if (imageUrl && !imageUrl.startsWith('/')) URL.revokeObjectURL(imageUrl);

      trackerRef.current.reset();
      setVideoFile(null);
      clearCanvas();

      // Check if it's an image/MJPEG snapshot URL or video stream
      const isLikelyImage = networkUrl.endsWith('.jpg') || networkUrl.endsWith('.jpeg') || networkUrl.includes('/shot.jpg');

      if (isLikelyImage) {
        setImageUrl(networkUrl);
        setVideoUrl(null);
        setSourceType('image');
        setIsPlaying(false);
        setIsConnectingStream(false);
      } else {
        setVideoUrl(networkUrl);
        setImageUrl(null);
        setSourceType('network');
        setIsPlaying(true);

        setTimeout(async () => {
          try {
            if (videoRef.current) {
              videoRef.current.srcObject = null;
              await videoRef.current.play();
              setIsConnectingStream(false);
              if (requestRef.current) cancelAnimationFrame(requestRef.current);
              requestRef.current = requestAnimationFrame(detectFrame);
            }
          } catch (err: any) {
            console.warn("Video stream playback fallback to MJPEG/image:", err);
            setImageUrl(networkUrl);
            setVideoUrl(null);
            setSourceType('image');
            setIsPlaying(false);
            setIsConnectingStream(false);
          }
        }, 400);
      }
    } catch (err: any) {
      setIsConnectingStream(false);
      setPlaybackError("Failed to connect to stream URL. Ensure CORS and supported codecs (HTTP/HLS/MJPEG).");
    }
  };

  // Toggle play/pause for video
  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    setPlaybackError(null);

    if (!video.paused) {
      video.pause();
      setIsPlaying(false);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = null;
      }
    } else {
      if (video.ended) {
        video.currentTime = 0;
      }
      try {
        await video.play();
        setIsPlaying(true);
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        requestRef.current = requestAnimationFrame(detectFrame);
      } catch (err: any) {
        console.error("Playback error:", err);
        setPlaybackError("Unable to play video: " + (err.message || "Unknown playback error"));
      }
    }
  };

  // Restart video from beginning
  const restartVideo = () => {
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      trackerRef.current.reset();
      setStats({ current: 0, total: 0 });
      clearCanvas();
      if (video.paused) {
        togglePlay();
      }
    }
  };

  // Main Detection Loop
  const detectFrame = async () => {
    // 1. Static Image detection
    if (sourceType === 'image') {
      const img = imageRef.current;
      const canvas = canvasRef.current;
      if (!img || !canvas || !model) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
        canvas.width = img.naturalWidth || 800;
        canvas.height = img.naturalHeight || 600;
      }

      try {
        const predictions = await model.detect(img, MAX_DETECTIONS, DETECTION_MIN_SCORE);
        const frameArea = canvas.width * canvas.height;
        const people = predictions
          .filter((p) => p.class === 'person' && p.score >= DETECTION_MIN_SCORE)
          .map((p) => ({
            x: p.bbox[0],
            y: p.bbox[1],
            width: p.bbox[2],
            height: p.bbox[3],
            score: p.score,
          }));

        const trackedObjects = trackerRef.current.update(people);
        const currentCount = trackedObjects.length;
        const totalCount = trackerRef.current.getTotalUnique();
        const totalPersonArea = trackedObjects.reduce((acc, obj) => acc + obj.rect.width * obj.rect.height, 0);
        const areaDensity = frameArea > 0 ? totalPersonArea / frameArea : 0;

        setCrowdDensity(areaDensity);
        setCrowdStatus(areaDensity >= 0.28 ? 'Crowded' : 'Not Crowded');
        setStats({ current: currentCount, total: totalCount });
        setHasReading(true);

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        trackedObjects.forEach((obj) => {
          const { x, y, width, height } = obj.rect;
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.strokeRect(x, y, width, height);

          ctx.fillStyle = '#0284c7';
          ctx.fillRect(x, Math.max(0, y - 24), 84, 24);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px Inter, sans-serif';
          ctx.fillText(`Person ${obj.id}`, x + 4, Math.max(16, y - 7));
        });
      } catch (err) {
        console.warn("Static image detection error:", err);
        setPlaybackError(`Image detection failed: ${err instanceof Error ? err.message : 'unknown error'}`);
      }
      return;
    }

    // 2. Video & Camera Stream detection
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !model || video.paused || video.ended) {
      return;
    }

    // If video is still buffering or dimensions aren't ready, retry next frame
    if (video.readyState < 2 || video.videoWidth === 0) {
      requestRef.current = requestAnimationFrame(detectFrame);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Match canvas dimensions to video
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    try {
      const predictions = await model.detect(video, MAX_DETECTIONS, DETECTION_MIN_SCORE);
      const frameArea = canvas.width * canvas.height;

      const people = predictions
        .filter((p) => p.class === 'person' && p.score >= DETECTION_MIN_SCORE)
        .map((p) => ({
          x: p.bbox[0],
          y: p.bbox[1],
          width: p.bbox[2],
          height: p.bbox[3],
          score: p.score,
        }));

      const trackedObjects = trackerRef.current.update(people);
      const currentCount = trackedObjects.length;
      const totalCount = trackerRef.current.getTotalUnique();
      const totalPersonArea = trackedObjects.reduce((acc, obj) => acc + obj.rect.width * obj.rect.height, 0);
      const areaDensity = frameArea > 0 ? totalPersonArea / frameArea : 0;

      setCrowdDensity(areaDensity);
      setCrowdStatus(areaDensity >= 0.28 ? 'Crowded' : 'Not Crowded');
        setStats({ current: currentCount, total: totalCount });
        setHasReading(true);

      // Draw detection overlays
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      trackedObjects.forEach((obj) => {
        const { x, y, width, height } = obj.rect;
        const color = '#38bdf8';
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, width, height);

        // Header tag with ID
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(x, Math.max(0, y - 24), 84, 24);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText(`Person ${obj.id}`, x + 4, Math.max(16, y - 7));
      });
    } catch (err) {
      console.warn("Detection frame error:", err);
      setPlaybackError(`Video detection failed: ${err instanceof Error ? err.message : 'unknown error'}`);
      video.pause();
    }

    // Schedule next frame while playing
    if (!video.paused && !video.ended) {
      requestRef.current = requestAnimationFrame(detectFrame);
    }
  };

  // If an image finishes loading before the model, run its first inference
  // once the model becomes available.
  useEffect(() => {
    const image = imageRef.current;
    if (sourceType === 'image' && model && image?.complete && image.naturalWidth > 0) {
      void detectFrame();
    }
  }, [imageUrl, model, sourceType]);

  const hasMedia = Boolean(videoUrl || imageUrl || isCameraActive);

  useEffect(() => {
    if (model && videoRef.current && !videoRef.current.paused) {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      requestRef.current = requestAnimationFrame(detectFrame);
    }
  }, [model]);

  return (
    <div className="temple-app min-h-screen bg-neutral-950 text-neutral-50 font-sans selection:bg-blue-500/30">
      {/* Top Application Header */}
      <header className="border-b border-neutral-800 bg-neutral-900/60 backdrop-blur-md sticky top-0 z-30">
        <div className="operations-app-header max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onBack && currentView !== 'operations' && (
              <button
                type="button"
                onClick={onBack}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-medium transition-colors cursor-pointer mr-1"
                title="Back to Welcome Page"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t('Back to Dashboard')}</span>
              </button>
            )}
            <TechnoSangamMark className="ops-header-logo" />
            <div>
              <h1 className="text-base font-semibold tracking-tight text-white flex items-center gap-2">
                <span className="text-teal-300 font-mono text-xs uppercase px-1.5 py-0.5 rounded bg-teal-500/10 border border-teal-500/20">{t('Temple Operations')}</span>
              </h1>
            </div>
          </div>

          {/* View Switcher: CrowdGraph Multi-Node Platform vs Single Camera Studio */}
          <div className="operations-view-switcher flex items-center gap-1 bg-neutral-900 border border-neutral-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setCurrentView('graph')}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer",
                currentView === 'graph'
                  ? "bg-cyan-500 text-black font-bold shadow-md shadow-cyan-500/20"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{t("Campus flow")}</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('area')}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer",
                currentView === 'area'
                  ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              <Video className="w-3.5 h-3.5" />
              <span>{t("Area monitor")}</span>
            </button>
            <button type="button" onClick={() => setCurrentView('single')}
              className={cn("flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium", currentView === 'single' ? "bg-blue-600 text-white" : "text-neutral-400 hover:text-white")}>
              <Film className="w-3.5 h-3.5" />{t('Single stream analyzer')}
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('operations')}
              className={cn(
                "order-first flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer",
                currentView === 'operations'
                  ? "bg-violet-600 text-white font-bold shadow-md shadow-violet-500/20"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t("Command center")}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <LanguagePicker />
            {currentView === 'single' && !detectionRequested ? (
              <button type="button" onClick={() => setDetectionRequests((count) => count + 1)} className="rounded-lg border border-cyan-800 px-3 py-2 text-xs text-cyan-300">
                {t('Enable people detection')}
              </button>
            ) : currentView === 'operations' || !detectionRequested ? null : isModelLoading ? (
              <span className="flex items-center gap-2 text-neutral-400 text-xs">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                Loading visitor flow model...
              </span>
            ) : !model ? (
              <span className="flex items-center gap-2 text-red-300 text-xs" role="status">
                <AlertTriangle className="w-3.5 h-3.5" />
                {t('Detection model unavailable')}
                {currentView === 'single' && <button type="button" className="underline" onClick={() => setDetectionRequests((count) => count + 1)}>{t('Retry')}</button>}
              </span>
            ) : (
              <div className="flex items-center gap-3">
                <span className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-medium border border-blue-500/20">
                  <Activity className="w-3.5 h-3.5" />
                  COCO-SSD Engine
                </span>
                <span className="hidden md:flex items-center gap-1.5 text-xs text-green-400">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  Ready
                </span>
              </div>
            )}

            {/* Admin identity & preview actions */}
            <div className="flex items-center gap-2 pl-2 border-l border-neutral-800">
              <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 text-xs font-mono font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                OPERATIONS
              </span>

              {onSwitchToCustomer && (
                <button
                  type="button"
                  onClick={onSwitchToCustomer}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-mono transition-colors cursor-pointer"
                  title={t('Switch Workspace')}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{t('Switch Workspace')}</span>
                </button>
              )}

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  title={t("Sign Out")}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 py-6 flex flex-col gap-6">
        {currentView === 'graph' || currentView === 'area' ? (
          <CrowdGraphPlatform monitorFocus={currentView === 'area'} model={model} onEnableDetection={() => setDetectionRequests((count) => count + 1)} detectionRequested={detectionRequested} modelError={modelError} />
        ) : currentView === 'operations' ? (
          <OperationsCommandCenter />
        ) : (
          <>
            {/* Detection Source Mode Selector (Separation of Detection Methods) */}
            <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-2 shadow-lg">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-3 py-2 border-b border-neutral-800/60 pb-3">
            <div>
              <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                {t("Choose Detection Source")}
              </h2>
              <p className="text-xs text-neutral-500">
              Choose a camera, network feed, or recording to view activity across the Nashik event zones
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
              <span className="inline-block size-2 rounded-full bg-blue-400" />
              <span>Active Mode: <strong className="text-white uppercase">{activeMode}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-2">
            {/* Mode 1: Upload Media */}
            <button
              type="button"
              onClick={() => handleModeChange('upload')}
              className={cn(
                "flex items-start gap-3.5 p-3.5 rounded-xl border text-left transition-all cursor-pointer",
                activeMode === 'upload'
                  ? "bg-blue-600/10 border-blue-500/50 shadow-sm ring-1 ring-blue-500/30"
                  : "bg-neutral-950/40 border-neutral-800 hover:bg-neutral-800/40 hover:border-neutral-700"
              )}
            >
              <div className={cn(
                "p-2.5 rounded-lg shrink-0",
                activeMode === 'upload' ? "bg-blue-500 text-white" : "bg-neutral-800 text-neutral-400"
              )}>
                <Upload className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-white flex items-center gap-1.5">
                  1. Upload Media
                  {activeMode === 'upload' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                </span>
                <span className="text-xs text-neutral-400 mt-0.5">
                  Recorded MP4 / WebM video files or static images
                </span>
              </div>
            </button>

            {/* Mode 2: System Camera */}
            <button
              type="button"
              onClick={() => handleModeChange('camera')}
              className={cn(
                "flex items-start gap-3.5 p-3.5 rounded-xl border text-left transition-all cursor-pointer",
                activeMode === 'camera'
                  ? "bg-blue-600/10 border-blue-500/50 shadow-sm ring-1 ring-blue-500/30"
                  : "bg-neutral-950/40 border-neutral-800 hover:bg-neutral-800/40 hover:border-neutral-700"
              )}
            >
              <div className={cn(
                "p-2.5 rounded-lg shrink-0",
                activeMode === 'camera' ? "bg-blue-500 text-white" : "bg-neutral-800 text-neutral-400"
              )}>
                <Camera className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-white flex items-center gap-1.5">
                  2. System Camera
                  {activeMode === 'camera' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                </span>
                <span className="text-xs text-neutral-400 mt-0.5">
                  Built-in laptop webcam or connected USB camera
                </span>
              </div>
            </button>

            {/* Mode 3: External & Phone / CCTV */}
            <button
              type="button"
              onClick={() => handleModeChange('external')}
              className={cn(
                "flex items-start gap-3.5 p-3.5 rounded-xl border text-left transition-all cursor-pointer",
                activeMode === 'external'
                  ? "bg-blue-600/10 border-blue-500/50 shadow-sm ring-1 ring-blue-500/30"
                  : "bg-neutral-950/40 border-neutral-800 hover:bg-neutral-800/40 hover:border-neutral-700"
              )}
            >
              <div className={cn(
                "p-2.5 rounded-lg shrink-0",
                activeMode === 'external' ? "bg-blue-500 text-white" : "bg-neutral-800 text-neutral-400"
              )}>
                <Radio className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-white flex items-center gap-1.5">
                  3. External & Phone / CCTV
                  {activeMode === 'external' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                </span>
                <span className="text-xs text-neutral-400 mt-0.5">
                  Smartphone camera, IP CCTV feeds, or HLS/HTTP streams
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* Mode Specific Controls & Actions Bar */}
        <section className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 shadow-sm">
          {/* Controls for Mode 1: Upload Media */}
          {activeMode === 'upload' && (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium cursor-pointer transition-colors shadow-sm">
                  <Upload className="w-4 h-4" />
                  Select Video File
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/ogg,video/quicktime"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>

                <label className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg text-sm font-medium cursor-pointer transition-colors border border-neutral-700/60">
                  <Film className="w-4 h-4 text-neutral-400" />
                  Upload Image
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>

                <button
                  type="button"
                  onClick={loadSampleVideo}
                  className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-blue-300 rounded-lg text-sm font-medium transition-colors border border-blue-500/20 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  {t("Try Sample Crowd Video")}
                </button>
              </div>

              {videoFile && (
                <div className="text-xs font-mono text-neutral-400 flex items-center gap-2">
                  <span className="truncate max-w-xs text-neutral-200">Loaded: {videoFile.name}</span>
                  <span className="text-neutral-500">({(videoFile.size / (1024 * 1024)).toFixed(1)} MB)</span>
                </div>
              )}
            </div>
          )}

          {/* Controls for Mode 2: System Camera */}
          {activeMode === 'camera' && (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {isCameraActive ? (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="flex items-center gap-2 px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer shadow-sm"
                  >
                    <div className="size-2 rounded-full bg-white animate-pulse" />
                    Stop Camera
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startCamera(selectedCameraId)}
                    className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer shadow-sm disabled:opacity-50"
                  >
                    <Camera className="w-4 h-4" />
                    Start System Camera
                  </button>
                )}

                {cameraDevices.length > 1 && (
                  <select
                    value={selectedCameraId}
                    onChange={(e) => {
                      setSelectedCameraId(e.target.value);
                      if (isCameraActive) startCamera(e.target.value);
                    }}
                    className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-xs text-neutral-200 font-mono focus:outline-none focus:border-blue-500"
                  >
                    {cameraDevices.map((dev, idx) => (
                      <option key={dev.deviceId || idx} value={dev.deviceId}>
                        {dev.label || `Camera ${idx + 1}`}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="text-xs text-neutral-400 font-mono flex items-center gap-2">
                <span className={cn("size-2 rounded-full", isCameraActive ? "bg-green-400 animate-ping" : "bg-neutral-600")} />
                <span>{isCameraActive ? "Hardware camera stream active" : "Camera standby"}</span>
              </div>
            </div>
          )}

          {/* Controls for Mode 3: External & Phone CCTV */}
          {activeMode === 'external' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[280px]">
                  <input
                    type="text"
                    value={networkUrl}
                    onChange={(e) => setNetworkUrl(e.target.value)}
                    placeholder="Enter Phone Camera / CCTV Stream URL (e.g. http://192.168.1.50:8080/video)"
                    className="w-full px-4 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleNetworkConnect}
                  disabled={!networkUrl.trim() || isConnectingStream}
                  className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer shadow-sm"
                >
                  {isConnectingStream ? "Connecting..." : "Connect Stream"}
                </button>

                {sourceType === 'network' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (videoRef.current) videoRef.current.pause();
                      setVideoUrl(null);
                      setSourceType(null);
                      setIsPlaying(false);
                      clearCanvas();
                    }}
                    className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg text-sm font-medium transition-colors"
                  >
                    Disconnect
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowPhoneGuide(!showPhoneGuide)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-neutral-800/80 hover:bg-neutral-800 text-xs text-neutral-300 rounded-lg border border-neutral-700 transition-colors"
                >
                  <Smartphone className="w-3.5 h-3.5 text-blue-400" />
                  <span>How to use Phone as CCTV</span>
                  {showPhoneGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Collapsible Phone Camera Setup Guide */}
              {showPhoneGuide && (
                <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 text-xs text-neutral-300 mt-1 leading-relaxed">
                  <div className="font-semibold text-sm text-blue-400 mb-2 flex items-center gap-2">
                    <Smartphone className="w-4 h-4" />
                    How to use any Smartphone or Tablet as a wireless CCTV camera:
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 text-neutral-400 pl-1">
                    <li>
                      <strong className="text-neutral-200">Option 1: Direct in Phone Browser</strong> — Open this website (<code className="text-blue-300">http://&lt;your-computer-ip&gt;:3000</code>) directly on your mobile browser and select <strong>{t("System Camera")}</strong> to analyze right on your phone!
                    </li>
                    <li>
                      <strong className="text-neutral-200">Option 2: Wireless IP Camera App (Android / iPhone)</strong> — Install a free IP webcam app like <em>"IP Webcam"</em> (Android) or <em>"EpocCam / DroidCam / Camo"</em> (iOS & Android).
                    </li>
                    <li>
                      Ensure both your smartphone and computer are connected to the <strong>same Wi-Fi network</strong>.
                    </li>
                    <li>
                      Open the app on your phone and tap <strong>"Start Server"</strong>. Note the URL shown on your phone screen (e.g. <code className="text-green-300">http://192.168.1.45:8080/video</code>).
                    </li>
                    <li>
                      Paste that address in the stream URL box above and click <strong>"Connect Stream"</strong>!
                    </li>
                  </ol>
                </div>
              )}
            </div>
          )}

          {playbackError && (
            <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{playbackError}</span>
            </div>
          )}
          {modelError && (
            <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-start gap-2" role="alert">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>Could not load the COCO-SSD model. Check your internet connection, then reload this page. Details: {modelError}</span>
            </div>
          )}
        </section>

        <section className="camera-source-summary" aria-label="Camera source information" aria-live="polite">
          <div>
            <span className="camera-source-eyebrow">{t("Source status")}</span>
            <strong>{t(videoUrl === SAMPLE_CROWD_VIDEO_URL ? 'Bundled demonstration footage' :
              sourceType === 'camera' ? 'System camera' :
              sourceType === 'network' || (sourceType === 'image' && imageUrl && !imageUrl.startsWith('blob:')) ? 'Network source' :
              hasMedia ? 'Uploaded media' : 'No source selected')}</strong>
          </div>
          <span>{t(isCameraActive || isPlaying ? 'Preview active' : hasMedia ? 'Source selected · preview idle' : 'Preview unavailable')}</span>
          <p>{t('Person detection and tracking are visual estimates. This studio does not identify people or detect theft or suspicious behaviour.')}</p>
        </section>

        {/* Video Viewport & Stats Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Video Viewport & Controls */}
          <div className="lg:col-span-9 flex flex-col gap-4">
            
            {/* Video / Stream Container */}
            <div className="relative aspect-video bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden shadow-2xl flex items-center justify-center">
              {!hasMedia ? (
                /* Empty state based on mode */
                <div className="absolute inset-0 flex flex-col items-center justify-center text-neutral-400 p-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-neutral-800/80 border border-neutral-700/50 flex items-center justify-center mb-4 transition-transform">
                    {activeMode === 'upload' && <Upload className="w-8 h-8 text-neutral-300" />}
                    {activeMode === 'camera' && <Camera className="w-8 h-8 text-neutral-300" />}
                    {activeMode === 'external' && <Radio className="w-8 h-8 text-neutral-300" />}
                  </div>

                  <h3 className="text-lg font-medium text-neutral-100 mb-1">
                    {activeMode === 'upload' && "Upload a Video or Image"}
                    {activeMode === 'camera' && "System Camera is Idle"}
                    {activeMode === 'external' && "No External CCTV Stream Connected"}
                  </h3>

                  <p className="text-xs text-neutral-400 max-w-md">
                    {activeMode === 'upload' && "Select an MP4, WebM file, or test immediately with the built-in sample crowd video."}
                    {activeMode === 'camera' && "Click 'Start System Camera' to activate your laptop webcam for real-time person detection."}
                    {activeMode === 'external' && "Enter an IP camera or smartphone webcam feed URL to analyze remote CCTV streams."}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    {activeMode === 'upload' && (
                      <>
                        <label className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium cursor-pointer transition-colors shadow-md">
                          {t("Browse Files")}
                          <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={handleFileUpload} />
                        </label>
                        <button
                          type="button"
                          onClick={loadSampleVideo}
                          className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-blue-300 rounded-lg text-sm font-medium transition-colors border border-blue-500/20 cursor-pointer"
                        >
                          {t("Load Sample Crowd Video")}
                        </button>
                      </>
                    )}

                    {activeMode === 'camera' && (
                      <button
                        type="button"
                        onClick={() => startCamera(selectedCameraId)}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium cursor-pointer transition-colors shadow-md disabled:opacity-50"
                      >
                        {t("Turn On Camera")}
                      </button>
                    )}

                    {activeMode === 'external' && (
                      <button
                        type="button"
                        onClick={() => setShowPhoneGuide(true)}
                        className="px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg text-sm font-medium cursor-pointer transition-colors"
                      >
                        {t("View Connection Guide")}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                /* Active Media Render: Image or Video + Canvas Overlay */
                <>
                  {imageUrl && sourceType === 'image' ? (
                    <img
                      ref={imageRef}
                      src={imageUrl}
                      crossOrigin="anonymous"
                      className="absolute inset-0 w-full h-full object-contain"
                      onLoad={() => {
                        if (sourceType === 'image') detectFrame();
                      }}
                      alt="detection source"
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      key={videoUrl || (sourceType === 'camera' ? 'camera-stream' : 'empty')}
                      src={sourceType !== 'camera' ? (videoUrl || undefined) : undefined}
                      crossOrigin={sourceType === 'network' ? 'anonymous' : undefined}
                      className="absolute inset-0 w-full h-full object-contain"
                      playsInline
                      muted
                      loop={isLooping}
                      onPlay={() => {
                        setIsPlaying(true);
                        if (requestRef.current) cancelAnimationFrame(requestRef.current);
                        requestRef.current = requestAnimationFrame(detectFrame);
                      }}
                      onPause={() => {
                        setIsPlaying(false);
                        if (requestRef.current) {
                          cancelAnimationFrame(requestRef.current);
                          requestRef.current = null;
                        }
                      }}
                      onEnded={() => {
                        setIsPlaying(false);
                        if (requestRef.current) {
                          cancelAnimationFrame(requestRef.current);
                          requestRef.current = null;
                        }
                      }}
                      onLoadedMetadata={() => {
                        if (canvasRef.current && videoRef.current) {
                          canvasRef.current.width = videoRef.current.videoWidth || 800;
                          canvasRef.current.height = videoRef.current.videoHeight || 600;
                        }
                      }}
                      onError={() => {
                        setIsPlaying(false);
                        setPlaybackError('This video could not be played. Check the file or stream format.');
                      }}
                    />
                  )}

                  {/* Real-time AI Bounding Box Canvas Overlay */}
                  <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />
                </>
              )}
            </div>

            {/* Dedicated Player Control Bar */}
            {hasMedia && sourceType !== 'image' && (
              <div className="flex flex-wrap items-center justify-between bg-neutral-900 border border-neutral-800 rounded-xl p-4 shadow-sm gap-3">
                <div className="flex items-center gap-3">
                  {sourceType !== 'camera' && (
                    <>
                      <button
                        type="button"
                        onClick={togglePlay}
                        className="flex items-center gap-2 px-6 py-2.5 bg-white text-neutral-950 font-semibold rounded-lg hover:bg-neutral-200 transition-colors disabled:opacity-50 cursor-pointer shadow-sm text-sm"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-4 h-4 fill-current" /> {t("Pause")}
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-current" /> {t("Play Video")}
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={restartVideo}
                        className="p-2.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors cursor-pointer"
                        title="Restart from Beginning"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsLooping(!isLooping)}
                        className={cn(
                          "px-3 py-2 rounded-lg text-xs font-mono transition-colors cursor-pointer border",
                          isLooping
                            ? "bg-blue-600/20 text-blue-400 border-blue-500/30"
                            : "bg-neutral-800 text-neutral-400 border-transparent hover:text-white"
                        )}
                        title="Toggle Loop"
                      >
                        Loop: {isLooping ? "ON" : "OFF"}
                      </button>
                    </>
                  )}

                  {sourceType === 'camera' && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20 text-xs font-mono text-green-400">
                      <span className="size-2 rounded-full bg-green-500 animate-ping" />
                      <span>Live Camera Feed Streaming</span>
                    </div>
                  )}

                  <div className="text-xs text-neutral-400 font-mono">
                    {isPlaying ? (model ? t('Analyzing frames') : t('Playing without detection')) : t('Paused / Standby')}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {activeMode === 'upload' && (
                    <button
                      type="button"
                      onClick={loadSampleVideo}
                      className="px-3 py-2 text-xs font-medium text-neutral-300 bg-neutral-800 hover:bg-neutral-700 rounded-lg cursor-pointer transition-colors"
                    >
                      Sample Video
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Live Crowd Analytics Panel */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl">
              <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-400" />
                  {t('Crowd analytics')}
                </span>
                <span className={cn('size-2 rounded-full', hasReading && isPlaying ? 'bg-green-500' : 'bg-neutral-600')} />
              </h2>
              <p className="mb-3 text-xs text-neutral-400">{t(hasReading ? 'Last analyzed frame · visual estimate' : 'No detection reading available')}</p>
              
              <div className="flex flex-col gap-3.5">
                {/* Current Crowd Count */}
                <div className="p-3.5 bg-neutral-950 rounded-xl border border-neutral-800/60">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-neutral-400">
                      <Users className="w-4 h-4 text-blue-400" />
                      <span className="text-xs font-medium">Current People</span>
                    </div>
                    <span className="text-2xl font-bold text-white tracking-tight font-display">
                      {hasReading ? stats.current : '—'}
                    </span>
                  </div>
                </div>

                {/* Crowd Density & Status */}
                <div className="p-3.5 bg-neutral-950 rounded-xl border border-neutral-800/60">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-neutral-400">
                      <Activity className="w-4 h-4 text-blue-400" />
                      <span className="text-xs font-medium">Crowd Density</span>
                    </div>
                    <span className={cn(
                      "text-xs font-bold px-2 py-0.5 rounded-full border",
                      !hasReading ? "bg-neutral-800 text-neutral-400 border-neutral-700" : crowdStatus === 'Crowded'
                        ? "bg-red-500/10 text-red-400 border-red-500/30"
                        : "bg-green-500/10 text-green-400 border-green-500/30"
                    )}>
                      {hasReading ? t(crowdStatus) : t('No reading')}
                    </span>
                  </div>
                  
                  {/* Density Progress Bar */}
                  <div className="w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={cn(
                        "h-full transition-all duration-300 rounded-full",
                        crowdDensity > 0.28 ? "bg-red-500" : "bg-blue-500"
                      )}
                      style={{ width: `${Math.min(100, Math.round(crowdDensity * 100))}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center mt-1.5 text-[10px] text-neutral-500 font-mono">
                    <span>{t('Frame coverage')}: {hasReading ? `${Math.round(crowdDensity * 100)}%` : '—'}</span>
                    <span>Threshold: 28%</span>
                  </div>
                </div>

                {/* Total Unique People Tracked */}
                <div className="p-3.5 bg-neutral-950 rounded-xl border border-neutral-800/60">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-neutral-400">
                      <Users className="w-4 h-4 text-purple-400" />
                      <span className="text-xs font-medium">Total Unique Tracked</span>
                    </div>
                    <span className="text-2xl font-bold text-blue-400 tracking-tight font-display">
                      {hasReading ? stats.total : '—'}
                    </span>
                  </div>
                </div>

                {/* Source Diagnostics */}
                <div className="p-3 bg-neutral-950/60 rounded-xl border border-neutral-800/40 text-[11px] font-mono text-neutral-400 flex flex-col gap-1.5">
                  <div className="flex justify-between">
                    <span>Mode:</span>
                    <span className="text-neutral-200 uppercase">{activeMode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Source:</span>
                    <span className="text-neutral-200 uppercase">{sourceType || 'None'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tracking:</span>
                    <span className="text-green-400">IoU Match Filter</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Inference:</span>
                    <span className="text-blue-400">Local TF.js</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
          </>
        )}
      </main>
      <CrowdSenseChatbot audience="operations" />
    </div>
  );
}
