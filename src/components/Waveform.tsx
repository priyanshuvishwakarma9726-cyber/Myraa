/**
 * Waveform - Real-time vertical hot-pink/magenta equalizer audio bars visualizer
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AssistantState, WaveformData } from '../types';

interface WaveformProps {
  state: AssistantState;
  getWaveformData?: () => WaveformData;
  freqData?: number[] | Uint8Array;
  barCount?: number;
}

export const Waveform: React.FC<WaveformProps> = ({ state, getWaveformData, freqData, barCount = 32 }) => {
  const [freqBars, setFreqBars] = useState<number[]>(new Array(barCount).fill(0.15));

  useEffect(() => {
    let animId: number;

    const updateWaveform = () => {
      let rawData: number[] = [];

      if (freqData && freqData.length > 0) {
        rawData = Array.from(freqData).map((v) => {
          const num = Number(v);
          return num <= 1 ? num : num / 255;
        });
      } else if (getWaveformData) {
        const data = getWaveformData();
        if (state === 'speaking') {
          rawData = data.aiFrequencies;
        } else if (state === 'listening') {
          rawData = data.micFrequencies;
        }
      }

      if (rawData.length > 0) {
        const step = Math.floor(rawData.length / barCount) || 1;
        const sampled = [];
        for (let i = 0; i < barCount; i++) {
          const val = rawData[i * step] || 0.1;
          sampled.push(val);
        }
        setFreqBars(sampled);
      } else {
        // Idle gentle animation
        const time = Date.now() * 0.003;
        const idle = Array.from({ length: barCount }, (_, i) => {
          return 0.1 + Math.sin(time + i * 0.3) * 0.05;
        });
        setFreqBars(idle);
      }

      animId = requestAnimationFrame(updateWaveform);
    };

    animId = requestAnimationFrame(updateWaveform);
    return () => cancelAnimationFrame(animId);
  }, [state, getWaveformData, freqData, barCount]);

  return (
    <div className="w-full flex items-center justify-center gap-[3px] h-9 px-2">
      {freqBars.map((val, idx) => {
        const minHeight = 4;
        const maxHeight = 30;
        const height = Math.max(minHeight, Math.min(maxHeight, val * maxHeight * 1.6));

        const barColorClass =
          state === 'speaking'
            ? 'bg-[#f472b6] shadow-[0_0_8px_#f472b6]'
            : state === 'listening'
            ? 'bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]'
            : 'bg-zinc-500 shadow-[0_0_6px_rgba(255,255,255,0.2)]';

        return (
          <motion.div
            key={idx}
            className={`w-[3.5px] rounded-full ${barColorClass}`}
            style={{
              height: `${height}px`,
              opacity: state === 'disconnected' ? 0.35 : 0.75 + val * 0.25,
            }}
            animate={{ height: `${height}px` }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
        );
      })}
    </div>
  );
};
