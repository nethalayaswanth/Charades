import { useState, useEffect, useCallback, useRef } from 'react';

type OrientationState = 'neutral' | 'tilt-up' | 'tilt-down';

export function useDeviceOrientation(onAction?: (action: 'correct' | 'pass') => void) {
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [orientation, setOrientation] = useState<OrientationState>('neutral');
  
  const stateRef = useRef<OrientationState>('neutral');
  const actionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const requestPermission = async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permissionState = await (DeviceOrientationEvent as any).requestPermission();
        setPermissionGranted(permissionState === 'granted');
        return permissionState === 'granted';
      } catch (error) {
        console.error(error);
        setPermissionGranted(false);
        return false;
      }
    } else {
      setPermissionGranted(true);
      return true;
    }
  };

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    // beta is front-to-back tilt in degrees, where front is positive
    const { beta } = event;
    if (beta === null) return;

    // Thresholds
    // Assuming neutral is ~90 degrees when holding phone to forehead facing out
    // If beta < 45, phone tilted up (correct)
    // If beta > 135, phone tilted down (pass)
    // We can also adapt based on calibration if needed, but static thresholds often work fine.
    
    let newState: OrientationState = 'neutral';
    
    if (beta < 45 && beta > -90) {
      newState = 'tilt-up';
    } else if (beta > 135 || beta < -90) {
      newState = 'tilt-down';
    }

    if (stateRef.current !== newState) {
      stateRef.current = newState;
      setOrientation(newState);

      if (newState !== 'neutral') {
        if (!actionTimeoutRef.current) {
          // Trigger action and set cooldown
          onAction?.(newState === 'tilt-up' ? 'correct' : 'pass');
          
          actionTimeoutRef.current = setTimeout(() => {
            actionTimeoutRef.current = null;
          }, 1000); // 1s cooldown to prevent double triggering
        }
      }
    }
  }, [onAction]);

  useEffect(() => {
    if (!window.DeviceOrientationEvent) {
      setIsSupported(false);
      setPermissionGranted(false);
    }
  }, []);

  useEffect(() => {
    if (permissionGranted) {
      window.addEventListener('deviceorientation', handleOrientation);
      return () => {
        window.removeEventListener('deviceorientation', handleOrientation);
      };
    }
  }, [permissionGranted, handleOrientation]);

  return {
    isSupported,
    permissionGranted,
    requestPermission,
    orientation
  };
}
