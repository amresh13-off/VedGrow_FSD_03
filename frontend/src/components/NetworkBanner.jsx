import { useNetworkStatus } from '../hooks/useNetworkStatus';

/**
 * Sticky banner shown when the browser loses its internet connection.
 * Lives once at the root of the app.
 *
 * Renders nothing while the user is online.
 */
const NetworkBanner = () => {
  const { isOnline, wasOffline } = useNetworkStatus();

  if (isOnline && !wasOffline) return null;

  if (!isOnline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="sticky top-0 z-40 w-full bg-amber-500 text-white text-sm py-1.5 px-4 text-center"
      >
        You are offline — showing cached data
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-40 w-full bg-green-600 text-white text-sm py-1.5 px-4 text-center animate-fadeIn"
    >
        Back online
    </div>
  );
};

export default NetworkBanner;
