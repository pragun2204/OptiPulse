import React from 'react';

interface Icon3DProps {
  name: 
    | 'heart' 
    | 'brain' 
    | 'lungs' 
    | 'clipboard' 
    | 'bell' 
    | 'shield' 
    | 'capture' 
    | 'process' 
    | 'extract' 
    | 'monitor' 
    | 'watch';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

// ==========================================
// BLUE HEART APPLICATION LOGO & ICON
// ==========================================

export const BlueHeartIcon: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 22 }) => (
  <div className={`relative inline-flex items-center justify-center ${className}`}>
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="filter drop-shadow-[0_2px_8px_rgba(0,122,255,0.45)]"
    >
      <defs>
        <linearGradient id="blueHeartGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="50%" stopColor="#007AFF" />
          <stop offset="100%" stopColor="#0052CC" />
        </linearGradient>
      </defs>
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill="url(#blueHeartGradient)"
      />
      <path
        d="M6.5 10.5h2.2l1.3-3.2 2 6.5 1.7-4.3 1.2 1h2.6"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-95"
      />
    </svg>
  </div>
);

export const BlueHeartLogo: React.FC<{ className?: string; size?: 'sm' | 'md' | 'lg'; onClick?: () => void }> = ({
  className = '',
  size = 'md',
  onClick
}) => {
  const boxSizes = {
    sm: 'w-7 h-7 rounded-lg',
    md: 'w-8 h-8 rounded-xl',
    lg: 'w-10 h-10 rounded-2xl'
  };
  const iconSizes = { sm: 16, md: 20, lg: 26 };

  return (
    <div
      onClick={onClick}
      className={`relative ${boxSizes[size]} bg-gradient-to-tr from-[#0052CC] via-[#007AFF] to-[#00D4FF] flex items-center justify-center shadow-md shadow-[#007AFF]/30 transition-all duration-300 group-hover:scale-105 ${className}`}
    >
      <BlueHeartIcon size={iconSizes[size]} />
    </div>
  );
};

export const BrandLogo: React.FC<{ className?: string; onClick?: () => void }> = ({ className = '', onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`flex items-center gap-2.5 cursor-pointer select-none group ${className}`}
    >
      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#0052CC] via-[#007AFF] to-[#00D4FF] flex items-center justify-center shadow-md shadow-[#007AFF]/30 transition-all duration-300 group-hover:scale-105 group-hover:rotate-2">
        <svg
          className="w-5 h-5 filter drop-shadow-[0_1px_3px_rgba(0,0,0,0.15)]"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            fill="#FFFFFF"
          />
          <path
            d="M6.5 10.5h2.2l1.3-3.2 2 6.5 1.7-4.3 1.2 1h2.6"
            stroke="#007AFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className="font-bold text-xl tracking-tight text-[#111827]">
        OptiPulse
      </span>
    </div>
  );
};

// ==========================================
// 10 RICH 3D VECTOR MOTION ICON IMPLEMENTATIONS
// ==========================================

// 1. 3D Heart with Vector Pulse & Ambient Glow
const VectorHeart3D: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center animate-heartbeat-3d">
    <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_8px_14px_rgba(255,51,102,0.45)]">
      <defs>
        {/* Deep volumetric 3D muscle gradient */}
        <radialGradient id="heartBodyGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FF6B8B" />
          <stop offset="35%" stopColor="#FF3366" />
          <stop offset="85%" stopColor="#D90429" />
          <stop offset="100%" stopColor="#7F092B" />
        </radialGradient>
        {/* Specular gloss highlight */}
        <linearGradient id="heartGlossGrad" x1="0%" y1="0%" x2="50%" y2="80%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        {/* Glow filter */}
        <filter id="heartGlow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 3D Contact Shadow */}
      <ellipse cx="50" cy="92" rx="28" ry="6" fill="#000000" opacity="0.18" filter="blur(3px)" />

      {/* Outer 3D Halo Ring */}
      <ellipse cx="50" cy="52" rx="42" ry="18" fill="none" stroke="#FF3366" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.4" className="animate-spin-orbit-3d" />

      {/* Main 3D Heart Body */}
      <path
        d="M50,84 C48,82 14,56 14,34 C14,19 26,10 39,10 C46,10 50,15 50,15 C50,15 54,10 61,10 C74,10 86,19 86,34 C86,56 52,82 50,84 Z"
        fill="url(#heartBodyGrad)"
      />

      {/* Curved 3D Specular Highlight on Left Lobe */}
      <path
        d="M24,32 C24,20 33,14 42,14 C44,14 36,22 34,30 C32,38 34,48 30,52 C26,44 24,38 24,32 Z"
        fill="url(#heartGlossGrad)"
      />

      {/* Animated Glowing ECG line crossing the heart */}
      <path
        d="M26,48 L38,48 L42,34 L48,60 L54,42 L58,48 L74,48"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="filter drop-shadow-[0_0_4px_#FFF]"
      />
    </svg>
  </div>
);

