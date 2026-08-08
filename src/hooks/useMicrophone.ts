/**
 * useMicrophone - Hook for managing microphone permissions and device selection
 */

import { useState, useEffect, useCallback } from 'react';
import { DeviceInfo } from '../types';

export function useMicrophone() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [devices, setDevices] = useState<DeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('default');
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const checkPermissionsAndDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        setHasPermission(false);
        return;
      }

      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = allDevices
        .filter((device) => device.kind === 'audioinput')
        .map((device, idx) => ({
          deviceId: device.deviceId || `default-${idx}`,
          label: device.label || `Microphone ${idx + 1}`,
        }));

      setDevices(audioInputs);

      // Check if labels are accessible (indicates permission granted)
      const hasLabels = audioInputs.some((d) => d.label !== '');
      setHasPermission(hasLabels);
    } catch (err) {
      console.error('Error checking microphone devices:', err);
      setHasPermission(false);
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop temporary track
      stream.getTracks().forEach((track) => track.stop());
      setHasPermission(true);
      await checkPermissionsAndDevices();
      return true;
    } catch (err) {
      console.error('Microphone permission denied:', err);
      setHasPermission(false);
      return false;
    }
  }, [checkPermissionsAndDevices]);

  useEffect(() => {
    checkPermissionsAndDevices();

    const handleDeviceChange = () => {
      checkPermissionsAndDevices();
    };

    if (navigator.mediaDevices) {
      navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange);
      return () => {
        navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange);
      };
    }
  }, [checkPermissionsAndDevices]);

  return {
    hasPermission,
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    isMuted,
    setIsMuted,
    requestPermission,
    checkPermissionsAndDevices,
  };
}
