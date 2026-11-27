/**
 * Dynamic asynchronous loader for Razorpay Checkout SDK.
 * Eliminates blocking synchronous network requests in <head> during app startup,
 * ensuring the app opens instantly even when completely offline.
 */
export function loadRazorpaySDK(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);

  // If already loaded in memory, return immediately
  if (typeof (window as any).Razorpay !== 'undefined') {
    return Promise.resolve(true);
  }

  // If completely offline, do not attempt network request
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    // Check if script tag is already injected
    const existing = document.querySelector('script[src*="checkout.razorpay.com"]');
    if (existing) {
      if (typeof (window as any).Razorpay !== 'undefined') {
        return resolve(true);
      }
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.warn('[Offlo] Failed to load Razorpay Checkout SDK (network offline or blocked).');
      resolve(false);
    };
    document.body.appendChild(script);
  });
}