// 2. 3D Neural Brain / AI Sphere with 3D Orbit Ring
const VectorBrain3D: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center">
    <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(124,58,237,0.4)]">
      <defs>
        <radialGradient id="brainSphereGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="40%" stopColor="#7C3AED" />
          <stop offset="85%" stopColor="#4C1D95" />
          <stop offset="100%" stopColor="#2E1065" />
        </radialGradient>
        <linearGradient id="orbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="50%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#007AFF" />
        </linearGradient>
      </defs>

      {/* Contact shadow */}
      <ellipse cx="50" cy="90" rx="26" ry="5" fill="#000000" opacity="0.2" filter="blur(3px)" />

      {/* 3D Brain Hemispheres */}
      <path
        d="M47,20 C36,20 20,28 20,44 C20,56 26,62 30,66 C32,74 40,80 47,80 Z"
        fill="url(#brainSphereGrad)"
      />
      <path
        d="M53,20 C64,20 80,28 80,44 C80,56 74,62 70,66 C68,74 60,80 53,80 Z"
        fill="url(#brainSphereGrad)"
      />

      {/* Central fissure depth line */}
      <path d="M50,18 L50,82" stroke="#2E1065" strokeWidth="2.5" strokeLinecap="round" />

      {/* Synaptic circuit lines */}
      <path
        d="M32,34 Q40,38 48,34 M28,48 Q38,50 48,46 M34,62 Q42,58 48,60"
        fill="none"
        stroke="#00D4FF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M68,34 Q60,38 52,34 M72,48 Q62,50 52,46 M66,62 Q58,58 52,60"
        fill="none"
        stroke="#00D4FF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Glowing Neural Nodes */}
      <circle cx="32" cy="34" r="2.5" fill="#FFFFFF" className="animate-ping" />
      <circle cx="68" cy="34" r="2.5" fill="#FFFFFF" />
      <circle cx="28" cy="48" r="2.5" fill="#38BDF8" />
      <circle cx="72" cy="48" r="2.5" fill="#38BDF8" />
      <circle cx="50" cy="50" r="3" fill="#FFFFFF" />

      {/* 3D Angled Orbit Ring */}
      <ellipse
        cx="50"
        cy="50"
        rx="44"
        ry="18"
        fill="none"
        stroke="url(#orbitGrad)"
        strokeWidth="2"
        strokeDasharray="8 5"
        transform="rotate(-20 50 50)"
        className="animate-spin-orbit-3d"
      />
    </svg>
  </div>
);

// 3. 3D Respiratory Lungs with Breathing Motion
const VectorLungs3D: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center animate-breath-3d">
    <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,122,255,0.4)]">
      <defs>
        <radialGradient id="lungLeftGrad" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="35%" stopColor="#007AFF" />
          <stop offset="85%" stopColor="#0369A1" />
          <stop offset="100%" stopColor="#075985" />
        </radialGradient>
        <radialGradient id="lungRightGrad" cx="60%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="35%" stopColor="#0284C7" />
          <stop offset="85%" stopColor="#0369A1" />
          <stop offset="100%" stopColor="#075985" />
        </radialGradient>
      </defs>

      {/* Trachea Windpipe */}
      <path d="M50,12 L50,34" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
      <path d="M47,18 L53,18 M47,24 L53,24 M47,30 L53,30" stroke="#FFFFFF" strokeWidth="1.5" />

      {/* Left Bronchus and Lung */}
      <path d="M50,34 Q42,38 34,44" fill="none" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M44,40 C44,28 32,24 24,32 C14,42 12,65 18,76 C24,86 38,84 44,72 C46,64 44,50 44,40 Z"
        fill="url(#lungLeftGrad)"
      />

      {/* Right Bronchus and Lung */}
      <path d="M50,34 Q58,38 66,44" fill="none" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M56,40 C56,28 68,24 76,32 C86,42 88,65 82,76 C76,86 62,84 56,72 C54,64 56,50 56,40 Z"
        fill="url(#lungRightGrad)"
      />

      {/* Glowing Airway Bronchial Tree */}
      <path
        d="M26,45 Q32,55 30,68 M32,55 Q38,62 38,70 M22,55 Q18,65 24,72"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M74,45 Q68,55 70,68 M68,55 Q62,62 62,70 M78,55 Q82,65 76,72"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  </div>
);

