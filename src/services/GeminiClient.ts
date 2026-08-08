/**
 * GeminiClient - Client-side status and REST helper service
 */

export interface ServerHealth {
  status: string;
  hasApiKey: boolean;
  model: string;
  timestamp: string;
}

export class GeminiClient {
  public static async checkHealth(): Promise<ServerHealth> {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      return {
        status: 'error',
        hasApiKey: false,
        model: 'gemini-3.1-flash-live-preview',
        timestamp: new Date().toISOString(),
      };
    }
  }

  public static async getAvailableMicrophones(): Promise<MediaDeviceInfo[]> {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        return [];
      }
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter((device) => device.kind === 'audioinput');
    } catch {
      return [];
    }
  }
}
