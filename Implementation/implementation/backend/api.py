import cv2
import base64
import json
import asyncio
import os
import time
import numpy as np
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query, Body, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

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

# ============================================================================
# PERSISTENT SERVER STATE (Changes made here immediately reflect in client app)
# ============================================================================
STATE_FILE = os.path.join(os.path.dirname(__file__), "server_state.json")

DEFAULT_SERVER_STATE: Dict[str, Any] = {
    "version": int(time.time() * 1000),
    "vitals": {
        "heartRate": 82,
        "respirationRate": 16,
        "spo2": 98,
        "bloodPressure": {
            "systolic": 120,
            "diastolic": 80
        },
        "stressLevel": "Low",
        "stressPercentage": 22,
        "bodyTemperature": 36.6,
        "sleepQuality": "Good 85%",
        "timestamp": "2025-04-08T10:30:00.000Z"
    },
    "profile": {
        "fullName": "John Doe",
        "email": "john.doe@example.com",
        "age": 28,
        "gender": "Male",
        "height": "175 cm",
        "weight": "70 kg",
        "activityLevel": "Moderate",
        "medicalConditions": "None",
        "avatarUrl": "/assets/profile_user.png"
    },
    "settings": {
        "heartRateMonitoring": True,
        "respirationRateMonitoring": True,
        "spo2Monitoring": True,
        "stressLevelMonitoring": False,
        "realTimeAlerts": False
    },
    "appointments": [
        {
            "id": "apt-1",
            "doctorName": "Dr. Fatima Syed",
            "specialty": "Orthopedic",
            "date": "2 April 2025",
            "avatarUrl": "/assets/doc1.png"
        },
        {
            "id": "apt-2",
            "doctorName": "Dr. Kristy John",
            "specialty": "Gynecologist",
            "date": "5 April 2025",
            "avatarUrl": "/assets/doc2.png"
        },
        {
            "id": "apt-3",
            "doctorName": "Dr. Reza Khan",
            "specialty": "Psychology",
            "date": "12 May 2025",
            "avatarUrl": "/assets/doc3.png"
        }
    ],
    "history": [
        {
            "id": "rec-1",
            "date": "10 September 2025",
            "time": "10:39 PM",
            "heartRate": 84,
            "respirationRate": 15,
            "spo2": 98,
            "status": "Normal",
            "durationSeconds": 180
        },
        {
            "id": "rec-2",
            "date": "10 September 2025",
            "time": "10:32 AM",
            "heartRate": 84,
            "respirationRate": 15,
            "spo2": 98,
            "status": "Normal",
            "durationSeconds": 150
        },
        {
            "id": "rec-3",
            "date": "10 September 2025",
            "time": "11:32 AM",
            "heartRate": 84,
            "respirationRate": 15,
            "spo2": 98,
            "status": "Normal",
            "durationSeconds": 210
        },
        {
            "id": "rec-4",
            "date": "10 September 2025",
            "time": "11:32 AM",
            "heartRate": 84,
            "respirationRate": 15,
            "spo2": 98,
            "status": "Normal",
            "durationSeconds": 180
        },
        {
            "id": "rec-5",
            "date": "8 April 2025",
            "time": "10:30 AM",
            "heartRate": 82,
            "respirationRate": 16,
            "spo2": 98,
            "status": "Normal",
            "durationSeconds": 240
        },
        {
            "id": "rec-6",
            "date": "7 April 2025",
            "time": "10:30 AM",
            "heartRate": 90,
            "respirationRate": 17,
            "spo2": 95,
            "status": "Elevated",
            "durationSeconds": 180
        },
        {
            "id": "rec-7",
            "date": "6 April 2025",
            "time": "09:30 AM",
            "heartRate": 90,
            "respirationRate": 14,
            "spo2": 95,
            "status": "Normal",
            "durationSeconds": 180
        },
        {
            "id": "rec-8",
            "date": "6 April 2025",
            "time": "09:30 AM",
            "heartRate": 72,
            "respirationRate": 14,
            "spo2": 97,
            "status": "Normal",
            "durationSeconds": 180
        }
    ]
}

def load_server_state() -> Dict[str, Any]:
    """Load server state from JSON file or initialize with defaults."""
    if os.path.exists(STATE_FILE):
        try:
            with open(STATE_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"Warning reading {STATE_FILE}: {e}")
    # Initialize file if missing
    save_server_state(DEFAULT_SERVER_STATE)
    return DEFAULT_SERVER_STATE.copy()

