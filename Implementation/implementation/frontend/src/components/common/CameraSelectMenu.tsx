import React, { useState, useEffect, useRef } from 'react';
import { Camera, RefreshCw, Check, SwitchCamera, Video, ChevronDown, Sliders } from 'lucide-react';
import { CameraDevice } from '../../types/health';

interface CameraSelectMenuProps {
  cameras: CameraDevice[];
  selectedCameraId: number | string;
  onSelectCamera: (id: number | string) => void;
  className?: string;
  isStreaming?: boolean;
}

export const CameraSelectMenu: React.FC<CameraSelectMenuProps> = ({
  cameras = [],
  selectedCameraId,
  onSelectCamera,
  className = '',
  isStreaming = true
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [browserDevices, setBrowserDevices] = useState<MediaDeviceInfo[]>([]);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const menuRef = useRef<HTMLDivElement>(null);

  // Enumerate client browser camera devices
  const enumerateBrowserCameras = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter((d) => d.kind === 'videoinput');
        setBrowserDevices(videoInputs);
      }
    } catch (e) {
      console.warn('Could not enumerate browser media devices:', e);
    }
  };

  useEffect(() => {
    enumerateBrowserCameras();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Combined camera list: backend + browser
  const allCameras: CameraDevice[] = [
    ...(cameras.length > 0 ? cameras : [{ id: 0, name: 'Default Camera 0' }]),
    ...browserDevices.map((d, index) => ({
      id: d.deviceId || `device-${index}`,
      name: d.label || `WebCam ${index + 1} (${d.deviceId.slice(0, 8)}...)`,
      deviceId: d.deviceId,
      isClientCamera: true
    }))
  ];

  // Remove duplicate entries
  const uniqueCameras = allCameras.filter(
    (cam, index, self) => index === self.findIndex((c) => String(c.id) === String(cam.id) || (cam.name && c.name === cam.name))
  );

  const activeCam = uniqueCameras.find((c) => String(c.id) === String(selectedCameraId)) || uniqueCameras[0];

  const handleToggleFacingMode = () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    // Find matching camera if available
    const matched = uniqueCameras.find((c) => 
      nextFacing === 'user' 
        ? c.name.toLowerCase().includes('front') || c.name.toLowerCase().includes('user') || c.name.toLowerCase().includes('facetime')
        : c.name.toLowerCase().includes('back') || c.name.toLowerCase().includes('rear') || c.name.toLowerCase().includes('environment')
    );
    if (matched) {
      onSelectCamera(matched.id);
    }
  };

  return (
    <div ref={menuRef} className={`relative inline-block text-left ${className}`}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/65 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white text-xs font-semibold shadow-md transition-all duration-200 group"
        title="Camera Selection Menu"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <div className="relative flex items-center justify-center">
          <Camera className="w-3.5 h-3.5 text-[#00D4FF]" />
          {isStreaming && (
            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </div>
        <span className="max-w-[130px] sm:max-w-[170px] truncate text-left">
          {activeCam ? activeCam.name : 'Select Camera'}
        </span>
        <ChevronDown className={`w-3 h-3 text-white/70 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu Modal / Popover */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/15 shadow-2xl z-50 p-2 text-white animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
            <div className="flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-[#007AFF]" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Camera Menu
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                enumerateBrowserCameras();
              }}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Refresh Camera Devices"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>

          {/* Quick Switch: Front / Back Toggle for Mobile */}
          <div className="px-3 py-2.5 flex items-center justify-between border-b border-white/10 text-xs">
            <span className="text-slate-400">Orientation</span>
            <button
              onClick={handleToggleFacingMode}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
            >
              <SwitchCamera className="w-3 h-3 text-[#00D4FF]" />
              <span className="capitalize">{facingMode} Camera</span>
            </button>
          </div>

          {/* Camera Devices List */}
          <div className="py-1 max-h-52 overflow-y-auto space-y-1">
            <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Available Video Inputs ({uniqueCameras.length})
            </div>

            {uniqueCameras.map((cam) => {
              const isSelected = String(cam.id) === String(selectedCameraId);
              return (
                <button
                  key={String(cam.id)}
                  onClick={() => {
                    onSelectCamera(cam.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left transition-colors ${
                    isSelected
                      ? 'bg-[#007AFF] text-white font-semibold'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    <Video className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">{cam.name}</span>
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-white flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer Info */}
          <div className="px-3 py-2 border-t border-white/10 text-[10px] text-slate-400 flex items-center justify-between">
            <span>rPPG POS + MediaPipe</span>
            <span className="text-emerald-400 font-semibold">30 FPS Active</span>
          </div>
        </div>
      )}
    </div>
  );
};
