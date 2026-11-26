import numpy as np
from scipy.signal import butter, filtfilt


def butter_bandpass(lowcut=0.75, highcut=3.3, fs=30.0, order=4):
    """Calculates the filter coefficients."""
    nyq = 0.5 * fs
    low = lowcut / nyq
    high = highcut / nyq
    b, a = butter(order, [low, high], btype='band')
    return b, a


def butter_bandpass_filter(data, fs=30.0, lowcut=0.75, highcut=3.3, order=4):
    """Applies the zero-phase bandpass filter to the temporal signal."""
    b, a = butter_bandpass(lowcut=lowcut, highcut=highcut, fs=fs, order=order)
    # filtfilt applies the filter forward and backward to prevent phase shift
    return filtfilt(b, a, data, axis=0)


def apply_bandpass_filter(data, fs=30.0, lowcut=0.75, highcut=3.3, order=4):
    """Backward-compatible alias used by older scripts and tests."""
    return butter_bandpass_filter(data, fs=fs, lowcut=lowcut, highcut=highcut, order=order)