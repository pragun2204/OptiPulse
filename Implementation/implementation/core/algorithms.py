import numpy as np

def chrom_algorithm(rgb_signal):
    """
    Chrominance-based rPPG method (de Haan & Jeanne, 2013).
    rgb_signal shape: (N, 3) where columns are R, G, B channels over time.
    """
    # 1. Temporal normalization (divide channels by their mean)
    r = rgb_signal[:, 0] / np.mean(rgb_signal[:, 0])
    g = rgb_signal[:, 1] / np.mean(rgb_signal[:, 1])
    b = rgb_signal[:, 2] / np.mean(rgb_signal[:, 2])

    # 2. Orthogonal color space projections
    x = 3.0 * r - 2.0 * g
    y = 1.5 * r + g - 1.5 * b

    # 3. Ratio of standard deviations
    alpha = np.std(x) / (np.std(y) + 1e-8)

    # 4. Final pulse wave signal
    pulse_signal = x - alpha * y
    return pulse_signal


def pos_algorithm(rgb_signal):
    """
    Plane-Orthogonal-to-Skin rPPG method (Wang et al., 2017).
    rgb_signal shape: (N, 3) where columns are R, G, B channels over time.
    """
    # 1. Temporal normalization
    mean_rgb = np.mean(rgb_signal, axis=0)
    norm_rgb = rgb_signal / (mean_rgb + 1e-8)

    # 2. Spatial projection matrix
    # S1 = G - B, S2 = G + B - 2R
    s1 = norm_rgb[:, 1] - norm_rgb[:, 2]
    s2 = norm_rgb[:, 1] + norm_rgb[:, 2] - 2.0 * norm_rgb[:, 0]

    # 3. Alpha blending parameter
    alpha = np.std(s1) / (np.std(s2) + 1e-8)

    # 4. Final pulse wave signal
    pulse_signal = s1 + alpha * s2
    return pulse_signal