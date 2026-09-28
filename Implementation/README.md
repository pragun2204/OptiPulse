# OptiPulse: End-to-End Contactless Vital Sign Monitoring

> An open-source telehealth computer vision and signal-processing pipeline for extracting physiological signals from standard RGB video using Remote Photoplethysmography (rPPG).

---

## 📌 Project Overview

**OptiPulse** is an open-source telehealth computer vision and signal-processing pipeline designed to extract contactless physiological signals from standard RGB video streams using **Remote Photoplethysmography (rPPG)**.

By combining real-time facial landmark tracking, classical rPPG algorithms, digital signal processing, and a progressive transfer-learned **3D-CNN PhysNet architecture**, OptiPulse aims to provide accurate vital-sign estimation without requiring physical wearable sensors.

The system is designed around a production-oriented architecture with:

- Computer vision-based facial ROI tracking
- Classical rPPG signal extraction
- Deep learning-based physiological signal estimation
- Asynchronous FastAPI backend
- Celery and Redis background processing
- WebSocket-based real-time streaming
- React-based telehealth dashboard

> ⚠️ **Disclaimer:** OptiPulse is a research and development project. It is not a certified medical device and should not be used for medical diagnosis, treatment decisions, or emergency monitoring.

---

# 🚀 Key Features

## 🫀 Non-Contact Monitoring

OptiPulse captures subtle changes in facial skin color caused by blood volume variations using standard RGB cameras.

**Recommended camera requirements:**

- Minimum **30 FPS**
- Stable lighting conditions
- Visible facial region
- Minimal motion during measurement

---

## 📊 Multi-Parameter Extraction

OptiPulse is designed to estimate the following physiological parameters:

### ❤️ Heart Rate (HR)

Estimated from the dominant frequency of the extracted Blood Volume Pulse (BVP) signal.

### 🫁 Respiration Rate (RR)

Estimated using low-frequency physiological modulation and respiratory components extracted from the video signal.

### 📈 Heart Rate Variability (HRV)

Supported HRV metrics include:

- **SDNN**
- **RMSSD**

### 🩸 Blood Oxygen Saturation (SpO₂)

Experimental research-grade estimation using a **ratio-of-ratios approach**.

> ⚠️ SpO₂ estimation from consumer RGB cameras remains an active research problem and should not be considered clinically validated.

---

## 🌍 Skin Tone and Motion Robustness

The training roadmap includes datasets intended to improve robustness across:

- Diverse skin tones
- Different illumination conditions
- Moderate head rotation
- Facial movement
- Talking-related motion artifacts

The goal is to improve performance across **Fitzpatrick Skin Types I–VI**.

---

## ⚡ Production-Oriented Architecture

The system integrates:

- **FastAPI** for backend services
- **WebSockets** for real-time streaming
- **Celery** for asynchronous task processing
- **Redis** for message brokering and task coordination
- **React.js** for the client dashboard
- **PyTorch / ONNX** for deep learning inference

---

# 🏗️ System Architecture

```text
[ Video Acquisition ]
        │
        ▼
[ MediaPipe ROI Tracking ]
        │
        ▼
[ POS / CHROM Algorithms ]
        │
        ▼
[ Butterworth DSP Filtering ]
        │
        ▼
[ PhysNet 3D-CNN Inference ]
        │
        ▼
[ FastAPI + Celery + Redis ]
        │
        ▼
[ WebSockets ]
        │
        ▼
[ React Telehealth Dashboard ]
```

---

# 🔄 System Workflow

## 1️⃣ Video Acquisition

**File:** `core/ingestion.py`

The system captures RGB video frames from a webcam or compatible camera source.

Key responsibilities include:

- Webcam initialization
- Video frame acquisition
- Frame rate monitoring
- Exposure stabilization where supported
- White-balance stabilization where supported
- Video buffering for temporal inference

---

## 2️⃣ Face and ROI Tracking

**File:** `core/mediapipe_tracker.py`

MediaPipe Face Mesh is used to detect facial landmarks and dynamically identify stable regions of interest.

Target regions may include:

- Forehead
- Left cheek
- Right cheek

These areas are selected because they typically provide useful skin pixels for rPPG signal extraction.

---

## 3️⃣ Classical rPPG Signal Processing

**Files:**

```text
core/filters.py
core/algorithms.py
```

The pipeline applies classical Remote Photoplethysmography techniques including:

- POS
- CHROM

The extracted signals are processed using digital filtering techniques.

### Bandpass Filtering

A Butterworth bandpass filter is applied to isolate relevant physiological frequencies.

```text
0.75 Hz – 3.3 Hz
```

This approximately corresponds to a heart-rate range of:

```text
45 BPM – 198 BPM
```

---

## 4️⃣ Deep Learning Inference

**Files:**

```text
models/physnet.py
models/inference.py
```

The deep learning component processes spatial-temporal RGB video tensors using a 3D Convolutional Neural Network based on **PhysNet**.

The model is intended to learn:

- Spatial skin representations
- Temporal blood-volume variations
- Motion robustness
- Illumination invariance
- Physiological waveform characteristics

