import os
from playwright.sync_api import sync_playwright

html_content = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>OptiPulse: End-to-End Contactless Vital Sign Monitoring System Documentation</title>
<style>
  @page {
    size: A4;
    margin: 18mm 14mm 18mm 14mm;
    @bottom-right {
      content: counter(page);
      font-size: 9pt;
      font-family: 'Segoe UI', system-ui, sans-serif;
      color: #64748b;
    }
    @bottom-left {
      content: "OptiPulse Technical Whitepaper & Architectural Specification";
      font-size: 8pt;
      font-family: 'Segoe UI', system-ui, sans-serif;
      color: #94a3b8;
    }
  }

  body {
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
    color: #1e293b;
    line-height: 1.55;
    font-size: 9.5pt;
    background-color: #ffffff;
    margin: 0;
    padding: 0;
  }

  /* Cover Page */
  .cover-page {
    page-break-after: always;
    height: 92vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 30px 10px;
    box-sizing: border-box;
  }

  .cover-header {
    border-bottom: 3px solid #007aff;
    padding-bottom: 25px;
  }

  .brand-badge {
    display: inline-block;
    background: linear-gradient(135deg, #007aff, #00d4ff);
    color: white;
    font-size: 9pt;
    font-weight: 700;
    padding: 4px 12px;
    border-radius: 20px;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 12px;
  }

  .cover-title {
    font-size: 30pt;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.15;
    margin: 0 0 10px 0;
    letter-spacing: -0.5px;
  }

  .cover-subtitle {
    font-size: 13pt;
    color: #475569;
    font-weight: 400;
    line-height: 1.4;
    margin: 0;
  }

  .cover-meta {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 20px;
    margin: 30px 0;
  }

  .meta-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
  }

  .meta-item {
    font-size: 9.5pt;
  }

  .meta-label {
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    font-size: 7.5pt;
    letter-spacing: 0.5px;
  }

  .meta-value {
    font-weight: 600;
    color: #0f172a;
    margin-top: 3px;
  }

  .cover-footer {
    border-top: 1px solid #e2e8f0;
    padding-top: 15px;
    font-size: 8pt;
    color: #64748b;
    display: flex;
    justify-content: space-between;
  }

  /* Headings */
  h1 {
    font-size: 18pt;
    font-weight: 800;
    color: #0f172a;
    margin-top: 28px;
    margin-bottom: 12px;
    padding-bottom: 6px;
    border-bottom: 2px solid #e2e8f0;
    page-break-after: avoid;
    letter-spacing: -0.3px;
  }

  h2 {
    font-size: 13pt;
    font-weight: 700;
    color: #1e293b;
    margin-top: 20px;
    margin-bottom: 8px;
    page-break-after: avoid;
    display: flex;
    align-items: center;
  }

  h2::before {
    content: "";
    display: inline-block;
    width: 4px;
    height: 14px;
    background: #007aff;
    margin-right: 8px;
    border-radius: 2px;
  }

  h3 {
    font-size: 10.5pt;
    font-weight: 700;
    color: #334155;
    margin-top: 14px;
    margin-bottom: 6px;
    page-break-after: avoid;
  }

  p {
    margin: 0 0 10px 0;
    color: #334155;
    text-align: justify;
  }

  ul, ol {
    margin: 0 0 12px 0;
    padding-left: 20px;
    color: #334155;
  }

  li {
    margin-bottom: 4px;
  }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 14px 0;
    font-size: 8.5pt;
    page-break-inside: avoid;
  }

  th {
    background: #f1f5f9;
    color: #0f172a;
    font-weight: 700;
    text-align: left;
    padding: 8px 10px;
    border-top: 1px solid #cbd5e1;
    border-bottom: 2px solid #94a3b8;
  }

  td {
    padding: 7px 10px;
    border-bottom: 1px solid #e2e8f0;
    vertical-align: top;
  }

  tr:nth-child(even) td {
    background: #f8fafc;
  }

  /* Cards & Callouts */
  .callout {
    background: #f0f7ff;
    border-left: 4px solid #007aff;
    padding: 10px 14px;
    margin: 12px 0;
    border-radius: 0 8px 8px 0;
    font-size: 9pt;
  }

  .callout-warning {
    background: #fffbeb;
    border-left: 4px solid #f59e0b;
    padding: 10px 14px;
    margin: 12px 0;
    border-radius: 0 8px 8px 0;
    font-size: 8.5pt;
  }

  .callout-title {
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 3px;
  }

  /* Code & Syntax */
  code {
    font-family: 'Consolas', 'Courier New', monospace;
    background: #f1f5f9;
    color: #0f172a;
    padding: 1px 4px;
    border-radius: 4px;
    font-size: 8.5pt;
  }

  pre {
    background: #0f172a;
    color: #f8fafc;
    padding: 12px 14px;
    border-radius: 8px;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 8pt;
    line-height: 1.45;
    overflow-x: auto;
    margin: 12px 0;
    page-break-inside: avoid;
  }

  .diagram-box {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 12px;
    margin: 14px 0;
    font-family: 'Consolas', monospace;
    font-size: 8pt;
    line-height: 1.35;
    color: #0f172a;
    page-break-inside: avoid;
    white-space: pre;
    overflow-x: hidden;
  }

  .badge {
    display: inline-block;
    padding: 2px 7px;
    border-radius: 10px;
    font-size: 7.5pt;
    font-weight: 700;
    text-transform: uppercase;
  }

  .badge-core { background: #e0f2fe; color: #0369a1; }
  .badge-backend { background: #dcfce7; color: #15803d; }
  .badge-frontend { background: #fef3c7; color: #b45309; }
  .badge-native { background: #f3e8ff; color: #6b21a8; }

  .page-break {
    page-break-after: always;
  }
</style>
</head>
<body>

<!-- COVER PAGE -->
<div class="cover-page">
  <div class="cover-header">
    <div class="brand-badge">Comprehensive Architectural Specification</div>
    <h1 class="cover-title">OptiPulse</h1>
    <p class="cover-subtitle">End-to-End Contactless Vital Sign Monitoring via Remote Photoplethysmography (rPPG), Digital Signal Processing, Deep Learning, and Cross-Platform Full-Stack Architecture</p>
  </div>

  <div class="cover-meta">
    <div class="meta-grid">
      <div class="meta-item">
        <div class="meta-label">Target Physiological Metrics</div>
        <div class="meta-value">Heart Rate (HR), Respiration (RR), SpO₂, HRV, Stress</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Core Pipeline Technologies</div>
        <div class="meta-value">OpenCV, MediaPipe FaceMesh, POS, CHROM, SciPy DSP</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Backend Architecture</div>
        <div class="meta-value">FastAPI, Bi-directional WebSockets, Celery, Redis</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Client Platforms</div>
        <div class="meta-value">Web (React 18 + Vite), Mobile (Capacitor), Desktop (Tauri v2)</div>
      </div>
    </div>
  </div>

  <div class="callout-warning">
    <div class="callout-title">⚠️ Research & Development Disclaimer</div>
    OptiPulse is an open-source research and engineering prototype. It is not an FDA-approved or CE-certified medical device and must not be used for primary diagnostic, surgical, or emergency clinical decisions.
  </div>

  <div class="cover-footer">
    <span>OptiPulse Architecture & Engineering Group</span>
    <span>Document Version 1.0 • Complete System Dossier</span>
  </div>
</div>

<!-- SECTION 1: EXECUTIVE SUMMARY & CORE PRINCIPLE -->
<h1>1. Executive Summary & Science of rPPG</h1>

<h2>1.1 Project Mission & Problem Statement</h2>
<p>
Traditional healthcare and telehealth services rely heavily on physical diagnostic hardware (such as pulse oximeters, blood pressure cuffs, and ECG chest straps) to track physiological vital signs. These wearable sensors introduce logistical barriers, high hardware costs, sterilization challenges, and patient discomfort.
</p>
<p>
<strong>OptiPulse</strong> eliminates wearable hardware constraints by performing <strong>Remote Photoplethysmography (rPPG)</strong> using standard, ubiquitous RGB cameras (such as integrated laptop webcams, smartphone cameras, or external USB sensors). It extracts clinical-grade physiological signals without physical contact, transmitting real-time biometric telemetry to a unified cross-platform telehealth dashboard.
</p>

<h2>1.2 Physiological & Optical Principle</h2>
<p>
The human circulatory system operates via rhythmic ventricular cardiac contractions that propagate blood volume pulses through the arterial tree down into the sub-dermal capillary beds.
</p>
<ul>
  <li><strong>Hemoglobin Light Absorption:</strong> Oxygenated and deoxygenated hemoglobin exhibit characteristic absorption spectra across the visible light band (notably green light at ~520–580 nm and red light at ~660 nm).</li>
  <li><strong>Micro-Capillary Volumetric Variations:</strong> With each heartbeat, capillary volume expands, increasing light absorption and decreasing the intensity of reflected light scattered back into the camera.</li>
  <li><strong>Sub-Visual Signal Extraction:</strong> Although these micro-blushes are imperceptible to human observers, computer vision algorithms tracking regions of interest (ROI) can capture these cyclic variations across a sequence of 30 FPS RGB frames.</li>
</ul>

<div class="diagram-box">
[Webcam Stream @ 30 FPS] ──▶ [MediaPipe Face Mesh] ──▶ [Forehead & Cheek ROI Isolation]
                                                                   │
[FFT Spectral Peak: HR/RR] ◀── [SciPy Butterworth Bandpass] ◀── [POS/CHROM Plane Projection]
          │
          ▼
[FastAPI Asynchronous Backend] ──▶ [Bi-directional WebSockets] ──▶ [React 60 FPS Canvas Dashboard]
</div>

<div class="page-break"></div>

<!-- SECTION 2: COMPUTER VISION & DSP PIPELINE -->
<h1>2. Computer Vision & Signal Processing Engine</h1>

<p>
The core computer vision and signal processing pipeline is located in <code>Implementation/implementation/core/</code>. It converts raw camera sensor inputs into smooth, noise-filtered physiological waveforms.
</p>

<h2>2.1 Video Ingestion & Frame Rate Locking (<code>core/ingestion.py</code>)</h2>
<p>
Video frames are acquired using OpenCV (<code>cv2.VideoCapture</code>). Accurate rPPG frequency extraction requires a constant temporal sampling frequency:
</p>
<ul>
  <li>Resolution is constrained to <strong>640×480</strong> pixels to balance frame processing throughput and spatial resolution.</li>
  <li>The sampling frequency is locked to <strong>30.0 FPS</strong> (Nyquist frequency $f_{Nyquist} = 15.0\text{ Hz}$), giving ample headroom to measure heart rates up to 200 BPM (~3.33 Hz).</li>
  <li>Frames are converted from OpenCV default BGR space into RGB space.</li>
</ul>

<h2>2.2 Facial Landmark Tracking & ROI Isolation (<code>core/mediapipe_tracker.py</code>)</h2>
<p>
To prevent motion artifacts caused by head movement, talking, or blinking, the pipeline employs Google's <strong>MediaPipe Face Mesh</strong>, generating 468 3D landmarks in real time.
</p>
<p>
The system isolates specific polygon masks over three stable dermal areas with rich capillary density:
</p>
<ul>
  <li><strong>Forehead ROI:</strong> Landmark indices <code>[10, 109, 9, 338]</code></li>
  <li><strong>Left Upper Cheek ROI:</strong> Landmark indices <code>[117, 118, 100, 119]</code></li>
  <li><strong>Right Upper Cheek ROI:</strong> Landmark indices <code>[346, 347, 329, 348]</code></li>
</ul>
<p>
Non-skin pixels (hair, eyes, background) are masked out with <code>cv2.fillPoly</code>. The spatial RGB mean is computed over all active skin pixels $P$:
</p>
<p style="text-align: center; font-weight: bold; font-family: monospace;">
  R(t) = (1/|P|) ∑ p_r, &nbsp;&nbsp; G(t) = (1/|P|) ∑ p_g, &nbsp;&nbsp; B(t) = (1/|P|) ∑ p_b
</p>

<h2>2.3 Color Space Transformations: POS & CHROM (<code>core/algorithms.py</code>)</h2>
<p>
Raw RGB signals contain strong specular reflections and ambient lighting noise. OptiPulse implements two mathematical projection methods:
</p>

<h3>1. Plane-Orthogonal-to-Skin (POS) Algorithm (Wang et al., 2017)</h3>
<p>
POS projects normalized RGB channels onto two orthogonal directions on a plane orthogonal to the skin tone vector, eliminating specular variations:
</p>
<ol>
  <li><strong>Temporal Normalization:</strong> Each channel is normalized by its running temporal mean:
    <code>r = R / μ_R, &nbsp; g = G / μ_G, &nbsp; b = B / μ_B</code></li>
  <li><strong>Spatial Projections:</strong>
    <br><code>S₁ = g - b</code>
    <br><code>S₂ = g + b - 2r</code>
  </li>
  <li><strong>Alpha Blending & BVP Signal:</strong>
    <br><code>α = σ(S₁) / σ(S₂)</code>
    <br><code>Pulse_POS = S₁ + α · S₂</code>
  </li>
</ol>

<h3>2. Chrominance-Based (CHROM) Method (de Haan & Jeanne, 2013)</h3>
<p>
CHROM uses standardized color-difference signals to remove motion artifacts:
</p>
<p style="text-align: center; font-family: monospace;">
  X = 3r - 2g, &nbsp;&nbsp; Y = 1.5r + g - 1.5b, &nbsp;&nbsp; α = σ(X) / σ(Y), &nbsp;&nbsp; Pulse_CHROM = X - α · Y
</p>

<h2>2.4 Zero-Phase Digital Bandpass Filtering (<code>core/filters.py</code>)</h2>
<p>
Human resting and elevated heart rates range between 45 and 200 BPM, corresponding to <strong>0.75 Hz to 3.3 Hz</strong>.
</p>
<ul>
  <li>A 4th-order Butterworth bandpass filter is synthesized via <code>scipy.signal.butter</code>.</li>
  <li>The filter is executed with <code>scipy.signal.filtfilt</code> (forward-backward filtering). This yields <strong>zero phase lag</strong>, ensuring that peak systolic crests are mathematically preserved without time distortion.</li>
</ul>

<h2>2.5 Parameter Estimation: HR, RR, and SpO₂</h2>
<ul>
  <li><strong>Heart Rate (BPM):</strong> A rolling temporal buffer of 150 frames (~5 seconds) is detrended and transformed via a zero-padded 1024-point Fast Fourier Transform (<code>np.fft.rfft</code>). The peak spectral frequency $f_{peak}$ in the 0.75–3.3 Hz band determines heart rate: <code>BPM = round(f_peak * 60)</code>.</li>
  <li><strong>Respiration Rate (RPM):</strong> Extracted from low-frequency baseline modulation (0.15–0.50 Hz / 9–30 breaths/min).</li>
  <li><strong>Blood Oxygenation (SpO₂):</strong> Computed via the experimental AC/DC ratio-of-ratios method comparing normalized red and blue pulsatile components.</li>
</ul>

<div class="page-break"></div>

<!-- SECTION 3: BACKEND ARCHITECTURE -->
<h1>3. Backend Architecture & Microservices</h1>

<p>
The backend microservice is implemented in Python using <strong>FastAPI</strong>, asynchronous WebSockets, and <strong>Celery/Redis</strong> (located in <code>Implementation/implementation/backend/</code>).
</p>

<h2>3.1 System Topology</h2>
<table>
  <thead>
    <tr>
      <th style="width: 25%;">Component</th>
      <th style="width: 25%;">Technology</th>
      <th style="width: 50%;">Operational Responsibility</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Application Server</strong></td>
      <td>FastAPI + Uvicorn</td>
      <td>Non-blocking ASGI framework handling REST queries, CORS middleware, and WebSocket connections.</td>
    </tr>
    <tr>
      <td><strong>Live Telemetry Stream</strong></td>
      <td>WebSocket (asyncio)</td>
      <td>Bi-directional 30 FPS stream delivering encoded JPEG video frames and parsed biometric telemetry to clients.</td>
    </tr>
    <tr>
      <td><strong>Hardware Ingestion</strong></td>
      <td>OpenCV Multi-Cam</td>
      <td>Dynamically polls and opens connected hardware webcams (indices 0 to 4).</td>
    </tr>
    <tr>
      <td><strong>Task Queue & Worker</strong></td>
      <td>Celery + Redis</td>
      <td>Asynchronous background processing for long-form video batch encoding, dataset curation, and model training.</td>
    </tr>
  </tbody>
</table>

<h2>3.2 Key Endpoints & Telemetry Payload Structure</h2>
<ul>
  <li><code>GET /health</code>: Returns engine status and active algorithmic pipeline state.</li>
  <li><code>GET /api/cameras</code>: Iterates through hardware camera devices, returning available camera sources.</li>
  <li><code>WebSocket /ws/live-monitor</code>: Establishes a low-latency full-duplex session.</li>
</ul>

<p>The backend emits synchronized JSON telemetry payloads to the client every ~33 milliseconds:</p>
<pre>{
  "image": "/9j/4AAQSkZJRgABAQ...", // Base64 encoded JPEG with ROI overlays
  "face_detected": true,            // FaceMesh tracking lock indicator
  "bpm": 74,                        // Extracted Heart Rate in Beats Per Minute
  "heartRate": 74,                  // Standardized telemetry alias
  "respiration": 16,                // Breaths per minute
  "respirationRate": 16,            // Standardized telemetry alias
  "spo2": 98,                       // Estimated blood oxygen percentage
  "signal_point": 0.0412,           // Instantaneous BVP wave amplitude
  "waveform": [-0.12, 0.45, 0.88],  // Normalized 60-point recent waveform history
  "camera_id": 0,                   // Currently active camera index
  "buffer_len": 150,                // Frames loaded in temporal sliding window
  "fps": 30                         // Acquisition framerate
}</pre>

<h2>3.3 Dynamic Hardware Switching</h2>
<p>
While live streaming, an asynchronous listener coroutine (<code>command_listener</code>) monitors incoming socket messages. When the client transmits <code>{"action": "switch_camera", "camera_id": 1}</code>, the backend releases the active camera capture device, reallocates the chosen sensor, clears historical frame buffers, and resumes processing without dropping the WebSocket connection.
</p>

<div class="page-break"></div>

<!-- SECTION 4: FRONTEND ARCHITECTURE & MULTI-PLATFORM -->
<h1>4. Frontend Architecture & Multi-Platform Ecosystem</h1>

<p>
The presentation tier is located in <code>Implementation/implementation/frontend/</code>. It is engineered with <strong>React 18</strong>, <strong>TypeScript</strong>, <strong>Vite</strong>, and <strong>Tailwind CSS</strong>, utilizing native bridges to support Web, Mobile, and Desktop simultaneously.
</p>

<h2>4.1 Multi-Platform Bridge (<code>src/services/platform.ts</code>)</h2>
<p>
The application compiles from a single unified codebase to four production runtime targets:
</p>
<div class="diagram-box">
                      ┌────────────────────────────────────────┐
                      │    OptiPulse Web App (React + Vite)   │
                      │    src/services/platform.ts Bridge     │
                      └──────────────────┬─────────────────────┘
                                         │
        ┌────────────────────────────────┼────────────────────────────────┐
        ▼                                ▼                                ▼
  ┌───────────┐                 ┌──────────────────┐             ┌────────────────┐
  │  Web App  │                 │ Mobile (Capacitor│             │ Desktop (Tauri │
  │ (Browser) │                 │  Android & iOS)  │             │   v2 Windows)  │
  └───────────┘                 └──────────────────┘             └────────────────┘
</div>

<ul>
  <li><strong>Web:</strong> Executed in desktop and mobile browsers with relative asset linking (<code>base: './'</code>).</li>
  <li><strong>Mobile (Android & iOS via Capacitor 8):</strong> Uses native WebViews with custom platform integrations. Android status bar styles and hardware back-button listeners are configured via <code>@capacitor/app</code>. Android permissions for <code>CAMERA</code> and <code>RECORD_AUDIO</code> are pre-configured in <code>AndroidManifest.xml</code>.</li>
  <li><strong>Windows Desktop (Tauri v2 in Rust):</strong> Uses native Microsoft Edge WebView2 bindings for a lightweight, standalone Windows executable (<code>.exe</code>) with low memory usage.</li>
  <li><strong>Dynamic API Discovery:</strong> The platform bridge resolves backend hosts based on the environment:
    <ul>
      <li>Web / Desktop: <code>http://localhost:8000</code></li>
      <li>Android Emulator: <code>http://10.0.2.2:8000</code></li>
      <li>Physical Mobile Device: Reads local Wi-Fi endpoints via <code>VITE_API_URL</code> or <code>localStorage</code>.</li>
    </ul>
  </li>
</ul>

<h2>4.2 High-Performance 60 FPS Waveform Canvas (<code>LiveWaveform.tsx</code>)</h2>
<p>
High-frequency physiological pulse waveforms place heavy rendering loads on standard DOM/SVG chart libraries. OptiPulse solves this using an optimized <strong>HTML5 Canvas</strong> element managed via <code>requestAnimationFrame</code>:
</p>
<ul>
  <li>Maintains a rolling ring buffer of coordinate points matching the canvas pixel width.</li>
  <li>Implements dynamic min/max amplitude auto-scaling to prevent wave clipping during subject movement.</li>
  <li>Renders anti-aliased curves with vertical linear gradient fills under the pulse wave.</li>
  <li>Reverts smoothly to a centered, dashed baseline when a face is lost or tracking is paused.</li>
</ul>

<h2>4.3 Complete Page & Route Directory</h2>
<table>
  <thead>
    <tr>
      <th style="width: 20%;">Page View</th>
      <th style="width: 30%;">File Path</th>
      <th style="width: 50%;">Functional Highlights</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Home</strong></td>
      <td><code>src/pages/HomePage.tsx</code></td>
      <td>Product landing page with performance trust badges and embedded <code>HeroVideoShowcase</code> showing an animated rPPG preview.</td>
    </tr>
    <tr>
      <td><strong>Dashboard</strong></td>
      <td><code>src/pages/DashboardPage.tsx</code></td>
      <td>Telehealth overview with 6 real-time vital cards (HR, RR, SpO₂, Blood Pressure, Stress, Temperature), appointments, and mini calendar.</td>
    </tr>
    <tr>
      <td><strong>Live Monitor</strong></td>
      <td><code>src/pages/LiveMonitorPage.tsx</code></td>
      <td>Contactless scanning view: mirrors live camera feed, draws MediaPipe ROI tracking contours, includes camera switcher, and plots 60 FPS BVP waves.</td>
    </tr>
    <tr>
      <td><strong>Statistics</strong></td>
      <td><code>src/pages/StatisticsPage.tsx</code></td>
      <td>Time-series trend analysis across Day, Week, Month, and Year with interactive SVG graphs, tooltips, and report export actions.</td>
    </tr>
    <tr>
      <td><strong>History</strong></td>
      <td><code>src/pages/HistoryPage.tsx</code></td>
      <td>Searchable, filterable audit log of historical scan sessions with elevated status alerts and duration metrics.</td>
    </tr>
    <tr>
      <td><strong>Settings</strong></td>
      <td><code>src/pages/SettingsPage.tsx</code></td>
      <td>System preferences with toggles for Heart Rate, Respiration, SpO₂, and Stress monitoring.</td>
    </tr>
    <tr>
      <td><strong>Profile</strong></td>
      <td><code>src/pages/ProfilePage.tsx</code></td>
      <td>User profile management for demographics, physical attributes, and medical conditions.</td>
    </tr>
    <tr>
      <td><strong>Auth</strong></td>
      <td><code>src/pages/AuthPage.tsx</code></td>
      <td>Glassmorphic authentication view for user sign-in and account registration.</td>
    </tr>
  </tbody>
</table>

<div class="page-break"></div>

<!-- SECTION 5: COMPLETE MODULES AUDIT TABLE -->
<h1>5. Comprehensive Modules & Dependencies Audit</h1>

<p>
The following tables document all third-party libraries, internal modules, and native plugins used across the OptiPulse system.
</p>

<h2>5.1 Python Core & Backend Modules</h2>
<table>
  <thead>
    <tr>
      <th style="width: 25%;">Module / Package</th>
      <th style="width: 35%;">Where It Is Used</th>
      <th style="width: 40%;">Why It Is Used</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>opencv-python</code></td>
      <td><code>core/ingestion.py</code><br><code>backend/api.py</code></td>
      <td>Camera initialization, 30 FPS timing, BGR-to-RGB conversion, polygon masking, and JPEG base64 encoding.</td>
    </tr>
    <tr>
      <td><code>mediapipe</code></td>
      <td><code>core/mediapipe_tracker.py</code><br><code>backend/api.py</code></td>
      <td>Extracts 468 3D facial landmarks and anchors ROIs on forehead and cheeks in real time.</td>
    </tr>
    <tr>
      <td><code>numpy</code></td>
      <td><code>core/algorithms.py</code><br><code>core/signal_processing.py</code><br><code>backend/api.py</code></td>
      <td>Matrix projections for POS/CHROM, spatial averaging, and zero-padded Fast Fourier Transforms (FFT).</td>
    </tr>
    <tr>
      <td><code>scipy</code></td>
      <td><code>core/filters.py</code><br><code>core/signal_processing.py</code></td>
      <td>Butterworth filter coefficient generation and <code>filtfilt</code> forward-backward zero-phase filtering.</td>
    </tr>
    <tr>
      <td><code>fastapi</code> & <code>uvicorn</code></td>
      <td><code>backend/api.py</code></td>
      <td>High-speed asynchronous ASGI server serving REST endpoints and bi-directional WebSockets.</td>
    </tr>
    <tr>
      <td><code>celery</code> & <code>redis</code></td>
      <td><code>backend/worker.py</code></td>
      <td>Asynchronous task queue and message broker for offline video chunk batch processing.</td>
    </tr>
    <tr>
      <td><code>torch</code> & <code>torchvision</code></td>
      <td><code>models/physnet.py</code><br><code>models/inference.py</code></td>
      <td>PyTorch framework for 3D-CNN PhysNet spatio-temporal deep learning vital sign estimation.</td>
    </tr>
  </tbody>
</table>

<h2>5.2 Frontend JavaScript / TypeScript Libraries</h2>
<table>
  <thead>
    <tr>
      <th style="width: 25%;">Package</th>
      <th style="width: 35%;">Where It Is Used</th>
      <th style="width: 40%;">Why It Is Used</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>react</code> & <code>react-dom</code></td>
      <td>Entire <code>frontend/src/</code> tree</td>
      <td>Component lifecycle management, dynamic state, and reactive UI re-renders.</td>
    </tr>
    <tr>
      <td><code>vite</code></td>
      <td><code>vite.config.ts</code></td>
      <td>Fast dev server with Hot Module Replacement and production bundling with relative assets.</td>
    </tr>
    <tr>
      <td><code>tailwindcss</code></td>
      <td><code>tailwind.config.js</code><br>All component templates</td>
      <td>Utility-first CSS styling for glassmorphic cards, responsive grids, and transitions.</td>
    </tr>
    <tr>
      <td><code>chart.js</code> & <code>react-chartjs-2</code></td>
      <td><code>src/components/dashboard/VitalCard.tsx</code></td>
      <td>Historical metric charting, sparkline generation, and trend visualization.</td>
    </tr>
    <tr>
      <td><code>lucide-react</code></td>
      <td>All pages & navigation components</td>
      <td>Lightweight vector icons representing medical metrics, sensors, and UI controls.</td>
    </tr>
    <tr>
      <td><code>@mediapipe/tasks-vision</code></td>
      <td>Vision modules</td>
      <td>Client-side fallback capability for running FaceMesh inference directly in the browser via WebAssembly.</td>
    </tr>
  </tbody>
</table>

<h2>5.3 Cross-Platform & Native Bridge Modules</h2>
<table>
  <thead>
    <tr>
      <th style="width: 25%;">Plugin / Bridge</th>
      <th style="width: 35%;">Where It Is Used</th>
      <th style="width: 40%;">Why It Is Used</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>@capacitor/core</code></td>
      <td><code>src/services/platform.ts</code></td>
      <td>Core bridge detecting mobile runtimes and binding JavaScript to native operating system APIs.</td>
    </tr>
    <tr>
      <td><code>@capacitor/status-bar</code></td>
      <td><code>src/services/platform.ts</code></td>
      <td>Styles the native Android/iOS status bar with dark themes matching the app header.</td>
    </tr>
    <tr>
      <td><code>@capacitor/app</code></td>
      <td><code>src/services/platform.ts</code></td>
      <td>Intercepts hardware back-button presses on Android to step back through tabs before exiting.</td>
    </tr>
    <tr>
      <td><code>@capacitor/haptics</code></td>
      <td><code>src/services/platform.ts</code></td>
      <td>Triggers native mobile vibration motors for haptic feedback during UI actions.</td>
    </tr>
    <tr>
      <td><code>@tauri-apps/api</code></td>
      <td><code>frontend/src-tauri/</code></td>
      <td>Provides desktop windowing, OS lifecycle controls, and file access for the native Windows executable.</td>
    </tr>
  </tbody>
</table>

<div class="page-break"></div>

<!-- SECTION 6: INSTALLATION & OPERATIONAL MANUAL -->
<h1>6. Installation, Setup & Developer Manual</h1>

<h2>6.1 Prerequisites</h2>
<ul>
  <li>Python 3.10+ with CUDA toolkit (if running GPU-accelerated deep learning models)</li>
  <li>Node.js 18+ and npm</li>
  <li>Webcam or USB camera (minimum 720p @ 30 FPS recommended)</li>
  <li>For Android builds: Android Studio and Android SDK</li>
  <li>For Windows Desktop builds: Rust toolchain (<code>rustup</code>) and Visual Studio C++ Build Tools</li>
</ul>

<h2>6.2 Backend Installation & Execution</h2>
<pre># 1. Navigate to the implementation directory
cd Implementation/implementation

# 2. Activate virtual environment
# Windows:
venv\\Scripts\\activate
# Linux/macOS:
source venv/bin/activate

# 3. Install Python dependencies
pip install -r ../requirements.txt

# 4. Start the FastAPI WebSocket server
uvicorn backend.api:app --host 0.0.0.0 --port 8000 --reload</pre>
<p>
Once booted, the interactive Swagger documentation will be accessible at <code>http://localhost:8000/docs</code>.
</p>

<h2>6.3 Frontend Development & Build</h2>
<pre># 1. Navigate to the frontend directory
cd Implementation/implementation/frontend

# 2. Install Node dependencies
npm install

# 3. Launch Vite development server
npm run dev

# 4. Compile optimized production distribution
npm run build</pre>
<p>
The application dashboard will be live at <code>http://localhost:3000</code>.
</p>

<h2>6.4 Multi-Platform Deployment Commands</h2>
<table>
  <thead>
    <tr>
      <th style="width: 25%;">Target Platform</th>
      <th style="width: 35%;">Build Command</th>
      <th style="width: 40%;">Output Artifact</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Standard Web App</strong></td>
      <td><code>npm run build</code></td>
      <td>Static web bundle in <code>dist/</code> ready for any static web host or CDN.</td>
    </tr>
    <tr>
      <td><strong>Android Mobile</strong></td>
      <td><code>npm run mobile:build:android</code><br><code>npm run mobile:open:android</code></td>
      <td>Syncs assets to <code>android/</code> and opens Android Studio to build <code>.apk</code> / <code>.aab</code>.</td>
    </tr>
    <tr>
      <td><strong>iOS Mobile</strong></td>
      <td><code>npm run mobile:build:ios</code><br><code>npm run mobile:open:ios</code></td>
      <td>Syncs assets to <code>ios/</code> and opens Xcode to run on iOS Simulator or iPhone.</td>
    </tr>
    <tr>
      <td><strong>Windows Desktop (.exe)</strong></td>
      <td><code>npm run desktop:dev</code> (Dev)<br><code>npm run desktop:build</code> (Prod)</td>
      <td>Compiles native Windows installer/executable in <code>src-tauri/target/release/bundle/</code>.</td>
    </tr>
  </tbody>
</table>

<div style="margin-top: 40px; border-top: 1px solid #cbd5e1; padding-top: 15px; text-align: center; font-size: 8.5pt; color: #64748b;">
  <strong>OptiPulse Research & Development</strong> • End of Architectural Specification & Technical Dossier
</div>

</body>
</html>
"""

# Write HTML file
html_file_path = "OptiPulse_Complete_System_Documentation.html"
pdf_file_path = "OptiPulse_Complete_System_Documentation.pdf"

with open(html_file_path, "w", encoding="utf-8") as f:
    f.write(html_content)

print(f"HTML generated at: {html_file_path}")

# Launch Playwright with Edge channel to generate high-fidelity PDF
with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge", headless=True)
    page = browser.new_page()
    page.goto(f"file:///{os.path.abspath(html_file_path)}")
    page.pdf(
        path=pdf_file_path,
        format="A4",
        print_background=True,
        margin={"top": "0mm", "bottom": "0mm", "left": "0mm", "right": "0mm"}
    )
    browser.close()

print(f"PDF successfully compiled at: {pdf_file_path}")
