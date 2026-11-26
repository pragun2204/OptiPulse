import glob
import os

import matplotlib.pyplot as plt
import numpy as np

try:
    from .algorithms import chrom_algorithm, pos_algorithm
    from .filters import apply_bandpass_filter
except ImportError:  # pragma: no cover - direct script execution fallback
    from algorithms import chrom_algorithm, pos_algorithm
    from filters import apply_bandpass_filter


def main():
    # Find the most recently saved 10-second window in the dataset folder
    list_of_files = glob.glob('dataset/*.npy')
    if not list_of_files:
        print("No .npy files found in dataset/. Run ingestion.py first and press 's'.")
        return

    latest_file = max(list_of_files, key=os.path.getctime)
    raw_rgb = np.load(latest_file)

    print(f"Loaded {latest_file} with shape {raw_rgb.shape}")

    # 1. Apply classical rPPG math directly to the raw RGB traces
    pos_signal = pos_algorithm(raw_rgb)
    chrom_signal = chrom_algorithm(raw_rgb)

    # 2. Bandpass filter the resulting 1D pulse signals (0.75 - 3.3 Hz)
    pos_filtered = apply_bandpass_filter(pos_signal, fs=30.0)
    chrom_filtered = apply_bandpass_filter(chrom_signal, fs=30.0)

    # 3. Create a 10-second time axis (300 frames / 30 FPS)
    time_axis = np.linspace(0, 10, len(raw_rgb))

    # 4. Plot the results
    fig, axs = plt.subplots(3, 1, figsize=(10, 8), sharex=True)

    # Raw RGB Subplot
    axs[0].plot(time_axis, raw_rgb[:, 0], color='red', alpha=0.7, label='Red')
    axs[0].plot(time_axis, raw_rgb[:, 1], color='green', alpha=0.7, label='Green')
    axs[0].plot(time_axis, raw_rgb[:, 2], color='blue', alpha=0.7, label='Blue')
    axs[0].set_title('Raw RGB Spatial Averages')
    axs[0].set_ylabel('Pixel Intensity')
    axs[0].legend(loc='upper right')

    # POS Algorithm Subplot
    axs[1].plot(time_axis, pos_filtered, color='purple', linewidth=2, label='POS Pulse')
    axs[1].set_title('Filtered POS Output (Plane-Orthogonal-to-Skin)')
    axs[1].set_ylabel('Amplitude')
    axs[1].legend(loc='upper right')
    axs[1].grid(True, alpha=0.3)

    # CHROM Algorithm Subplot
    axs[2].plot(time_axis, chrom_filtered, color='orange', linewidth=2, label='CHROM Pulse')
    axs[2].set_title('Filtered CHROM Output (Chrominance)')
    axs[2].set_xlabel('Time (seconds)')
    axs[2].set_ylabel('Amplitude')
    axs[2].legend(loc='upper right')
    axs[2].grid(True, alpha=0.3)

    plt.tight_layout()
    plt.show()


if __name__ == "__main__":
    main()