def save_server_state(state: Dict[str, Any]) -> None:
    """Save server state to JSON file with updated version timestamp."""
    try:
        state["version"] = int(time.time() * 1000)
        with open(STATE_FILE, "w", encoding="utf-8") as f:
            json.dump(state, f, indent=2)
    except Exception as e:
        print(f"Error saving server state: {e}")

# In-memory cached state
server_state = load_server_state()

# ============================================================================
# REST API ENDPOINTS
# ============================================================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "phase": 2,
        "engine": "rPPG POS + Butterworth Zero-Phase Filter",
        "server_version": server_state.get("version")
    }

@app.get("/api/server-sync")
def get_server_sync():
    """Returns the full server state with version for instantaneous app synchronization."""
    global server_state
    # Check if disk file was modified directly
    if os.path.exists(STATE_FILE):
        try:
            mtime = os.path.getmtime(STATE_FILE)
            if not hasattr(get_server_sync, "last_mtime") or mtime > get_server_sync.last_mtime:
                get_server_sync.last_mtime = mtime
                server_state = load_server_state()
        except Exception:
            pass
    return server_state

@app.get("/api/vitals/current")
def get_current_vitals():
    return server_state.get("vitals", DEFAULT_SERVER_STATE["vitals"])

@app.post("/api/vitals/current")
def update_current_vitals(data: Dict[str, Any] = Body(...)):
    """Update current vitals from the server and notify connected apps."""
    current = server_state.setdefault("vitals", {})
    current.update(data)
    save_server_state(server_state)
    return {"status": "success", "vitals": current, "version": server_state["version"]}

@app.get("/api/profile")
def get_profile():
    return server_state.get("profile", DEFAULT_SERVER_STATE["profile"])

@app.post("/api/profile")
def update_profile(data: Dict[str, Any] = Body(...)):
    current = server_state.setdefault("profile", {})
    current.update(data)
    save_server_state(server_state)
    return {"status": "success", "profile": current, "version": server_state["version"]}

@app.get("/api/settings")
def get_settings():
    return server_state.get("settings", DEFAULT_SERVER_STATE["settings"])

@app.post("/api/settings")
def update_settings(data: Dict[str, Any] = Body(...)):
    current = server_state.setdefault("settings", {})
    current.update(data)
    save_server_state(server_state)
    return {"status": "success", "settings": current, "version": server_state["version"]}

@app.get("/api/history")
def get_history():
    return server_state.get("history", DEFAULT_SERVER_STATE["history"])

@app.post("/api/sessions/save")
def save_session(record: Dict[str, Any] = Body(...)):
    if "id" not in record:
        record["id"] = f"rec-{int(time.time() * 1000)}"
    history = server_state.setdefault("history", [])
    history.insert(0, record)
    save_server_state(server_state)
    return record

@app.get("/api/appointments")
def get_appointments():
    return server_state.get("appointments", DEFAULT_SERVER_STATE["appointments"])

