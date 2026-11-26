try:
    from .signal_processing import SignalBuffer
    from .mediapipe_tracker import FaceTracker
except ImportError:  # pragma: no cover - fallback for direct script execution
    from signal_processing import SignalBuffer
    from mediapipe_tracker import FaceTracker

import cv2
import os
import time
import numpy as np

def main():
    print("Starting Video Ingestion. Press 'q' to exit, 's' to save a 10s window.")
    os.makedirs("dataset", exist_ok=True)  # Create the dataset folder automatically
    # Open a webcam stream using cv2.VideoCapture
    cap = cv2.VideoCapture(0)
    
    # Lock the frame rate to exactly 30 FPS
    cap.set(cv2.CAP_PROP_FPS, 30)
    
    tracker = FaceTracker()
    
    # Initialize a list to save those RGB values over time
    rgb_time_series = []

    print("Starting Video Ingestion. Press 'q' to exit.")

    buffer = SignalBuffer(window_size=300, fps=30.0)
    while cap.isOpened():
        # Learn how to read frames
        ret, frame = cap.read()
        if not ret:
            break
            
        # Convert BGR (OpenCV default) to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Detect the face and isolate the exact pixels of the forehead and upper cheeks
        avg_rgb, mask, landmarks = tracker.process(rgb_frame)
        
        if avg_rgb is not None:
            # Save those RGB values over time
            buffer.add_data(avg_rgb)

            # 2. Check if the buffer is full and process the window
            if buffer.is_ready():
                processed_signal = buffer.process_window()
                status_text = f"Signal Ready! Shape: {processed_signal.shape}"
                status_color = (255, 255, 0)  # Cyan
            else:
                status_text = f"Buffering: {len(buffer.buffer)}/300 frames"
                status_color = (0, 255, 255)  # Yellow
            # Visualization: overlay a green tint on the isolated ROIs
            colored_mask = np.zeros_like(frame)
            colored_mask[mask == 255] = [0, 255, 0]
            display_frame = cv2.addWeighted(frame, 0.8, colored_mask, 0.2, 0)
            
            # Display the calculated spatial average and the buffer status+
            rgb_text = f"R: {avg_rgb[0]:.1f} G: {avg_rgb[1]:.1f} B: {avg_rgb[2]:.1f}"
            cv2.putText(display_frame, rgb_text, (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            cv2.putText(display_frame, status_text, (20, 70), cv2.FONT_HERSHEY_SIMPLEX, 0.7, status_color, 2)
        else:
            display_frame = frame
            cv2.putText(display_frame, "No face detected", (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
            
        cv2.imshow("OptiPulse Phase 1", display_frame)
            
        # Key press routing
        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            break
        elif key == ord('s') and buffer.is_ready():
            # Retrieve the latest processed (300, 3) array
            processed_signal = buffer.process_window()
            
            # Save it with a unique timestamp
            filename = f"dataset/window_{int(time.time())}.npy"
            np.save(filename, processed_signal)
            print(f"Saved training window: {filename}")

    cap.release()
    cv2.destroyAllWindows()
    
    print(f"Session ended. Total frames saved: {len(rgb_time_series)}")

if __name__ == "__main__":
    main()