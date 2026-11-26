import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { App as CapApp } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

export type PlatformType = 'web' | 'android' | 'ios' | 'desktop-windows' | 'desktop-macos' | 'desktop-linux';

/**
 * Platform Detection & Runtime Information
 */
export const isNativeMobile = (): boolean => {
  return Capacitor.isNativePlatform();
};

export const isAndroid = (): boolean => {
  return Capacitor.getPlatform() === 'android';
};

export const isIOS = (): boolean => {
  return Capacitor.getPlatform() === 'ios';
};

export const isTauriDesktop = (): boolean => {
  return typeof window !== 'undefined' && (
    '__TAURI_INTERNALS__' in window ||
    '__TAURI__' in window
  );
};

export const getPlatform = (): PlatformType => {
  if (isAndroid()) return 'android';
  if (isIOS()) return 'ios';
  if (isTauriDesktop()) return 'desktop-windows';
  return 'web';
};

/**
 * API & WebSocket Host Resolution across Web, Mobile, and Desktop
 */
export const setApiBaseUrl = (url: string) => {
  if (typeof localStorage !== 'undefined') {
    let clean = url.trim().replace(/\/+$/, '');
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = `http://${clean}`;
    }
    localStorage.setItem('optipulse_api_url', clean);
    localStorage.removeItem('optipulse_discovered_api_url');
  }
};

export const getApiBaseUrl = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (envUrl) return envUrl;

  const discovered = typeof localStorage !== 'undefined'
    ? localStorage.getItem('optipulse_discovered_api_url')
    : null;
  if (discovered) return discovered;

  const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('optipulse_api_url') : null;
  if (stored) return stored;

  if (isNativeMobile()) {
    return isAndroid() ? 'http://10.0.2.2:8000' : 'http://localhost:8000';
  }

  // If accessed over LAN from mobile phone browser
  if (typeof window !== 'undefined' && window.location.hostname && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `http://${window.location.hostname}:8000`;
  }

  // Web & Desktop default
  return 'http://localhost:8000';
};

export const discoverApiBaseUrl = async (): Promise<string> => {
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('optipulse_api_url') : null;
  const candidates = [
    envUrl,
    stored,
    typeof localStorage !== 'undefined' ? localStorage.getItem('optipulse_discovered_api_url') : null,
  ];

  if (isNativeMobile()) {
    candidates.push(
      'http://localhost:8000',
      'http://10.0.2.2:8000',
      'http://192.168.31.199:8000',
    );
  } else if (typeof window !== 'undefined' && window.location.hostname) {
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      candidates.push(`http://${hostname}:8000`);
    }
    candidates.push('http://localhost:8000');
  }

  const uniqueCandidates = [...new Set(candidates.filter((url): url is string => Boolean(url)))];
  for (const candidate of uniqueCandidates) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 1500);
    try {
      const response = await fetch(`${candidate.replace(/\/+$/, '')}/health`, {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (response.ok) {
        const resolvedUrl = candidate.replace(/\/+$/, '');
        if (typeof localStorage !== 'undefined' && !envUrl) {
          localStorage.setItem('optipulse_discovered_api_url', resolvedUrl);
        }
        return resolvedUrl;
      }
    } catch {
      // Continue probing the remaining known backend locations.
    } finally {
      window.clearTimeout(timeout);
    }
  }

  throw new Error('Could not find the OptiPulse backend. Confirm it is running and reachable on this network.');
};

export const getWsBaseUrl = (): string => {
  const httpUrl = getApiBaseUrl();
  return httpUrl.replace(/^http/, 'ws');
};

/**
 * Mobile Native Platform Enhancements
 */
export const initPlatformServices = (onBackAction?: () => boolean) => {
  // Mobile Status Bar styling
  if (isNativeMobile()) {
    try {
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
      StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#007AFF' }).catch(() => {});
    } catch (e) {
      console.warn('Status bar configuration error:', e);
    }

    // Android Hardware Back Button Handling
    try {
      CapApp.addListener('backButton', ({ canGoBack }) => {
        if (onBackAction && onBackAction()) {
          return;
        }
        if (canGoBack) {
          window.history.back();
        } else {
          CapApp.exitApp();
        }
      });
    } catch (e) {
      console.warn('Back button listener error:', e);
    }
  }
};

/**
 * Cross-platform Haptic Feedback
 */
export const triggerHaptic = async (style: 'light' | 'medium' | 'heavy' = 'light') => {
  try {
    if (isNativeMobile()) {
      const impactMap: Record<string, ImpactStyle> = {
        light: ImpactStyle.Light,
        medium: ImpactStyle.Medium,
        heavy: ImpactStyle.Heavy
      };
      await Haptics.impact({ style: impactMap[style] || ImpactStyle.Light });
    } else if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      const pattern = style === 'light' ? 10 : style === 'medium' ? 25 : 50;
      navigator.vibrate(pattern);
    }
  } catch (e) {
    // Haptics fail silently on unsupported environments
  }
};
