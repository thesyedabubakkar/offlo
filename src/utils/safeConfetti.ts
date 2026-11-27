import confetti from 'canvas-confetti';

let confettiInstance: confetti.CreateTypes | null = null;
let persistentCanvas: HTMLCanvasElement | null = null;

/**
 * High-performance, GPU-safe confetti utility for Android WebView and Mobile Browsers.
 * Reuses a single persistent canvas so WebView hardware layers are never destroyed/recomposed,
 * completely preventing screen blanking or white flashing during task completion celebrations.
 */
export const triggerSafeConfetti = (options: confetti.Options = {}) => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  try {
    if (!persistentCanvas || !document.body.contains(persistentCanvas)) {
      let existing = document.getElementById('offlo-persistent-confetti-canvas') as HTMLCanvasElement | null;
      if (!existing) {
        existing = document.createElement('canvas');
        existing.id = 'offlo-persistent-confetti-canvas';
        existing.style.position = 'fixed';
        existing.style.top = '0';
        existing.style.left = '0';
        existing.style.width = '100vw';
        existing.style.height = '100vh';
        existing.style.pointerEvents = 'none';
        existing.style.zIndex = '999999';
        existing.style.transform = 'translate3d(0, 0, 0)';
        (existing.style as any).willChange = 'transform';
        document.body.appendChild(existing);
      }
      persistentCanvas = existing;
      confettiInstance = confetti.create(persistentCanvas, {
        resize: true,
        useWorker: false, // Ensures robust canvas sync inside mobile WebViews
        disableForReducedMotion: true,
      });
    }

    if (confettiInstance) {
      confettiInstance({
        particleCount: Math.min(options.particleCount || 50, 70),
        spread: options.spread || 65,
        origin: options.origin || { y: 0.65 },
        ticks: 200,
        gravity: 1.1,
        scalar: 0.9,
        ...options,
      });
    }
  } catch (err) {
    console.warn('[Offlo Confetti] Safe confetti execution bypassed:', err);
  }
};
