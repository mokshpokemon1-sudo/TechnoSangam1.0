import React, { useEffect, useState } from "react";
import { Activity, ShieldCheck, Cpu, Radio, Sparkles } from "lucide-react";
import { soundFx } from "../lib/soundFx";

interface TechIntroOverlayProps {
  onComplete: () => void;
}

export default function TechIntroOverlay({ onComplete }: TechIntroOverlayProps) {
  const [progress, setProgress] = useState(0);
  const [isDissolving, setIsDissolving] = useState(false);

  useEffect(() => {
    // 1. Play futuristic audio synthesizer boot sequence
    soundFx.playBootSequence();

    // 2. Smooth progressive counter over 1.4 seconds
    const startTime = performance.now();
    const duration = 1400; // 1.4s

    let animationFrameId: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      if (pct < 100) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        // Trigger dissolve transition
        setIsDissolving(true);
        const timer = setTimeout(() => {
          onComplete();
        }, 400);
        return () => clearTimeout(timer);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    // Keyboard escape listener
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " ") {
        onComplete();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onComplete]);

  // Current telemetry message based on boot progress
  const getStatusText = (pct: number) => {
    if (pct < 25) return "INITIALIZING NEURAL PROCESSING PIPELINE...";
    if (pct < 55) return "LOADING COCO-SSD MOBILENET V2 WEIGHTS...";
    if (pct < 85) return "CALIBRATING SPATIAL IOU OBJECT TRACKER...";
    return "TECHNOSANGAM AI ONLINE — ALL SYSTEMS NOMINAL";
  };

  return (
    <div
      onClick={onComplete}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-neutral-950/95 backdrop-blur-xl transition-opacity duration-300 cursor-pointer ${
        isDissolving ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
      }`}
      title="Click or press ESC to skip"
    >
      {/* Background Matrix Grid */}
      <div className="grid-pattern absolute inset-0 opacity-40 pointer-events-none" />

      {/* Sweeping Laser Beam */}
      <div className="laser-sweep absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_24px_rgba(34,211,238,0.9)] pointer-events-none" />

      {/* Corner HUD Brackets */}
      <div className="absolute top-8 left-8 pointer-events-none font-mono text-[10px] text-cyan-400/60 uppercase">
        <div className="w-10 h-10 border-t-2 border-l-2 border-cyan-400 mb-2" />
        <div>SYS_LOC // BROWSER_CORE</div>
        <div>LATENCY // 12 MS</div>
      </div>

      <div className="absolute top-8 right-8 pointer-events-none font-mono text-[10px] text-cyan-400/60 uppercase text-right">
        <div className="w-10 h-10 border-t-2 border-r-2 border-cyan-400 mb-2 ml-auto" />
        <div>HARDWARE // WEB_GL ACTIVE</div>
        <div>PROTO // TLS_1.3 SECURE</div>
      </div>

      <div className="absolute bottom-8 left-8 pointer-events-none font-mono text-[10px] text-cyan-400/60 uppercase">
        <div>TRACKER_ID // STABLE_IOU</div>
        <div className="w-10 h-10 border-b-2 border-l-2 border-cyan-400 mt-2" />
      </div>

      <div className="absolute bottom-8 right-8 pointer-events-none font-mono text-[10px] text-cyan-400/60 uppercase text-right">
        <div>AI STUDIO // LOCAL INFERENCE</div>
        <div className="w-10 h-10 border-b-2 border-r-2 border-cyan-400 mt-2 ml-auto" />
      </div>

      {/* Central Rotating HUD Reticle */}
      <div className="relative flex items-center justify-center">
        {/* Outer Ring */}
        <div className="hud-spin absolute size-64 sm:size-72 rounded-full border border-dashed border-cyan-400/30 pointer-events-none" />

        {/* Counter Rotating Ring */}
        <div className="hud-spin-reverse absolute size-52 sm:size-56 rounded-full border border-cyan-400/20 pointer-events-none">
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 size-3 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 size-3 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
        </div>

        {/* Pulsing Core */}
        <div className="relative z-10 flex flex-col items-center justify-center size-36 sm:size-40 rounded-full bg-cyan-950/40 border border-cyan-400/50 shadow-[0_0_40px_rgba(34,211,238,0.35)] backdrop-blur-sm">
          <Activity className="size-8 text-cyan-300 animate-pulse mb-1" />
          <div className="font-display font-bold text-2xl text-white tracking-wider">
            {progress}%
          </div>
          <span className="font-mono text-[9px] uppercase tracking-widest text-cyan-300/80">
            {progress < 100 ? "CALIBRATING" : "ONLINE"}
          </span>
        </div>
      </div>

      {/* Telemetry Status Readout */}
      <div className="relative z-10 mt-10 max-w-md w-full px-6 text-center">
        {/* Progress Bar Line */}
        <div className="w-full bg-neutral-900 border border-neutral-800 rounded-full h-1.5 overflow-hidden mb-4 shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 rounded-full transition-all duration-75 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Live Typewriter Message */}
        <div className="h-6 flex items-center justify-center">
          <p className="font-mono text-xs uppercase tracking-wider text-cyan-200">
            {getStatusText(progress)}
          </p>
        </div>

        {/* Brand Label */}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs font-mono text-neutral-400 uppercase tracking-widest">
          <Sparkles className="size-3 text-cyan-400" />
          <span>TechnoSangam Crowd Intelligence</span>
        </div>
      </div>

      {/* Skip Button Hint */}
      <div className="absolute bottom-10 inset-x-0 text-center font-mono text-[10px] text-neutral-400 uppercase tracking-widest pointer-events-none">
        Click anywhere or press ESC to skip
      </div>
    </div>
  );
}
