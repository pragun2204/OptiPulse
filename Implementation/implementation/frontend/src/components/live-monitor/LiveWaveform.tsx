import React, { useRef, useEffect } from 'react';

interface LiveWaveformProps {
  title: string;
  value: number | string;
  unit: string;
  color: string;
  type: 'ecg' | 'respiration' | 'spo2';
  isRunning: boolean;
  faceDetected?: boolean;
  signalPoint?: number;
  waveform?: number[];
}

export const LiveWaveform: React.FC<LiveWaveformProps> = ({
  title,
  value,
  unit,
  color,
  type,
  isRunning,
  faceDetected = false,
  signalPoint = 0,
  waveform = [],
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointsRef = useRef<number[]>([]);
  const latestSignalRef = useRef<number>(0);
  const faceDetectedRef = useRef<boolean>(faceDetected);
  const isRunningRef = useRef<boolean>(isRunning);
  const minValRef = useRef<number>(-0.05);
  const maxValRef = useRef<number>(0.05);

  // Keep refs updated for the animation loop
  useEffect(() => {
    latestSignalRef.current = signalPoint;
    faceDetectedRef.current = faceDetected;
    isRunningRef.current = isRunning;
  }, [signalPoint, faceDetected, isRunning]);

  // When backend sends a recent waveform chunk, we can sync or feed it
  useEffect(() => {
    if (waveform && waveform.length > 0 && faceDetected) {
      latestSignalRef.current = waveform[waveform.length - 1];
    }
  }, [waveform, faceDetected]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width || 280;
    const height = canvas.height || 64;

    if (pointsRef.current.length !== width) {
      pointsRef.current = new Array(width).fill(height / 2);
    }

    let animationId: number;

    const render = () => {
      if (!canvas || !ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const centerY = h / 2;

      ctx.clearRect(0, 0, w, h);

      let targetY = centerY;

      if (isRunningRef.current && faceDetectedRef.current) {
        const rawVal = latestSignalRef.current;

        // Adapt min/max bounds dynamically for robust rPPG wave rendering
        if (Math.abs(rawVal) > 1e-6) {
          minValRef.current = Math.min(minValRef.current * 0.98, rawVal);
          maxValRef.current = Math.max(maxValRef.current * 0.98, rawVal);
        }

        const range = Math.max(maxValRef.current - minValRef.current, 0.05);
        // Normalize between -1.0 and 1.0
        const norm = (rawVal - (minValRef.current + maxValRef.current) / 2) / (range / 2 + 1e-8);
        const clampedNorm = Math.max(Math.min(norm, 1.2), -1.2);

        // Map to canvas Y-axis with 70% height bounds
        const amplitude = (h / 2) * 0.75;
        targetY = centerY - (clampedNorm * amplitude);
      } else {
        // Flat baseline when face is not tracked or paused
        targetY = centerY;
      }

      // Smooth transition to latest point
      const lastPoint = pointsRef.current[pointsRef.current.length - 1] ?? centerY;
      const smoothedY = lastPoint + (targetY - lastPoint) * 0.45;

      pointsRef.current.shift();
      pointsRef.current.push(smoothedY);

      // Draw subtle grid center guide
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.6)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.moveTo(0, centerY);
      ctx.lineTo(w, centerY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw the real rPPG waveform
      ctx.beginPath();
      ctx.moveTo(0, pointsRef.current[0]);
      for (let i = 1; i < pointsRef.current.length; i++) {
        ctx.lineTo(i, pointsRef.current[i]);
      }

      ctx.strokeStyle = faceDetectedRef.current && isRunningRef.current ? color : '#94a3b8';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Ambient gradient fill under the real curve
      if (faceDetectedRef.current && isRunningRef.current) {
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, `${color}25`);
        grad.addColorStop(1, `${color}00`);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [color]);

  const displayVal = faceDetected && Number(value) > 0 ? value : '--';

  return (
    <div className="soft-glass-card p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-slate-500">{title}</span>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-extrabold text-[#111827]">{displayVal}</span>
          <span className="text-[11px] font-bold text-slate-400">{unit}</span>
        </div>
      </div>

      <div className="w-full h-16 relative overflow-hidden rounded-xl bg-slate-50/50 p-1 border border-slate-100">
        <canvas
          ref={canvasRef}
          width={280}
          height={64}
          className="w-full h-full block"
        />
        {!faceDetected && isRunning && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-[10px] font-medium text-slate-400 bg-white/70 px-2 py-0.5 rounded-full border border-slate-200/50">
              Awaiting face detection
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
