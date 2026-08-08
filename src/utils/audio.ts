/**
 * Audio Conversion & Math Utilities
 * Handles PCM16 <-> Float32 & Base64 encoding/decoding for Gemini Live API
 */

/**
 * Converts Float32 PCM audio data (-1.0 to 1.0) from Web Audio API to 16-bit PCM Int16Array
 */
export function float32ToInt16(buffer: Float32Array): Int16Array {
  const l = buffer.length;
  const int16Array = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    const s = Math.max(-1, Math.min(1, buffer[i]));
    int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return int16Array;
}

/**
 * Converts Int16 PCM audio data from Gemini Live API to Float32Array (-1.0 to 1.0)
 */
export function int16ToFloat32(buffer: Int16Array): Float32Array {
  const l = buffer.length;
  const float32Array = new Float32Array(l);
  for (let i = 0; i < l; i++) {
    const int = buffer[i];
    float32Array[i] = int < 0 ? int / 0x8000 : int / 0x7fff;
  }
  return float32Array;
}

/**
 * Converts ArrayBuffer / Int16Array into Base64 string for WebSocket transmission
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Converts Base64 string to ArrayBuffer for audio decoding
 */
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Calculates Root Mean Square (RMS) volume amplitude (0.0 to 1.0)
 */
export function calculateRMS(samples: Float32Array | Int16Array): number {
  if (!samples || samples.length === 0) return 0;
  let sum = 0;
  if (samples instanceof Int16Array) {
    for (let i = 0; i < samples.length; i++) {
      const norm = samples[i] / 32768;
      sum += norm * norm;
    }
  } else {
    for (let i = 0; i < samples.length; i++) {
      sum += samples[i] * samples[i];
    }
  }
  return Math.sqrt(sum / samples.length);
}

/**
 * Creates an AudioBuffer from Float32Array PCM at specific sample rate
 */
export function createAudioBuffer(
  audioCtx: AudioContext,
  data: Float32Array,
  sampleRate: number = 24000
): AudioBuffer {
  const buffer = audioCtx.createBuffer(1, data.length, sampleRate);
  buffer.getChannelData(0).set(data);
  return buffer;
}