// 4. 3D Clinical Clipboard with Animated Drawing Curve
const VectorClipboard3D: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center transform hover:rotate-3 transition-transform">
    <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,212,255,0.35)]">
      <defs>
        <linearGradient id="boardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <linearGradient id="clipGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* Board Base with 3D Depth */}
      <rect x="22" y="16" width="56" height="74" rx="6" fill="#94A3B8" />
      <rect x="20" y="14" width="56" height="74" rx="6" fill="url(#boardGrad)" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* Header Clip */}
      <path d="M34,14 L34,8 Q34,6 38,6 L62,6 Q66,6 66,8 L66,14 Z" fill="url(#clipGrad)" />
      <circle cx="50" cy="10" r="2.5" fill="#334155" />

      {/* Record lines */}
      <rect x="28" y="26" width="24" height="4" rx="2" fill="#007AFF" />
      <rect x="28" y="34" width="40" height="3" rx="1.5" fill="#94A3B8" opacity="0.6" />
      <rect x="28" y="41" width="34" height="3" rx="1.5" fill="#94A3B8" opacity="0.6" />

      {/* Dynamic ECG Wave graph on clipboard */}
      <path
        d="M28,64 L38,64 L42,52 L48,74 L54,58 L58,64 L68,64"
        fill="none"
        stroke="#00D4FF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="filter drop-shadow-[0_0_3px_#00D4FF]"
      />

      {/* Status tick circle */}
      <circle cx="64" cy="28" r="4" fill="#10B981" />
      <path d="M62,28 L63.5,29.5 L66,26.5" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  </div>
);

// 5. 3D Electric Bell with Sonic Shockwave Motion
const VectorBell3D: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center animate-bell-swing-3d">
    <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,122,255,0.4)]">
      <defs>
        <linearGradient id="bellGrad" x1="20%" y1="10%" x2="80%" y2="90%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="35%" stopColor="#007AFF" />
          <stop offset="85%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>

      {/* Radiating Acoustic Waves */}
      <path d="M18,34 Q10,50 18,66" fill="none" stroke="#00D4FF" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
      <path d="M82,34 Q90,50 82,66" fill="none" stroke="#00D4FF" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />

      {/* Top hanger ring */}
      <circle cx="50" cy="18" r="6" fill="none" stroke="#94A3B8" strokeWidth="3" />

      {/* Clapper hanging underneath */}
      <circle cx="50" cy="80" r="7" fill="#0284C7" stroke="#38BDF8" strokeWidth="1.5" />

      {/* 3D Bell Dome */}
      <path
        d="M50,22 C36,22 28,38 28,58 L24,70 Q24,74 28,74 L72,74 Q76,74 76,70 L72,58 C72,38 64,22 50,22 Z"
        fill="url(#bellGrad)"
      />

      {/* Specular Highlight Streak */}
      <path
        d="M36,36 Q42,28 50,26 C44,34 40,48 38,64 L34,68 Q34,48 36,36 Z"
        fill="#FFFFFF"
        opacity="0.55"
      />

      {/* Bell Lip Rim */}
      <ellipse cx="50" cy="74" rx="24" ry="4" fill="#1D4ED8" />
    </svg>
  </div>
);

// 6. 3D Shield with Rotating Security Hologram Ring
const VectorShield3D: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center animate-shield-float-3d">
    <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(16,185,129,0.4)]">
      <defs>
        <radialGradient id="shieldGrad" cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="40%" stopColor="#10B981" />
          <stop offset="85%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064E3B" />
        </radialGradient>
      </defs>

      {/* Outer 3D Halo */}
      <ellipse cx="50" cy="50" rx="44" ry="20" fill="none" stroke="#10B981" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.5" className="animate-spin-orbit-3d" />

      {/* Beveled Outer Shield Shadow Rim */}
      <path
        d="M50,14 L78,24 C78,54 66,74 50,86 C34,74 22,54 22,24 Z"
        fill="#047857"
      />

      {/* Main 3D Glossy Shield Face */}
      <path
        d="M50,16 L75,25 C75,52 64,71 50,82 C36,71 25,52 25,25 Z"
        fill="url(#shieldGrad)"
      />

      {/* Diagonal Glass Specular Flare */}
      <path
        d="M50,16 L75,25 C75,38 70,52 60,62 L35,28 Z"
        fill="#FFFFFF"
        opacity="0.25"
      />

      {/* Embossed Vector Checkmark */}
      <path
        d="M38,48 L46,56 L62,38"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
      />
    </svg>
  </div>
);

