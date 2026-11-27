import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';

/**
 * Returns the canonical public domain for sharing boards, workspaces, and cards.
 * Prevents sharing broken 'https://localhost' or 'capacitor://' URLs inside Android/iOS native WebViews.
 */
export const getPublicShareOrigin = (): string => {
  if (typeof window === 'undefined') return 'https://offlo.techorbitpvt.com';
  
  const loc = window.location;
  const origin = loc.origin || '';
  const hostname = loc.hostname || '';
  const protocol = loc.protocol || '';

  // If inside Capacitor, Cordova, file://, localhost, or empty
  if (
    Capacitor.isNativePlatform() ||
    Boolean((window as any).Capacitor?.isNativePlatform?.()) ||
    protocol === 'capacitor:' ||
    protocol === 'file:' ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    !origin ||
    origin === 'null'
  ) {
    return 'https://offlo.techorbitpvt.com';
  }

  return origin;
};

/**
 * Constructs a fully qualified public share link that works on any device.
 * When tapped on mobile devices, index.html auto-dispatches an Android Intent
 * to open the native Offlo app directly.
 */
export const buildPublicShareUrl = (params: Record<string, string>): string => {
  const origin = getPublicShareOrigin();
  const searchParams = new URLSearchParams(params);
  return `${origin}/?${searchParams.toString()}`;
};

/**
 * Constructs a direct custom scheme URI for opening directly inside installed Offlo app
 */
export const buildNativeAppUrl = (params: Record<string, string>): string => {
  const searchParams = new URLSearchParams(params);
  return `offlo://join?${searchParams.toString()}`;
};

/**
 * Opens native Android/iOS system share drawer when available,
 * falling back seamlessly to Web Share API or Clipboard copying.
 */
export const triggerShare = async (options: {
  title: string;
  text?: string;
  url: string;
  dialogTitle?: string;
}): Promise<{ shared: boolean; method: 'native' | 'web-share' | 'clipboard' | 'none' }> => {
  // 1. Native Capacitor Share (Android & iOS)
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({
        title: options.title,
        text: options.text || options.title,
        url: options.url,
        dialogTitle: options.dialogTitle || 'Share with Offlo',
      });
      return { shared: true, method: 'native' };
    }
  } catch (err) {
    console.warn('[Offlo Share] Native share sheet cancelled or unavailable:', err);
  }

  // 2. Browser Web Share API (Desktop Chrome / Safari / Edge / Mobile Web)
  if (typeof navigator !== 'undefined' && typeof (navigator as any).share === 'function') {
    try {
      await navigator.share({
        title: options.title,
        text: options.text || options.title,
        url: options.url,
      });
      return { shared: true, method: 'web-share' };
    } catch {
      // User cancelled or dismissed share dialog
    }
  }

  // 3. Fallback to Clipboard copy
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(options.url);
      return { shared: true, method: 'clipboard' };
    } catch (err) {
      console.error('[Offlo Share] Clipboard write failed:', err);
    }
  }

  return { shared: false, method: 'none' };
};
