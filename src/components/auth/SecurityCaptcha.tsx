import React, { useState, useEffect, useRef } from 'react';
import { RotateCcw, CheckCircle2, ShieldCheck, ShieldAlert } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SecurityCaptchaProps {
  onVerify: (isValid: boolean) => void;
  className?: string;
}

export default function SecurityCaptcha({ onVerify, className }: SecurityCaptchaProps) {
  const [captchaCode, setCaptchaCode] = useState('');
  const [userInput, setUserInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate random 5-character string
  const generateRandomCode = () => {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Avoid confusing 0/O, 1/I
    let result = '';
    for (let i = 0; i < 5; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const drawCaptcha = (code: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Background gradient
    const bgGradient = ctx.createLinearGradient(0, 0, width, height);
    bgGradient.addColorStop(0, '#603c30');
    bgGradient.addColorStop(1, '#2d1c1a');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Random noise lines
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = `rgba(${Math.random() * 35 + 205}, ${Math.random() * 55 + 142}, ${Math.random() * 35 + 75}, 0.4)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.bezierCurveTo(
        Math.random() * width, Math.random() * height,
        Math.random() * width, Math.random() * height,
        Math.random() * width, Math.random() * height
      );
      ctx.stroke();
    }

    // Random noise dots
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(255, 211, 143, ${Math.random() * 0.6})`;
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw characters with random rotation, color, and positioning
    const colors = ['#fff0ca', '#f3ca82', '#e7ad63', '#ffe1a0', '#ffd0a0'];
    ctx.font = 'bold 26px "IBM Plex Mono", monospace';
    ctx.textBaseline = 'middle';

    const charSpacing = width / (code.length + 1);
    for (let i = 0; i < code.length; i++) {
      const char = code[i];
      ctx.save();
      const x = (i + 1) * charSpacing;
      const y = height / 2 + (Math.random() * 6 - 3);
      const angle = (Math.random() * 30 - 15) * (Math.PI / 180);

      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = colors[i % colors.length];
      ctx.shadowColor = 'rgba(241, 185, 93, 0.6)';
      ctx.shadowBlur = 8;
      ctx.fillText(char, -10, 0);
      ctx.restore();
    }
  };

  const refreshCaptcha = () => {
    const newCode = generateRandomCode();
    setCaptchaCode(newCode);
    setUserInput('');
    setStatus('idle');
    onVerify(false);
    setTimeout(() => drawCaptcha(newCode), 20);
  };

  useEffect(() => {
    refreshCaptcha();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setUserInput(val);

    if (val.length === captchaCode.length) {
      if (val === captchaCode) {
        setStatus('success');
        onVerify(true);
      } else {
        setStatus('error');
        onVerify(false);
      }
    } else {
      setStatus('idle');
      onVerify(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-mono text-neutral-300 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>Security Verification (Captcha)</span>
        </label>
        <span className="text-[10px] font-mono text-neutral-500">
          Case-insensitive
        </span>
      </div>

      <div className="flex items-center gap-2">
        {/* Captcha Canvas */}
        <div className="relative rounded-lg overflow-hidden border border-neutral-700 bg-neutral-950 shrink-0">
          <canvas
            ref={canvasRef}
            width={160}
            height={46}
            className="block"
          />
        </div>

        {/* Refresh button */}
        <button
          type="button"
          onClick={refreshCaptcha}
          className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-neutral-700 transition-colors cursor-pointer"
          title="Regenerate Captcha"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Input Field */}
        <div className="relative flex-1">
          <input
            type="text"
            maxLength={5}
            value={userInput}
            onChange={handleInputChange}
            placeholder="Type code"
            className={cn(
              "w-full px-3 py-2 bg-neutral-950 border rounded-lg text-sm font-mono tracking-widest uppercase focus:outline-none transition-colors",
              status === 'success'
                ? "border-emerald-500 text-emerald-400 bg-emerald-500/10"
                : status === 'error'
                ? "border-red-500 text-red-400 bg-red-500/10"
                : "border-neutral-700 text-neutral-200 focus:border-cyan-500"
            )}
          />

          {status === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-2.5 top-2.5" />
          )}
          {status === 'error' && (
            <ShieldAlert className="w-4 h-4 text-red-400 absolute right-2.5 top-2.5" />
          )}
        </div>
      </div>

      {status === 'error' && (
        <span className="text-[11px] font-mono text-red-400 flex items-center gap-1">
          Incorrect captcha code. Please try again.
        </span>
      )}
      {status === 'success' && (
        <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
          ✓ Verification passed. Proceed to login.
        </span>
      )}
    </div>
  );
}