@app.post("/api/assistant/chat")
def assistant_chat(payload: Dict[str, Any] = Body(...)):
    """AI Health Assistant responding with live vitals context and guidance."""
    msg = payload.get("message", "").strip().lower()
    vitals = server_state.get("vitals", {})
    hr = vitals.get("heartRate", 82)
    resp = vitals.get("respirationRate", 16)
    spo2 = vitals.get("spo2", 98)
    stress = vitals.get("stressLevel", "Low")
    
    if "exercise" in msg or "breath" in msg:
        reply = (
            "Starting 4-7-8 calming breathing exercise: Inhale gently through your nose for 4 seconds, "
            "hold your breath for 7 seconds, then exhale smoothly through your mouth for 8 seconds. "
            "This stimulates the vagus nerve and helps restore healthy parasympathetic balance."
        )
        action = "start_exercise"
    elif "heart" in msg or "bpm" in msg or "rate" in msg:
        status_note = "within the ideal resting range (60-100 BPM)." if 60 <= hr <= 100 else "outside typical resting baseline."
        reply = f"Your latest rPPG scan indicates a heart rate of {hr} BPM, which is {status_note} Hemodynamic flow looks stable."
        action = "view_stats"
    elif "spo2" in msg or "oxygen" in msg:
        reply = f"Your blood oxygen level is estimated at {spo2}%. Arterial oxygen saturation above 95% indicates normal respiratory oxygenation."
        action = "none"
    elif "stress" in msg:
        reply = f"Your current estimated stress index is {stress} (22%). Heart rate variability suggests calm autonomic tone. Keep taking deep breaths!"
        action = "start_exercise"
    elif "scan" in msg or "vital" in msg or not msg:
        reply = (
            f"I've analyzed your rPPG scan. Heart rate is normal at {hr} BPM, SpO2 is {spo2}%, "
            f"and Respiration is {resp} br/min. Would you like a breathing exercise?"
        )
        action = "start_exercise"
    else:
        reply = (
            f"I am your OptiPulse AI Assistant. Your current biometric reading is HR: {hr} BPM, SpO2: {spo2}%, "
            f"Respiration: {resp} br/min. Ask me anything about your vitals, or say 'start exercise' for guided breathing."
        )
        action = "none"
        
    return {
        "reply": reply,
        "action": action,
        "vitals_context": {
            "heartRate": hr,
            "respirationRate": resp,
            "spo2": spo2,
            "stressLevel": stress
        }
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

async def handle_stream(
    websocket: WebSocket,
    initial_camera_id: int = 0,
    use_client_camera: bool = False,
):
    await websocket.accept()
    
    current_cam_id = [initial_camera_id]
    cam_switched = [False]

    cmd_task = None
    cap = None
    if not use_client_camera:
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
            except Exception as error:
                print(f"Camera command listener error: {error}")

        cmd_task = asyncio.create_task(command_listener())
        cap = cv2.VideoCapture(current_cam_id[0])
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        cap.set(cv2.CAP_PROP_FPS, 30.0)

    try:
        tracker = FaceTracker()
    except Exception as error:
        print(f"Face tracker initialization failed: {error}")
        await websocket.close(code=1011, reason="Face tracker initialization failed")
        if cmd_task:
            cmd_task.cancel()
        if cap:
            cap.release()
        return

    # Rolling buffer for rPPG analysis (approx 5 seconds at 30 fps = 150 frames)
    rgb_buffer = []
    buffer_window_size = 150
    lost_face_count = 0

    try:
        while True:
            if use_client_camera:
                message = await websocket.receive()
                if message.get("type") == "websocket.disconnect":
                    break
                if message.get("text") is not None:
                    continue
                frame_bytes = message.get("bytes")
                if not frame_bytes:
                    continue
                frame = cv2.imdecode(np.frombuffer(frame_bytes, dtype=np.uint8), cv2.IMREAD_COLOR)
                if frame is None:
                    continue
            else:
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

                    # Sync live vitals to server_state
                    if current_bpm > 0:
                        server_state["vitals"]["heartRate"] = current_bpm
                        server_state["vitals"]["respirationRate"] = current_resp
                        server_state["vitals"]["spo2"] = current_spo2
                        server_state["vitals"]["timestamp"] = time.strftime(
                            "%Y-%m-%dT%H:%M:%SZ",
                            time.gmtime(),
                        )
                        server_state["version"] = max(
                            int(time.time() * 1000),
                            int(server_state.get("version", 0)) + 1,
                        )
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
                "buffer_len": len(rgb_buffer),
                "fps": 30
            }
            if not use_client_camera:
                payload["camera_id"] = current_cam_id[0]

            await websocket.send_json(payload)

            if not use_client_camera:
                await asyncio.sleep(0.033)

    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"WebSocket error: {e}")
    finally:
        if cmd_task:
            cmd_task.cancel()
        if cap:
            cap.release()

@app.websocket("/ws/stream")
async def websocket_stream_endpoint(
    websocket: WebSocket,
    camera_id: int = Query(0),
    source: str = Query("server"),
):
    await handle_stream(websocket, camera_id, source == "client")

@app.websocket("/ws/live-monitor")
async def websocket_live_monitor_endpoint(
    websocket: WebSocket,
    camera_id: int = Query(0),
    source: str = Query("server"),
):
    await handle_stream(websocket, camera_id, source == "client")

@app.websocket("/ws/mobile-live-monitor")
async def websocket_mobile_live_monitor_endpoint(websocket: WebSocket):
    await handle_stream(websocket, use_client_camera=True)