// 7. 3D Camera / Optical Sensor with Rotating Reticle
const VectorCapture3D: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center">
    <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,122,255,0.35)]">
      <defs>
        <linearGradient id="barrelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <radialGradient id="lensGlassGrad" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#0284C7" />
          <stop offset="85%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
      </defs>

      {/* Camera Body Block */}
      <rect x="18" y="24" width="64" height="52" rx="10" fill="url(#barrelGrad)" stroke="#64748B" strokeWidth="1.5" />
      
      {/* Top flash / sensor mount */}
      <rect x="36" y="16" width="28" height="8" rx="3" fill="#334155" />
      <circle cx="44" cy="20" r="2" fill="#FF3366" className="animate-ping" />

      {/* Cylindrical Lens Outer Ring */}
      <circle cx="50" cy="50" r="22" fill="#0F172A" stroke="#64748B" strokeWidth="2.5" />
      
      {/* Iridescent Multi-Coated Lens Core */}
      <circle cx="50" cy="50" r="17" fill="url(#lensGlassGrad)" />

      {/* Specular Curved Reflection */}
      <path d="M38,44 Q44,38 52,38" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />

      {/* Rotating Targeting Reticle Crosshair */}
      <g className="animate-radar-sweep origin-center">
        <circle cx="50" cy="50" r="12" fill="none" stroke="#00D4FF" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.8" />
        <line x1="50" y1="36" x2="50" y2="40" stroke="#00D4FF" strokeWidth="1.5" />
        <line x1="50" y1="60" x2="50" y2="64" stroke="#00D4FF" strokeWidth="1.5" />
        <line x1="36" y1="50" x2="40" y2="50" stroke="#00D4FF" strokeWidth="1.5" />
        <line x1="60" y1="50" x2="64" y2="50" stroke="#00D4FF" strokeWidth="1.5" />
      </g>
    </svg>
  </div>
);

// 8. 3D AI Neural Lens & Prism Processor
const VectorProcess3D: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center animate-pulse-subtle">
    <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,212,255,0.4)]">
      <defs>
        <linearGradient id="prismGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="50%" stopColor="#007AFF" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      {/* Isometric Hexagonal Processor Core */}
      <polygon points="50,14 82,32 82,68 50,86 18,68 18,32" fill="#0F172A" stroke="url(#prismGrad)" strokeWidth="2" />
      
      {/* Facet Shading */}
      <polygon points="50,14 82,32 50,50 18,32" fill="#1E293B" opacity="0.8" />
      <polygon points="18,32 50,50 50,86 18,68" fill="#0F172A" opacity="0.9" />
      <polygon points="82,32 82,68 50,86 50,50" fill="#334155" opacity="0.7" />

      {/* Internal Glowing AI Aperture */}
      <circle cx="50" cy="50" r="14" fill="#00D4FF" opacity="0.25" className="animate-ping" />
      <circle cx="50" cy="50" r="10" fill="url(#prismGrad)" stroke="#FFFFFF" strokeWidth="1.5" />

      {/* Neural data beam tracks radiating outward */}
      <line x1="50" y1="14" x2="50" y2="36" stroke="#00D4FF" strokeWidth="2" strokeDasharray="2 2" />
      <line x1="82" y1="68" x2="62" y2="58" stroke="#00D4FF" strokeWidth="2" strokeDasharray="2 2" />
      <line x1="18" y1="68" x2="38" y2="58" stroke="#00D4FF" strokeWidth="2" strokeDasharray="2 2" />
    </svg>
  </div>
);

