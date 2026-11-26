# OptiPulse Multi-Platform Guide: Web, Mobile (Android/iOS), & Desktop (Windows)

This document provides instructions for developing, building, and running **OptiPulse** across all target platforms:
- **Web Application** (Browsers / Hosted Web)
- **Mobile Applications** (Android & iOS via Capacitor)
- **Desktop Application** (Windows via Tauri v2)

The codebase uses a single unified React + TypeScript core with native WebViews and lightweight bridge APIs.

---

## 1. Architecture Overview

```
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
```

- **Static Deterministic Output:** Builds to `dist/` with relative asset linking (`base: './'`).
- **Platform Bridge:** `src/services/platform.ts` automatically detects the execution environment and adapts:
  - **Status Bar & Safe Areas:** Matches iOS/Android system bars.
  - **Hardware Back Button:** Android back button navigates internal tabs gracefully before exiting.
  - **API/WebSocket Discovery:** Probes localhost, Android emulator routing, and the configured Wi-Fi backend address; custom endpoints remain available as overrides.
  - **Haptic Feedback:** Seamlessly triggers native mobile haptics or browser vibration.

---

## 2. Quick Command Reference

Navigate to the frontend folder:
```bash
cd Implementation/implementation/frontend
```

### 🌐 1. Web Application
| Action | Command |
|---|---|
| Run dev server | `npm run dev` (or `npm run web:dev`) |
| Build for production | `npm run build` |
| Preview production build | `npm run preview` |

The web app is available at `http://localhost:3000`.

---

### OTA Frontend Updates (Capgo)

The Android and iOS apps use Capgo OTA updates for JavaScript, CSS, HTML, and other built web assets. The updater checks for updates when the app returns to the foreground and applies a downloaded update when the app next moves to the background.

1. Create a Capgo account and an app using the existing app ID `com.healthtech.optipulse`.
2. From this frontend folder, log in to the Capgo CLI and add the app:
   ```bash
   npx @capgo/cli@latest login YOUR_CAPGO_API_KEY
   npx @capgo/cli@latest app add OptiPulse
   ```
   Keep the API key private; do not commit it to source control.
3. Publish a frontend update to the `production` channel:
   ```bash
   npm run ota:publish
   ```
4. Install an updater-enabled native APK/IPA once. After that, publish compatible frontend changes through Capgo; users receive them without manually installing another package.

Updates to native code, Capacitor plugins, permissions, or native configuration still require a new APK/IPA. OTA bundles are executable app code, so publish only trusted builds and test updates before releasing them.

---

### 📱 2. Mobile Applications (Capacitor)

#### Android
For iterative development, start the backend with `Implementation/implementation/run-backend.bat`, then run this from the frontend folder:
```bash
npm run mobile:live
```
This launches the Android app against the Vite live-reload server. Frontend edits are served immediately, and the backend's Uvicorn `--reload` option restarts it when Python files change, so you do not need to rebuild or reinstall the app for each code change. Keep the dev server and backend running while testing. A normal production APK still needs to be rebuilt and installed to receive updates.

1. **Build web assets & sync to Android:**
   ```bash
   npm run mobile:build:android
   ```
2. **Open project in Android Studio:**
   ```bash
   npm run mobile:open:android
   ```
   *In Android Studio, click **Run** (green triangle) to launch on an emulator or connected physical Android device.*

*Note on Permissions:* `android/app/src/main/AndroidManifest.xml` is pre-configured with `CAMERA`, `RECORD_AUDIO`, `INTERNET`, and `usesCleartextTraffic` for local rPPG camera streaming.

#### iOS
1. **Build web assets & sync to iOS:**
   ```bash
   npm run mobile:build:ios
   ```
2. **Open project in Xcode (on macOS):**
   ```bash
   npm run mobile:open:ios
   ```
   *In Xcode, select your target simulator or device and press **Cmd + R**.*

*Note on Permissions:* `ios/App/App/Info.plist` is pre-configured with `NSCameraUsageDescription` and `NSMicrophoneUsageDescription`.

---

### 🖥️ 3. Desktop Application (Windows - Tauri v2)

The desktop layer is powered by **Tauri v2** located in `src-tauri/`.

#### Prerequisites for Windows Desktop Build
To compile the native Windows `.exe` application, ensure you have:
1. **WebView2 Runtime** (installed by default on Windows 10/11).
2. **Rust & Cargo**:
   - Install via official installer: [https://rustup.rs](https://rustup.rs) or run in PowerShell:
     ```powershell
     winget install Rustlang.Rustup
     ```
   - Restart your terminal after installing Rust.
3. **C++ Build Tools**:
   - Visual Studio 2022 Community or Visual Studio Build Tools with the "Desktop development with C++" workload: [https://aka.ms/vs/17/release/vs_BuildTools.exe](https://aka.ms/vs/17/release/vs_BuildTools.exe).

#### Running the Desktop App
1. **Start Desktop Development Mode (Hot-Reloading):**
   ```bash
   npm run desktop:dev
   ```
2. **Build Production Windows `.exe` Installer:**
   ```bash
   npm run desktop:build
   ```
   *Output binary and `.msi`/`.exe` bundle will be generated under `src-tauri/target/release/bundle/`.*

---

## 3. Directory Layout

```
Implementation/implementation/frontend/
├── android/                   # Native Android Studio project (Capacitor)
├── ios/                       # Native Xcode project (Capacitor)
├── src-tauri/                 # Native Windows Desktop project (Tauri v2)
│   ├── capabilities/          # Tauri v2 security & permission manifests
│   ├── icons/                 # Multi-resolution desktop icons (.ico, .png)
│   ├── src/                   # Rust entry points (main.rs, lib.rs)
│   ├── Cargo.toml             # Rust package configuration
│   └── tauri.conf.json        # Tauri window, bundle & security settings
├── src/
│   ├── services/
│   │   ├── platform.ts        # Unified cross-platform bridge & detection
│   │   ├── api.ts             # Dynamic API service (Web/Mobile/Desktop)
│   │   └── websocket.ts       # Dynamic WebSocket rPPG telemetry
│   ├── App.tsx                # App root with platform lifecycle listeners
│   └── ...
├── capacitor.config.ts        # Capacitor mobile configuration
├── vite.config.ts             # Vite build configuration (base: './')
└── package.json               # Cross-platform commands
```

---

## 4. Connecting to the Backend from Devices

When running on:
- **Web / Desktop (Windows):** Defaults to `http://localhost:8000` and `ws://localhost:8000`.
- **Android Emulator:** Automatically routes to `http://10.0.2.2:8000`.
- **Android APK:** Probes localhost, the Android emulator bridge, and the project's standard Wi-Fi backend address automatically. The APK captures video on the phone and streams frames to the Python backend for face tracking and live vital estimation.
- **Physical Mobile Devices (over Wi-Fi):** Keep the phone and computer running the backend on the same Wi-Fi network. The backend must be reachable on port `8000`; the app remembers a discovered server. For a different/custom backend address, set it once in **Settings > Backend Server Connection** or provide `VITE_API_URL` before building:
  ```bash
  # Example with your local machine's Wi-Fi IP
  $env:VITE_API_URL="http://192.168.1.100:8000"
  npm run mobile:build:android
  ```
  The manual URL is only an override; normal startup discovers and tests known backend locations automatically. The backend must be started with a LAN-accessible bind address such as `0.0.0.0`.
