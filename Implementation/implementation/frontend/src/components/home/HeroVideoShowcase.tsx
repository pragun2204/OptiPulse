import React, { useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Sparkles } from 'lucide-react';

export const HeroVideoShowcase: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <div className="relative w-full max-w-[560px] flex items-center justify-center group">
      {/* Ambient background glow matching the color scheme */}
      <div className="absolute -inset-4 rounded-4xl bg-gradient-to-tr from-[#007AFF]/20 via-[#00D4FF]/25 to-[#7C3AED]/15 blur-3xl -z-10 animate-pulse-subtle" />

      {/* Main Glassmorphic Video Card */}
      <div className="relative w-full bg-white/90 backdrop-blur-md rounded-3xl p-3 sm:p-4 shadow-[0_25px_60px_-15px_rgba(0,122,255,0.18),0_12px_32px_rgba(0,0,0,0.04)] border border-white/90 transition-transform duration-500 hover:scale-[1.01]">
        
        {/* Video Player */}
        <div className="relative w-full rounded-2xl overflow-hidden bg-slate-950 aspect-[4/3] sm:aspect-[16/11] flex items-center justify-center shadow-inner">
          <video
            ref={videoRef}
            src="/Animation.mp4"
            autoPlay
            loop
            muted={isMuted}
            playsInline
            className="w-full h-full object-cover"
          >
            {/* Fallback paths if directory structure varies */}
            <source src="/Animation.mp4" type="video/mp4" />
            <source src="/Animation/Animation.mp4" type="video/mp4" />
            <source src="/assets/Animation.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>

          {/* Top-left Futuristic Status Tag */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold">
              <Sparkles className="w-3 h-3 text-[#00D4FF] animate-pulse" />
              <span>AI Vision Engine</span>
            </div>
          </div>

          {/* Floating Hover Controls */}
          <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
            <button
              onClick={togglePlay}
              className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/80 transition-colors shadow-sm"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 translate-x-0.5" />}
            </button>
            <button
              onClick={toggleMute}
              className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/80 transition-colors shadow-sm"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Bottom subtle caption bar */}
        <div className="mt-3 px-2 flex items-center justify-between text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-slate-700 font-bold">Live AI rPPG Simulation</span>
          </div>
          <span className="text-slate-400 text-[11px]">Next-Gen Neural Scan</span>
        </div>
      </div>
    </div>
  );
};
