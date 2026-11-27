import { useEffect, useRef } from 'react';
import { App } from '@capacitor/app';

// Global counter for programmatic history.back() operations during modal unmounts
// Prevents transitions between modals from prematurely closing the newly opened modal!
let ignoreProgrammaticPopStateCount = 0;

/**
 * Hook to hook into hardware back button (Android / Capacitor) and browser back (popstate)
 * so pressing Back gracefully dismisses the active modal / bottom sheet instead of exiting the app.
 */
export function useModalBackNavigation(isOpen: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    // 1. Android Capacitor Hardware Back Button Listener
    let backListenerHandle: { remove: () => Promise<void> } | null = null;
    try {
      App.addListener('backButton', () => {
        onCloseRef.current();
      }).then((handle) => {
        backListenerHandle = handle;
      }).catch(() => {
        // web fallback
      });
    } catch {
      // not in Capacitor environment
    }

    // 2. Browser & PWA Popstate Listener with a unique modal ID
    const modalKey = 'modal_' + Math.random().toString(36).substring(2, 9);
    let didPush = false;

    try {
      window.history.pushState({ [modalKey]: true }, '');
      didPush = true;
    } catch {
      // ignore
    }

    const handlePopState = () => {
      // If a programmatic history.back() from another modal closing fired this popstate, ignore it!
      if (ignoreProgrammaticPopStateCount > 0) {
        ignoreProgrammaticPopStateCount--;
        return;
      }
      onCloseRef.current();
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      if (backListenerHandle) {
        backListenerHandle.remove();
      }
      window.removeEventListener('popstate', handlePopState);

      // If this modal's state is still at the top of history, pop it programmatically and mark to ignore
      if (didPush) {
        try {
          if (window.history.state && window.history.state[modalKey]) {
            ignoreProgrammaticPopStateCount++;
            window.history.back();
          }
        } catch {
          // ignore
        }
      }
    };
  }, [isOpen]);
}
