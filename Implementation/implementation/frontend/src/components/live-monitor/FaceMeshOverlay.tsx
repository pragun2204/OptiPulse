import React, { useRef } from 'react';
import { Maximize2, Camera, AlertCircle, FlipHorizontal } from 'lucide-react';
import { CameraDevice } from '../../types/health';
import { CameraSelectMenu } from '../common/CameraSelectMenu';
import { isNativeMobile } from '../../services/platform';

interface FaceMeshOverlayProps {
  isRunning: boolean;
  image?: string;
  faceDetected?: boolean;
  cameras?: CameraDevice[];
  selectedCameraId?: number | string;
  onSelectCamera?: (cameraId: number | string) => void;
}

export const FaceMeshOverlay: React.FC<FaceMeshOverlayProps> = ({
  isRunning,
  image,
  faceDetected = false,
  cameras = [],
  selectedCameraId = 0,
  onSelectCamera,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isMirrored, setIsMirrored] = React.useState(true);

  const handleFullscreen = async () => {
    try {
      if (!containerRef.current) return;
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-slate-950 shadow-xl flex items-center justify-center border border-slate-800 group"
    >
      {isRunning ? (
        image ? (
          <img
            src={`data:image/jpeg;base64,${image}`}
            alt="OptiPulse Live Stream & Face Tracking"
            className={`w-full h-full object-cover transition-transform ${isMirrored ? 'transform -scale-x-100' : ''}`}
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 text-slate-400 p-6 text-center">
            <div className="relative flex items-center justify-center">
              <div className="w-14 h-14 rounded-full border-2 border-rose-500/20 border-t-rose-500 animate-spin" />
              <div className="w-3.5 h-3.5 rounded-full bg-rose-500 absolute animate-pulse" />
            </div>
            <p className="text-sm font-semibold text-slate-200 mt-2">
              Connecting to Python rPPG Pipeline...
            </p>
            <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
              Initializing OpenCV ingestion and MediaPipe face tracking on backend...
            </p>
          </div>
        )
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 text-slate-500 p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
            <Camera className="w-5 h-5 text-slate-600" />
          </div>
          <p className="text-sm font-semibold text-slate-300">
            Monitoring Paused
          </p>
          <p className="text-xs text-slate-500">
            Click "Start Monitoring" below to resume real-time tracking
          </p>
        </div>
      )}

      {/* Top Left: REC Status Indicator */}
      <div className="absolute top-4 left-4 z-30 flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-white text-xs font-bold shadow-sm">
          <span
            className={`w-2 h-2 rounded-full ${
              isRunning ? 'bg-rose-500 animate-pulse' : 'bg-slate-400'
            }`}
          />
          <span className="tracking-wide text-[11px]">REC</span>
        </div>

        {/* Live Face Detection Badge */}
        {isRunning && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white text-[11px] font-semibold shadow-sm">
            <span
              className={`w-2 h-2 rounded-full ${
                faceDetected ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
              }`}
            />
            <span className="tracking-wide text-[10px]">
              {faceDetected ? 'FACE TRACKED' : 'SEARCHING FOR FACE'}
            </span>
          </div>
        )}
      </div>

      {/* Top Right: Camera Selection Menu & Quick Actions */}
      <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
        {/* Dedicated Camera Selection Dropdown Menu */}
        {!isNativeMobile() && (
          <CameraSelectMenu
            cameras={cameras}
            selectedCameraId={selectedCameraId}
            onSelectCamera={(id) => onSelectCamera?.(id)}
            isStreaming={isRunning}
          />
        )}

        {/* Mirror / Flip Toggle */}
        <button
          onClick={() => setIsMirrored(!isMirrored)}
          className={`w-8 h-8 rounded-full backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors shadow-sm ${
            isMirrored ? 'bg-[#007AFF]/60' : 'bg-black/60 hover:bg-black/80'
          }`}
          title="Toggle Horizontal Flip"
        >
          <FlipHorizontal className="w-3.5 h-3.5" />
        </button>

        {/* Fullscreen Toggle */}
        <button
          onClick={handleFullscreen}
          className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/80 transition-colors shadow-sm"
          title="Toggle Fullscreen"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom Overlay: Guidance / Status */}
      {isRunning && !faceDetected && image && (
        <div className="absolute bottom-4 left-4 right-4 z-30 bg-amber-950/85 border border-amber-500/30 text-amber-200 text-xs p-2.5 rounded-2xl backdrop-blur-md flex items-center gap-2 shadow-lg">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
          <span>Please look directly into the camera. Ensure your forehead and cheeks are clearly visible.</span>
        </div>
      )}
    </div>
  );
};