Supported inference formats may include:

```text
PyTorch (.pth)
ONNX (.onnx)
```

---

## 5️⃣ Asynchronous Backend Processing

**Files:**

```text
backend/api.py
backend/worker.py
```

The backend architecture supports asynchronous processing of incoming video chunks.

### Components

| Technology | Purpose |
|---|---|
| FastAPI | REST API and backend server |
| WebSockets | Real-time vital-sign streaming |
| Celery | Background task processing |
| Redis | Task broker and messaging |
| PyTorch / ONNX | Deep learning inference |

---

## 6️⃣ React Telehealth Dashboard

**Directory:**

```text
frontend/
```

The frontend is designed to provide a real-time monitoring interface.

Potential dashboard components include:

- Live camera preview
- Real-time BVP waveform
- Heart Rate display
- Respiration Rate display
- HRV metrics
- SpO₂ research estimate
- Signal quality indicator
- Measurement confidence score

---

# 📂 Project Folder Structure

```text
optipulse_project/
│
├── core/                       # Computer Vision & Signal Processing Engine
│   ├── __init__.py
│   ├── ingestion.py            # OpenCV webcam stream & frame-rate handling
│   ├── mediapipe_tracker.py    # Face Mesh & ROI isolation
│   ├── filters.py              # SciPy Butterworth filters
│   └── algorithms.py           # POS and CHROM algorithms
│
├── models/                     # Deep Learning Architecture & Inference
│   ├── __init__.py
│   ├── physnet.py              # PyTorch PhysNet architecture
│   └── inference.py            # PyTorch / ONNX inference pipeline
│
├── backend/                    # Backend Microservices & Task Queue
│   ├── __init__.py
│   ├── api.py                  # FastAPI & WebSocket endpoints
│   └── worker.py               # Celery background workers
│
├── frontend/                   # React.js client dashboard
├── weights/                    # Pre-trained / fine-tuned model weights
├── Dockerfile                  # Production container configuration
├── requirements.txt            # Python dependencies
└── README.md                   # Project documentation
```

---

# 📊 Fine-Tuning Roadmap and Dataset Strategy

OptiPulse follows a progressive transfer-learning strategy intended to improve robustness across synthetic and real-world rPPG conditions.

## Stage 1 — Synthetic Pre-Training

### Dataset

**SCAMPS Sample**

### Objective

Establish baseline learning for:

- Blood-volume pulse representations
- Skin-light interaction patterns
- Synthetic physiological waveform reconstruction

---

## Stage 2 — Motion Robustness

### Datasets

- UBFC-Phys
- PURE

### Objective

Improve robustness against:

- Head rotation
- Facial movement
- Motion artifacts
- Real-world lighting changes

---

## Stage 3 — Skin Tone and Illumination Robustness

### Dataset

**MMPD Preprocessed**

### Objective

Improve robustness across:

- Diverse skin tones
- Low-light environments
- Ambient lighting variation
- Fitzpatrick skin types, particularly underrepresented groups

---

## Stage 4 — Reference Sensor Alignment

### Dataset

**UBFC-rPPG**

### Objective

Improve alignment between predicted physiological waveforms and synchronized reference measurements.

Potential focus areas include:

- Pulse waveform reconstruction
- Heart-rate accuracy
- Temporal synchronization
- Physiological signal consistency

---

# 🏆 Target Performance Benchmarks

The following values represent **project targets and research goals**, not guaranteed clinical performance.

| Vital Parameter | Traditional POS/CHROM | Enterprise Solutions | OptiPulse Target |
|---|---:|---:|---:|
| Heart Rate MAE | 3.5–6.0 BPM | ~2.96 BPM | **0.8–1.2 BPM** |
| Respiration Rate MAE | 3.0–5.0 br/min | 1.5–2.5 br/min | **1.0–1.4 br/min** |
| HRV SDNN MAE | High variance | ~7–10 ms | **4.5–6.0 ms** |
| SpO₂ MAE | ≥3.0% | ~2.0–3.0% | **1.0–1.3% research target** |
| Dark Skin Robustness | Performance degradation | Calibrated systems | **Improved through MMPD fine-tuning** |
| Privacy | Varies | Often cloud/SDK based | **On-premise capable / Open Source** |

> ⚠️ Performance depends heavily on dataset quality, reference sensor synchronization, camera hardware, lighting, motion, demographic representation, and evaluation methodology.

---

# 🛠️ Installation and Local Setup

## 1. Clone and Initialize Virtual Environment

Navigate to the project directory:

```bash
cd optipulse_project
```

Create a virtual environment:

```bash
python -m venv venv
```

### Windows

```bash
venv\Scripts\activate
```

### macOS / Linux

```bash
source venv/bin/activate
```

---

## 2. Install Dependencies

Upgrade `pip`:

```bash
python -m pip install --upgrade pip
```

Install project dependencies:

```bash
pip install -r requirements.txt
```

---

# 📷 Run Phase 1: Video Ingestion Test

