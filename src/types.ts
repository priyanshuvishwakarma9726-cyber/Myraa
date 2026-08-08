/**
 * Myraa AI - Next-Generation Voice Assistant
 * Type Definitions
 */

export type AssistantState = 'disconnected' | 'connecting' | 'listening' | 'speaking';

export type PrebuiltVoice = 'Aoede' | 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export interface AudioSettings {
  voice: PrebuiltVoice;
  inputDeviceId: string;
  echoCancellation: boolean;
  noiseSuppression: boolean;
  autoGainControl: boolean;
  bargeInSensitivity: number; // 0.01 to 0.1
  sampleRateInput: number;   // Default: 16000
  sampleRateOutput: number;  // Default: 24000
}

export interface ToolCallPayload {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

export interface ToolResponsePayload {
  id: string;
  name: string;
  response: Record<string, unknown>;
}

export interface ExecutedToolAction {
  id: string;
  name: 'openWebsite' | 'searchGoogle' | 'openMaps' | string;
  args: Record<string, unknown>;
  timestamp: number;
  status: 'executing' | 'completed' | 'failed';
  resultMessage?: string;
}

export interface WaveformData {
  micAmplitude: number;        // 0 to 1
  micFrequencies: number[];    // Array of normalized frequencies
  aiAmplitude: number;         // 0 to 1
  aiFrequencies: number[];     // Array of normalized frequencies
}

export interface LiveSessionMessage {
  type: 'audio' | 'interrupted' | 'toolCall' | 'status' | 'error' | 'connected' | 'disconnected';
  audio?: string; // base64 pcm16 24kHz
  status?: string;
  error?: string;
  functionCalls?: Array<{
    id: string;
    name: string;
    args: Record<string, unknown>;
  }>;
}

export interface ClientWsMessage {
  type: 'audio' | 'toolResponse' | 'interrupt' | 'config';
  audio?: string; // base64 pcm16 16kHz
  voice?: PrebuiltVoice;
  toolResponse?: ToolResponsePayload;
}

export interface DeviceInfo {
  deviceId: string;
  label: string;
}