// 9. 3D Waveform Signal Extraction Ribbon
const VectorExtract3D: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center">
    <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,122,255,0.4)]">
      <defs>
        <linearGradient id="waveRibbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#007AFF" />
          <stop offset="50%" stopColor="#00D4FF" />
          <stop offset="100%" stopColor="#FF3366" />
        </linearGradient>
      </defs>

      {/* Depth Backplate */}
      <rect x="14" y="24" width="72" height="52" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />

      {/* Background Oscillation Grid */}
      <line x1="14" y1="50" x2="86" y2="50" stroke="#1E293B" strokeWidth="1.5" strokeDasharray="3 3" />
      <line x1="50" y1="24" x2="50" y2="76" stroke="#1E293B" strokeWidth="1.5" strokeDasharray="3 3" />

      {/* Layer 1: Simulated Secondary Wave */}
      <path
        d="M16,50 Q28,34 38,50 T60,50 T84,50"
        fill="none"
        stroke="#7C3AED"
        strokeWidth="2"
        strokeDasharray="4 3"
        opacity="0.7"
      />

      {/* Layer 2: Main Extracted BVP Sine Ribbon with Active Flow */}
      <path
        d="M16,50 Q26,22 36,50 T56,50 T76,50 T84,50"
        fill="none"
        stroke="url(#waveRibbonGrad)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-wave-motion filter drop-shadow-[0_0_6px_#00D4FF]"
      />

      {/* Extracted Peak Nodes */}
      <circle cx="26" cy="32" r="3.5" fill="#FFFFFF" stroke="#007AFF" strokeWidth="1.5" />
      <circle cx="46" cy="68" r="3.5" fill="#FFFFFF" stroke="#00D4FF" strokeWidth="1.5" />
      <circle cx="66" cy="32" r="3.5" fill="#FFFFFF" stroke="#FF3366" strokeWidth="1.5" />
    </svg>
  </div>
);

// 10. 3D Vital Screen Monitor Console
const VectorMonitor3D: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center">
    <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,212,255,0.35)]">
      <defs>
        <linearGradient id="monitorBezel" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      {/* Pedestal Stand with 3D Depth */}
      <path d="M46,68 L54,68 L58,82 L42,82 Z" fill="#475569" />
      <ellipse cx="50" cy="84" rx="20" ry="4" fill="#1E293B" />

      {/* Monitor Outer Bezel */}
      <rect x="14" y="16" width="72" height="52" rx="6" fill="url(#monitorBezel)" stroke="#64748B" strokeWidth="1.5" />

      {/* High-Contrast Digital Screen Area */}
      <rect x="18" y="20" width="64" height="42" rx="3" fill="#020617" />

      {/* Screen Header Bar */}
      <circle cx="24" cy="26" r="2" fill="#FF3366" className="animate-ping" />
      <text x="30" y="28" fill="#38BDF8" fontSize="6" fontWeight="bold" fontFamily="monospace">BPM 82</text>
      <text x="64" y="28" fill="#10B981" fontSize="6" fontWeight="bold" fontFamily="monospace">98%</text>

      {/* Real-time ECG Trace on screen */}
      <path
        d="M20,44 L32,44 L36,32 L40,54 L44,38 L48,44 L60,44 L64,36 L68,44 L80,44"
        fill="none"
        stroke="#10B981"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="filter drop-shadow-[0_0_3px_#10B981]"
      />

      {/* Subtle Screen Glare Reflection */}
      <polygon points="18,20 46,20 28,62 18,62" fill="#FFFFFF" opacity="0.08" />
    </svg>
  </div>
);

// Central Map for 3D Vector Icons
const VECTOR_COMPONENTS: Record<string, React.FC> = {
  heart: VectorHeart3D,
  brain: VectorBrain3D,
  lungs: VectorLungs3D,
  clipboard: VectorClipboard3D,
  bell: VectorBell3D,
  shield: VectorShield3D,
  capture: VectorCapture3D,
  process: VectorProcess3D,
  extract: VectorExtract3D,
  monitor: VectorMonitor3D,
};

export const Icon3D: React.FC<Icon3DProps> = ({ name, className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-10 h-10 p-1',
    md: 'w-16 h-16 p-2',
    lg: 'w-24 h-24 p-3',
    xl: 'w-32 h-32 p-4',
  };

  const VectorComponent = VECTOR_COMPONENTS[name] || VectorHeart3D;

  return (
    <div className={`relative flex items-center justify-center select-none ${sizeClasses[size]} ${className} group`}>
      {/* 3D Elevated Base Platform */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-slate-50 to-slate-100/90 rounded-lg shadow-[0_8px_20px_-4px_rgba(0,0,0,0.08),0_3px_8px_rgba(0,0,0,0.04)] border border-white/90 backdrop-blur-md transform transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-1 group-hover:shadow-[0_16px_28px_-6px_rgba(0,122,255,0.2)]" />
      
      {/* 3D Vector Component with Living Motion */}
      <div className="relative z-10 w-full h-full flex items-center justify-center transform transition-transform duration-300 group-hover:scale-105">
        <VectorComponent />
      </div>
    </div>
  );
};
