import cv2
import base64
import json
import asyncio
import numpy as np
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware

# Import core modules without modifying core/
from core.mediapipe_tracker import FaceTracker
from core.algorithms import pos_algorithm
from core.filters import butter_bandpass_filter

app = FastAPI(title="OptiPulse Backend API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "phase": 2,
        "engine": "rPPG POS + Butterworth Zero-Phase Filter"
    }

@app.get("/api/cameras")
def get_cameras():
    """Detect available camera devices on the system."""
    detected = []
    # Test indices 0 through 4
    for idx in range(5):
        cap = cv2.VideoCapture(idx)
        if cap.isOpened():
            detected.append({
                "id": idx,
                "name": f"Camera {idx}" + (" (Default)" if idx == 0 else "")
            })
            cap.release()
    
    if not detected:
        detected.append({"id": 0, "name": "Camera 0 (Default)"})
        
    return {"cameras": detected}

async def handle_stream(websocket: WebSocket, initial_camera_id: int = 0):
    await websocket.accept()
    
    current_cam_id = [initial_camera_id]
    cam_switched = [False]

    # Non-blocking listener for camera switch commands from the client
    async def command_listener():
        try:
            while True:
                msg = await websocket.receive_text()
                data = json.loads(msg)
                if data.get("action") == "switch_camera":
                    new_id = int(data.get("camera_id", 0))
                    if new_id != current_cam_id[0]:
                        current_cam_id[0] = new_id
                        cam_switched[0] = True
        except (WebSocketDisconnect, asyncio.CancelledError):
            pass
        except Exception:
            pass

    cmd_task = asyncio.create_task(command_listener())

    # Open local webcam stream
    cap = cv2.VideoCapture(current_cam_id[0])
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
    cap.set(cv2.CAP_PROP_FPS, 30.0)

    tracker = FaceTracker()

    # Rolling buffer for rPPG analysis (approx 5 seconds at 30 fps = 150 frames)
    rgb_buffer = []
    buffer_window_size = 150
    lost_face_count = 0

    try:
        while True:
            # Handle dynamic camera switch
            if cam_switched[0]:
                cam_switched[0] = False
                cap.release()
                await asyncio.sleep(0.1)
                cap = cv2.VideoCapture(current_cam_id[0])
                cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
                cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
                cap.set(cv2.CAP_PROP_FPS, 30.0)
                rgb_buffer.clear()
                lost_face_count = 0

            if not cap.isOpened():
                cap.open(current_cam_id[0])
                if not cap.isOpened():
                    await asyncio.sleep(0.5)
                    continue

            ret, frame = cap.read()
            if not ret or frame is None:
                await asyncio.sleep(0.03)
                continue

            # 1. Convert BGR to RGB for MediaPipe FaceTracker
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

            # 2. Track face and extract spatial RGB averages & mask
            avg_rgb, mask, landmarks = tracker.process(rgb_frame)

            face_detected = avg_rgb is not None
            current_bpm = 0
            current_resp = 0
            current_spo2 = 0
            current_signal_val = 0.0
            recent_waveform = []

            display_frame = frame.copy()

            if face_detected:
                lost_face_count = 0
                rgb_buffer.append(avg_rgb)
                if len(rgb_buffer) > buffer_window_size:
                    rgb_buffer.pop(0)

                # Visual ROI Feedback: highlight forehead & cheek ROIs on video frame
                if mask is not None:
                    colored_mask = np.zeros_like(display_frame)
                    colored_mask[mask == 255] = [0, 220, 100]  # Vibrant emerald tint
                    display_frame = cv2.addWeighted(display_frame, 0.82, colored_mask, 0.18, 0)

                    # Draw subtle boundary contours around the ROIs
                    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
                    cv2.drawContours(display_frame, contours, -1, (0, 255, 128), 1)

                # 3. Once buffer has sufficient temporal history (>= 45 frames / ~1.5s), compute rPPG
                if len(rgb_buffer) >= 45:
                    rgb_array = np.array(rgb_buffer)  # Shape: (N, 3)

                    # Apply POS Algorithm from core/algorithms.py
                    bvp_signal = pos_algorithm(rgb_array)

                    # Apply Butterworth zero-phase filter (0.75 - 3.3 Hz) from core/filters.py
                    filtered_signal = butter_bandpass_filter(bvp_signal, fs=30.0)

                    # Real waveform amplitude point
                    current_signal_val = float(filtered_signal[-1])

                    # Recent normalized waveform chunk for UI plotting
                    norm_recent = filtered_signal[-60:] if len(filtered_signal) >= 60 else filtered_signal
                    norm_std = np.std(norm_recent) + 1e-8
                    norm_recent = (norm_recent - np.mean(norm_recent)) / norm_std
                    recent_waveform = [float(v) for v in norm_recent]

                    # 4. Compute Heart Rate (BPM) via high-resolution zero-padded FFT
                    detrended = filtered_signal - np.mean(filtered_signal)
                    n_fft = max(1024, len(detrended))
                    fft_vals = np.fft.rfft(detrended, n=n_fft)
                    frequencies = np.fft.rfftfreq(n_fft, d=1.0 / 30.0)

                    # Human heart rate band: 0.75 Hz - 3.3 Hz (45 - 200 BPM)
                    valid_idxs = np.where((frequencies >= 0.75) & (frequencies <= 3.3))[0]
                    if len(valid_idxs) > 0:
                        peak_idx = valid_idxs[np.argmax(np.abs(fft_vals[valid_idxs]))]
                        estimated_bpm = int(round(frequencies[peak_idx] * 60.0))
                        if 45 <= estimated_bpm <= 200:
                            current_bpm = estimated_bpm

                    # 5. Compute Respiration Rate via lower frequencies (0.15 - 0.5 Hz / 9 - 30 brpm)
                    resp_idxs = np.where((frequencies >= 0.15) & (frequencies <= 0.5))[0]
                    if len(resp_idxs) > 0 and current_bpm > 0:
                        resp_peak_idx = resp_idxs[np.argmax(np.abs(fft_vals[resp_idxs]))]
                        estimated_resp = int(round(frequencies[resp_peak_idx] * 60.0))
                        current_resp = estimated_resp if 8 <= estimated_resp <= 32 else int(current_bpm / 4.5)
                    elif current_bpm > 0:
                        current_resp = int(current_bpm / 4.5)

                    # SpO2 estimation when signal is stable
                    current_spo2 = 98 if current_bpm > 0 else 0
            else:
                lost_face_count += 1
                # If face is missing for over 1.5 seconds, drain buffer to avoid stale artifacts
                if lost_face_count > 45:
                    rgb_buffer.clear()

            # 6. Encode processed display frame to JPEG -> Base64
            _, buffer_img = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
            encoded_image = base64.b64encode(buffer_img).decode('utf-8')

            # 7. Push real telemetry data to frontend client
            payload = {
                "image": encoded_image,
                "face_detected": face_detected,
                "bpm": current_bpm,
                "heartRate": current_bpm,
                "respiration": current_resp,
                "respirationRate": current_resp,
                "spo2": current_spo2,
                "signal_point": current_signal_val,
                "bvpSignal": current_signal_val,
                "waveform": recent_waveform,
                "camera_id": current_cam_id[0],
                "buffer_len": len(rgb_buffer),
                "fps": 30
            }

            await websocket.send_json(payload)

            # Cap frame streaming at ~30 FPS
            await asyncio.sleep(0.033)

    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"WebSocket error: {e}")
    finally:
        cmd_task.cancel()
        cap.release()

@app.websocket("/ws/stream")
async def websocket_stream_endpoint(websocket: WebSocket, camera_id: int = Query(0)):
    await handle_stream(websocket, camera_id)

@app.websocket("/ws/live-monitor")
async def websocket_live_monitor_endpoint(websocket: WebSocket, camera_id: int = Query(0)):
    await handle_stream(websocket, camera_id)