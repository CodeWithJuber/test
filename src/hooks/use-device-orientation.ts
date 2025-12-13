import { useCallback, useEffect, useRef, useState } from 'react';

export type OrientationPermissionState =
  | 'prompt'
  | 'granted'
  | 'denied'
  | 'unsupported';

interface UseDeviceOrientationOptions {
  calibrateTimeout?: number;
}

export function useDeviceOrientation({
  calibrateTimeout = 2500,
}: UseDeviceOrientationOptions = {}) {
  const [permissionState, setPermissionState] = useState<OrientationPermissionState>(() => {
    if (typeof window === 'undefined') return 'prompt';
    if (typeof DeviceOrientationEvent === 'undefined') return 'unsupported';
    return 'prompt';
  });
  const [heading, setHeading] = useState<number | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);

  const listenerAttached = useRef(false);
  const noDataTimeout = useRef<number>();

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    let nextHeading: number | null = null;

    const iosHeading = (event as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading;
    if (typeof iosHeading === 'number') {
      nextHeading = iosHeading;
    } else if (typeof event.alpha === 'number') {
      nextHeading = 360 - event.alpha;
    }

    if (nextHeading !== null && !Number.isNaN(nextHeading)) {
      const normalized = ((nextHeading % 360) + 360) % 360;
      setHeading(normalized);
    }
  }, []);

  const attachListener = useCallback(() => {
    if (typeof window === 'undefined' || listenerAttached.current) return;
    window.addEventListener('deviceorientation', handleOrientation, true);
    listenerAttached.current = true;
  }, [handleOrientation]);

  const detachListener = useCallback(() => {
    if (typeof window === 'undefined' || !listenerAttached.current) return;
    window.removeEventListener('deviceorientation', handleOrientation, true);
    listenerAttached.current = false;
  }, [handleOrientation]);

  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined') return;

    if (typeof DeviceOrientationEvent === 'undefined') {
      setPermissionState('unsupported');
      return;
    }

    setIsRequesting(true);

    try {
      const permissionRequest = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<OrientationPermissionState | string> }).requestPermission;

      if (typeof permissionRequest === 'function') {
        const response = await permissionRequest();
        if (response === 'granted') {
          setPermissionState('granted');
          attachListener();
        } else {
          setPermissionState('denied');
        }
      } else {
        setPermissionState('granted');
        attachListener();
      }
    } catch (error) {
      console.error('Error requesting device orientation permission:', error);
      setPermissionState('denied');
    } finally {
      setIsRequesting(false);
    }
  }, [attachListener]);

  useEffect(() => {
    if (permissionState !== 'granted') return undefined;

    window.clearTimeout(noDataTimeout.current);
    noDataTimeout.current = window.setTimeout(() => {
      if (heading === null) {
        setPermissionState('unsupported');
        detachListener();
      }
    }, calibrateTimeout);

    return () => {
      window.clearTimeout(noDataTimeout.current);
    };
  }, [permissionState, heading, calibrateTimeout, detachListener]);

  useEffect(() => () => detachListener(), [detachListener]);

  return {
    heading,
    permissionState,
    requestPermission,
    isRequesting,
  };
}
