import numpy as np
from scipy.signal import detrend
from collections import deque

try:
    from .filters import apply_bandpass_filter
except ImportError:  # pragma: no cover - support direct script execution
    from filters import apply_bandpass_filter


class SignalBuffer:
    def __init__(self, window_size=300, fps=30.0):
        self.window_size = window_size
        self.fps = fps
        # deque automatically drops the oldest frame when maxlen is reached
        self.buffer = deque(maxlen=window_size)

    def add_data(self, rgb_values):
        """Appends a new [R, G, B] frame reading to the rolling buffer."""
        self.buffer.append(np.asarray(rgb_values, dtype=float))

    def is_ready(self):
        """Returns True only when the buffer has exactly 300 frames."""
        return len(self.buffer) == self.window_size

    def process_window(self):
        """Cleans the 10-second temporal window for the PyTorch model."""
        if not self.is_ready():
            return None

        # Shape becomes (300, 3) -> 300 frames, 3 color channels
        raw_signal = np.array(self.buffer, dtype=float)

        # 1. Detrend: Flatten baseline drift caused by lighting/movement
        detrended = detrend(raw_signal, axis=0)

        # 2. Bandpass: Isolate the 0.7 Hz to 4.0 Hz pulse frequencies
        filtered = apply_bandpass_filter(detrended, fs=self.fps)

        # 3. Normalize: Z-score standardization for neural network ingestion
        mean = np.mean(filtered, axis=0)
        std = np.std(filtered, axis=0)
        normalized = (filtered - mean) / (std + 1e-8)

        return normalized