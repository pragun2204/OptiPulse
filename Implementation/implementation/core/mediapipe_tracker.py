import mediapipe as mp
import numpy as np
import cv2

class FaceTracker:
    def __init__(self):
        # Correct top-level initialization for modern MediaPipe versions
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            static_image_mode=False,
            max_num_faces=1,
            refine_landmarks=False,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        
        # Specific landmark index mappings for forehead and upper cheeks
        self.roi_indices = {
            "forehead": [10, 109, 9, 338], 
            "left_cheek": [117, 118, 100, 119],
            "right_cheek": [346, 347, 329, 348]
        }

    def extract_rgb_averages(self, rgb_frame, landmarks):
        """Isolate exact pixels of the forehead and upper cheeks."""
        h, w, c = rgb_frame.shape
        mask = np.zeros((h, w), dtype=np.uint8)
        
        for region, indices in self.roi_indices.items():
            points = np.array([
                [int(landmarks.landmark[idx].x * w), int(landmarks.landmark[idx].y * h)]
                for idx in indices
            ], dtype=np.int32)
            
            cv2.fillPoly(mask, [points], 255)
            
        roi_pixels = rgb_frame[mask == 255]
        
        if len(roi_pixels) > 0:
            avg_rgb = np.mean(roi_pixels, axis=0)
        else:
            avg_rgb = np.array([0.0, 0.0, 0.0])
            
        return avg_rgb, mask
        
    def process(self, rgb_frame):
        """Detect face and extract spatial RGB metrics."""
        results = self.face_mesh.process(rgb_frame)
        if results.multi_face_landmarks:
            landmarks = results.multi_face_landmarks[0]
            avg_rgb, mask = self.extract_rgb_averages(rgb_frame, landmarks)
            return avg_rgb, mask, landmarks
        return None, None, None