Verify your webcam connection and video ingestion pipeline:

```bash
python core/ingestion.py
```

This phase should verify:

- Webcam access
- Frame capture
- Frame-rate stability
- Basic video processing functionality

---

# 👤 Run Face and ROI Tracking

Test MediaPipe facial landmark detection:

```bash
python core/mediapipe_tracker.py
```

Expected functionality:

- Face detection
- Facial landmark tracking
- Forehead ROI detection
- Cheek ROI detection
- Real-time visualization

---

# 🧠 Run PhysNet Inference

Once trained weights are available:

```bash
python models/inference.py
```

Example model directory:

```text
weights/
├── physnet_stage1.pth
├── physnet_stage2.pth
├── physnet_stage3.pth
└── physnet_final.onnx
```

---

# ⚙️ Start Backend Server

Launch the FastAPI backend:

```bash
uvicorn backend.api:app --reload
```

The API server will typically be available at:

```text
http://127.0.0.1:8000
```

FastAPI interactive documentation:

```text
http://127.0.0.1:8000/docs
```

---

# 🔄 Start Celery Worker

Ensure Redis is running before starting the Celery worker.

Then run:

```bash
celery -A backend.worker worker --loglevel=info
```

---

# 🖥️ Launch React Frontend

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

---

# 🧪 Recommended Development Pipeline

```text
Phase 1
Video Acquisition
      ↓
Phase 2
Face Detection + ROI Extraction
      ↓
Phase 3
POS / CHROM Signal Extraction
      ↓
Phase 4
Butterworth Filtering + Peak Detection
      ↓
Phase 5
Baseline HR / RR / HRV Estimation
      ↓
Phase 6
PhysNet Integration
      ↓
Phase 7
Progressive Transfer Learning
      ↓
Phase 8
FastAPI + WebSocket Backend
      ↓
Phase 9
React Dashboard
      ↓
Phase 10
Docker Deployment + Evaluation
```

---

# 🔬 Core Technologies

## Computer Vision

- OpenCV
- MediaPipe
- NumPy

## Signal Processing

- SciPy
- Butterworth Filters
- POS Algorithm
- CHROM Algorithm
- FFT
- Peak Detection

## Deep Learning

- PyTorch
- PhysNet
- ONNX Runtime

## Backend

- FastAPI
- WebSockets
- Celery
- Redis

## Frontend

- React.js
- JavaScript / TypeScript
- Real-time WebSocket visualization

---

# 🔒 Privacy and Deployment Philosophy

OptiPulse is designed with privacy-conscious deployment in mind.

Potential deployment configurations include:

- Local processing
- On-premise inference
- Private hospital infrastructure
- Edge-device inference

Where possible, raw video should remain within the user's controlled environment and only derived physiological signals should be transmitted.

---

# ⚠️ Medical and Research Disclaimer

OptiPulse is an **experimental research project**.

The software:

- Is not FDA approved
- Is not CE certified
- Is not a replacement for medical-grade monitoring equipment
- Should not be used for diagnosis
- Should not be used for emergency monitoring
- Should not be used as the sole basis for treatment decisions

All reported performance targets must be independently validated using appropriate datasets, reference devices, demographic stratification, and statistically rigorous evaluation protocols.

---

# 🤝 Contributing

Contributions are welcome.

Potential contribution areas include:

- rPPG algorithms
- Signal processing improvements
- Dataset preprocessing
- PhysNet architecture optimization
- Skin-tone robustness
- Motion artifact mitigation
- Frontend visualization
- Backend scalability
- Docker deployment
- Benchmarking and evaluation

Please follow standard open-source contribution practices:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Add appropriate tests.
5. Submit a pull request.

---

# 🗺️ Future Roadmap

- [ ] Complete webcam ingestion pipeline
- [ ] Implement MediaPipe ROI extraction
- [ ] Implement POS algorithm
- [ ] Implement CHROM algorithm
- [ ] Add Butterworth filtering
- [ ] Add HR estimation
- [ ] Add RR estimation
- [ ] Add HRV metrics
- [ ] Integrate PhysNet
- [ ] Implement progressive transfer learning
- [ ] Add ONNX inference support
- [ ] Develop FastAPI backend
- [ ] Add WebSocket streaming
- [ ] Integrate Celery and Redis
- [ ] Build React dashboard
- [ ] Add real-time waveform visualization
- [ ] Add signal-quality estimation
- [ ] Add Docker deployment
- [ ] Perform cross-dataset evaluation
- [ ] Validate fairness across skin tones

---

# 📜 License

This project is intended to be released as an open-source research project.

Consider using an appropriate license such as:

```text
MIT License
```

or:

```text
Apache License 2.0
```

---

# ⭐ Project Vision

**OptiPulse aims to make physiological monitoring more accessible by exploring how commodity cameras, computer vision, signal processing, and deep learning can be combined to estimate vital signs without requiring traditional wearable sensors.**

The long-term objective is to build a transparent, reproducible, privacy-conscious research platform for advancing **contactless physiological monitoring and Remote Photoplethysmography (rPPG)**.