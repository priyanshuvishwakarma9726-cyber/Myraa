/**
 * AudioProcessor - Real-time Frequency & Time-Domain Waveform Extractor
 * Provides high-performance 60 FPS animation data for AssistantOrb and Waveform components
 */

import { WaveformData } from '../types';

export class AudioProcessor {
  private micAnalyser: AnalyserNode | null = null;
  private aiAnalyser: AnalyserNode | null = null;

  private micFreqData: Uint8Array = new Uint8Array(64);
  private aiFreqData: Uint8Array = new Uint8Array(64);
  private micTimeData: Uint8Array = new Uint8Array(128);
  private aiTimeData: Uint8Array = new Uint8Array(128);

  public setMicAnalyser(analyser: AnalyserNode | null): void {
    this.micAnalyser = analyser;
    if (analyser) {
      this.micFreqData = new Uint8Array(analyser.frequencyBinCount);
      this.micTimeData = new Uint8Array(analyser.fftSize);
    }
  }

  public setAiAnalyser(analyser: AnalyserNode | null): void {
    this.aiAnalyser = analyser;
    if (analyser) {
      this.aiFreqData = new Uint8Array(analyser.frequencyBinCount);
      this.aiTimeData = new Uint8Array(analyser.fftSize);
    }
  }

  public getWaveformData(): WaveformData {
    let micAmplitude = 0;
    const micFrequencies: number[] = [];
    let aiAmplitude = 0;
    const aiFrequencies: number[] = [];

    // Extract mic data
    if (this.micAnalyser) {
      this.micAnalyser.getByteFrequencyData(this.micFreqData);
      this.micAnalyser.getByteTimeDomainData(this.micTimeData);

      let sum = 0;
      const step = Math.max(1, Math.floor(this.micFreqData.length / 32));
      for (let i = 0; i < this.micFreqData.length; i += step) {
        const val = this.micFreqData[i] / 255;
        micFrequencies.push(val);
        sum += val;
      }
      micAmplitude = sum / Math.max(1, micFrequencies.length);
    }

    // Extract AI output data
    if (this.aiAnalyser) {
      this.aiAnalyser.getByteFrequencyData(this.aiFreqData);
      this.aiAnalyser.getByteTimeDomainData(this.aiTimeData);

      let sum = 0;
      const step = Math.max(1, Math.floor(this.aiFreqData.length / 32));
      for (let i = 0; i < this.aiFreqData.length; i += step) {
        const val = this.aiFreqData[i] / 255;
        aiFrequencies.push(val);
        sum += val;
      }
      aiAmplitude = sum / Math.max(1, aiFrequencies.length);
    }

    return {
      micAmplitude,
      micFrequencies: micFrequencies.length > 0 ? micFrequencies : new Array(32).fill(0),
      aiAmplitude,
      aiFrequencies: aiFrequencies.length > 0 ? aiFrequencies : new Array(32).fill(0),
    };
  }

  public getMicTimeDomainData(): Uint8Array {
    if (this.micAnalyser) {
      this.micAnalyser.getByteTimeDomainData(this.micTimeData);
    }
    return this.micTimeData;
  }

  public getAiTimeDomainData(): Uint8Array {
    if (this.aiAnalyser) {
      this.aiAnalyser.getByteTimeDomainData(this.aiTimeData);
    }
    return this.aiTimeData;
  }
}
