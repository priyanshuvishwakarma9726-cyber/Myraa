/**
 * AudioStreamer - Manages Microphone Capture, PCM16 Encoding & Voice Activity Detection
 */

import { float32ToInt16, arrayBufferToBase64, calculateRMS } from '../utils/audio';

export interface AudioStreamerCallbacks {
  onAudioData: (base64Pcm16: string) => void;
  onVolumeChange: (volume: number) => void;
  onBargeInDetected?: () => void;
}

export class AudioStreamer {
  private mediaStream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private isStreaming = false;
  private isMuted = false;
  private callbacks: AudioStreamerCallbacks;
  private bargeInSensitivity = 0.03;
  private isAiSpeaking = false;

  constructor(callbacks: AudioStreamerCallbacks) {
    this.callbacks = callbacks;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.mediaStream) {
      this.mediaStream.getAudioTracks().forEach((track) => {
        track.enabled = !muted;
      });
    }
  }

  public setAiSpeaking(speaking: boolean) {
    this.isAiSpeaking = speaking;
  }

  public setBargeInSensitivity(sensitivity: number) {
    this.bargeInSensitivity = sensitivity;
  }

  public getAnalyserNode(): AnalyserNode | null {
    return this.analyserNode;
  }

  public async start(deviceId: string = 'default'): Promise<void> {
    if (this.isStreaming) return;

    try {
      const constraints: MediaStreamConstraints = {
        audio: {
          deviceId: deviceId !== 'default' ? { exact: deviceId } : undefined,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      };

      try {
        this.mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err) {
        if (deviceId !== 'default') {
          try {
            this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          } catch {
            throw err;
          }
        } else {
          throw err;
        }
      }

      // Create AudioContext at 16kHz sample rate required by Gemini Live API
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtxClass({ sampleRate: 16000 });

      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }

      this.sourceNode = this.audioCtx.createMediaStreamSource(this.mediaStream);
      
      // Analyser for real-time waveform & volume monitoring
      this.analyserNode = this.audioCtx.createAnalyser();
      this.analyserNode.fftSize = 512;
      this.analyserNode.smoothingTimeConstant = 0.4;

      // ScriptProcessor for continuous PCM chunk extraction (bufferSize 2048 = ~128ms chunks at 16kHz)
      this.processorNode = this.audioCtx.createScriptProcessor(2048, 1, 1);

      this.processorNode.onaudioprocess = (e) => {
        if (!this.isStreaming) return;

        if (this.isMuted) {
          this.callbacks.onVolumeChange(0);
          return;
        }

        const inputChannelData = e.inputBuffer.getChannelData(0);
        const volume = calculateRMS(inputChannelData);

        // Notify UI of input volume level
        this.callbacks.onVolumeChange(volume);

        // Interruption / Barge-in detection
        if (this.isAiSpeaking && volume > this.bargeInSensitivity) {
          if (this.callbacks.onBargeInDetected) {
            this.callbacks.onBargeInDetected();
          }
        }

        // Convert Float32 to Int16 PCM
        const int16Data = float32ToInt16(inputChannelData);
        const base64 = arrayBufferToBase64(int16Data.buffer as ArrayBuffer);

        // Emit encoded audio chunk to session
        this.callbacks.onAudioData(base64);
      };

      // Connect node chain
      this.sourceNode.connect(this.analyserNode);
      this.analyserNode.connect(this.processorNode);
      this.processorNode.connect(this.audioCtx.destination);

      this.isStreaming = true;
    } catch (err) {
      console.error('AudioStreamer error starting microphone:', err);
      this.stop();
      throw err;
    }
  }

  public stop(): void {
    this.isStreaming = false;

    if (this.processorNode) {
      this.processorNode.disconnect();
      this.processorNode.onaudioprocess = null;
      this.processorNode = null;
    }

    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }

    if (this.analyserNode) {
      this.analyserNode.disconnect();
      this.analyserNode = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioCtx) {
      if (this.audioCtx.state !== 'closed') {
        this.audioCtx.close();
      }
      this.audioCtx = null;
    }
  }

  public isActive(): boolean {
    return this.isStreaming;
  }
}
