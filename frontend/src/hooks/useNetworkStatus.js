import { useEffect, useState } from 'react';

/**
 * Track the browser's online/offline status.
 * Returns `{ isOnline, wasOffline }` where `wasOffline` stays true for
 * 4 seconds after the connection comes back, so the UI can show a
 * "Back online" confirmation.
 */
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      setWasOffline(true);
      const t = setTimeout(() => setWasOffline(false), 4000);
      return () => clearTimeout(t);
    };
    const goOffline = () => {
      setIsOnline(false);
      setWasOffline(false);
    };

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  return { isOnline, wasOffline };
};
