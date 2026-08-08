/**
 * AudioPlayer - Manages 24kHz Web Audio Playback, Sequential Queueing & Instant Interruption
 */

import { base64ToArrayBuffer, int16ToFloat32, createAudioBuffer } from '../utils/audio';

export interface AudioPlayerCallbacks {
  onPlaybackStarted?: () => void;
  onPlaybackEnded?: () => void;
  onVolumeChange?: (volume: number) => void;
}

export class AudioPlayer {
  private audioCtx: AudioContext | null = null;
  private analyserNode: AnalyserNode | null = null;
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private nextStartTime = 0;
  private callbacks: AudioPlayerCallbacks;
  private isPlaying = false;
  private scheduledBufferCount = 0;

  constructor(callbacks: AudioPlayerCallbacks = {}) {
    this.callbacks = callbacks;
  }

  public getAnalyserNode(): AnalyserNode | null {
    return this.analyserNode;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  private ensureAudioContext(): AudioContext {
    if (!this.audioCtx || this.audioCtx.state === 'closed') {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtxClass({ sampleRate: 24000 });

      this.analyserNode = this.audioCtx.createAnalyser();
      this.analyserNode.fftSize = 512;
      this.analyserNode.smoothingTimeConstant = 0.3;
      this.analyserNode.connect(this.audioCtx.destination);
    }

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    return this.audioCtx;
  }

  /**
   * Enqueues base64 PCM16 24kHz chunk for sequential audio playback
   */
  public playChunk(base64Pcm16: string): void {
    try {
      const ctx = this.ensureAudioContext();

      // Decode base64 to Int16Array -> Float32Array
      const arrayBuffer = base64ToArrayBuffer(base64Pcm16);
      const int16Array = new Int16Array(arrayBuffer);
      const float32Array = int16ToFloat32(int16Array);

      if (float32Array.length === 0) return;

      const audioBuffer = createAudioBuffer(ctx, float32Array, 24000);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;

      if (this.analyserNode) {
        source.connect(this.analyserNode);
      } else {
        source.connect(ctx.destination);
      }

      // Calculate sequential playback start time with natural human pause at start of turn
      const currentTime = ctx.currentTime;
      const isNewTurn = !this.isPlaying || this.nextStartTime <= currentTime;
      // Short natural pause (350ms) before speaking to sound like a human thinking/taking a beat
      const turnPause = isNewTurn ? 0.35 : 0;
      const startTime = Math.max(currentTime + turnPause, this.nextStartTime);
      this.nextStartTime = startTime + audioBuffer.duration;

      source.start(startTime);
      this.activeSources.add(source);
      this.scheduledBufferCount++;

      if (!this.isPlaying) {
        this.isPlaying = true;
        if (this.callbacks.onPlaybackStarted) {
          this.callbacks.onPlaybackStarted();
        }
      }

      source.onended = () => {
        this.activeSources.delete(source);
        this.scheduledBufferCount--;

        if (this.scheduledBufferCount <= 0 || this.activeSources.size === 0) {
          this.isPlaying = false;
          this.scheduledBufferCount = 0;
          if (this.callbacks.onPlaybackEnded) {
            this.callbacks.onPlaybackEnded();
          }
        }
      };
    } catch (err) {
      console.error('AudioPlayer error playing audio chunk:', err);
    }
  }

  /**
   * Instantly stops all queued/playing audio buffers (Interruption / Barge-in)
   */
  public stopAndClear(): void {
    this.activeSources.forEach((source) => {
      try {
        source.stop();
        source.disconnect();
      } catch {
        // Ignore source already stopped errors
      }
    });

    this.activeSources.clear();
    this.nextStartTime = 0;
    this.scheduledBufferCount = 0;

    if (this.isPlaying) {
      this.isPlaying = false;
      if (this.callbacks.onPlaybackEnded) {
        this.callbacks.onPlaybackEnded();
      }
    }
  }

  public close(): void {
    this.stopAndClear();
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      this.audioCtx.close();
      this.audioCtx = null;
    }
    this.analyserNode = null;
  }
}
