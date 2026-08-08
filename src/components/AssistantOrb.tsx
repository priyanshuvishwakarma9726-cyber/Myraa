/**
 * AssistantOrb - Holographic Plasma AI Orb with Iridescent Dark & Pink Gradients
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AssistantState, WaveformData } from '../types';

interface AssistantOrbProps {
  state: AssistantState;
  getWaveformData?: () => WaveformData;
  volume?: number;
  onClick?: () => void;
}

export const AssistantOrb: React.FC<AssistantOrbProps> = ({ state, getWaveformData, volume, onClick }) => {
  const [amplitude, setAmplitude] = useState<number>(0);

  useEffect(() => {
    let animId: number;
    const updateAudioData = () => {
      if (getWaveformData) {
        const data = getWaveformData();
        if (state === 'speaking') {
          setAmplitude(data.aiAmplitude);
        } else if (state === 'listening') {
          setAmplitude(data.micAmplitude);
        } else {
          setAmplitude(0);
        }
      } else if (typeof volume === 'number') {
        setAmplitude(volume);
      }
      animId = requestAnimationFrame(updateAudioData);
    };

    animId = requestAnimationFrame(updateAudioData);
    return () => cancelAnimationFrame(animId);
  }, [state, getWaveformData, volume]);

  const getStateTheme = () => {
    switch (state) {
      case 'connecting':
        return {
          bgGradient: 'radial-gradient(circle at 35% 35%, #e0f2fe 0%, #38bdf8 35%, #0284c7 70%, #032b45 100%)',
          shadow: '0 0 95px rgba(56, 189, 248, 0.85), 0 0 160px rgba(186, 230, 253, 0.5)',
          ringColor: 'border-sky-300/70',
          textColor: 'text-sky-300',
          textShadow: 'drop-shadow-[0_0_16px_rgba(56,189,248,0.9)]',
          halo: 'from-sky-400/25 via-blue-400/20 to-cyan-500/15',
          coreGlow: 'shadow-[0_0_35px_#38bdf8]',
          coreBg: 'bg-sky-100',
          label: 'C O N N E C T I N G . . .',
        };
      case 'listening':
        return {
          bgGradient: 'radial-gradient(circle at 35% 35%, #f0f9ff 0%, #7dd3fc 30%, #38bdf8 60%, #0284c7 85%, #075985 100%)',
          shadow: '0 0 110px rgba(56, 189, 248, 0.95), 0 0 180px rgba(186, 230, 253, 0.65)',
          ringColor: 'border-sky-300/80',
          textColor: 'text-sky-300',
          textShadow: 'drop-shadow-[0_0_18px_rgba(56,189,248,0.95)]',
          halo: 'from-sky-400/35 via-cyan-400/30 to-blue-500/20',
          coreGlow: 'shadow-[0_0_35px_#38bdf8]',
          coreBg: 'bg-sky-100',
          label: 'L I S T E N I N G',
        };
      case 'speaking':
        return {
          bgGradient: 'radial-gradient(circle at 35% 35%, #fff1f2 0%, #fbcfe8 30%, #f472b6 60%, #ec4899 85%, #831843 100%)',
          shadow: '0 0 120px rgba(244, 114, 182, 0.98), 0 0 190px rgba(251, 207, 232, 0.7)',
          ringColor: 'border-pink-300/90',
          textColor: 'text-pink-300',
          textShadow: 'drop-shadow-[0_0_20px_rgba(244,114,182,0.98)]',
          halo: 'from-pink-400/35 via-rose-300/30 to-fuchsia-500/20',
          coreGlow: 'shadow-[0_0_35px_#f472b6]',
          coreBg: 'bg-pink-100',
          label: 'S P E A K I N G',
        };
      case 'disconnected':
      default:
        return {
          bgGradient: 'radial-gradient(circle at 35% 35%, #27272a 0%, #18181b 45%, #09090b 80%, #000000 100%)',
          shadow: '0 0 60px rgba(255, 255, 255, 0.12), 0 0 100px rgba(0, 0, 0, 0.9)',
          ringColor: 'border-zinc-700/50',
          textColor: 'text-zinc-300',
          textShadow: 'drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]',
          halo: 'from-zinc-700/20 via-zinc-800/15 to-transparent',
          coreGlow: 'shadow-[0_0_20px_rgba(255,255,255,0.3)]',
          coreBg: 'bg-zinc-200',
          label: 'S T A N D B Y',
        };
    }
  };

  const theme = getStateTheme();

  return (
    <div
      onClick={onClick}
      className="relative flex flex-col items-center justify-center cursor-pointer select-none group"
    >
      {/* Outer Glow Halo */}
      <div className={`absolute w-[360px] h-[360px] sm:w-[420px] sm:h-[420px] rounded-full blur-[100px] bg-gradient-to-tr ${theme.halo} pointer-events-none group-hover:scale-105 transition-all duration-500`} />

      {/* Main Orb Stage */}
      <div className="relative w-64 h-64 sm:w-76 sm:h-76 md:w-84 md:h-84 flex items-center justify-center">
        {/* Outermost Orbital Rings */}
        <div className={`absolute inset-[-32px] sm:inset-[-42px] rounded-full border ${theme.ringColor} pointer-events-none transition-colors`} />
        <div className={`absolute inset-[-16px] sm:inset-[-20px] rounded-full border ${theme.ringColor} pointer-events-none`} />

        {/* Pulsing Acoustic Ripple Rings */}
        <AnimatePresence>
          {(state === 'listening' || state === 'speaking') && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0.8 }}
              animate={{
                scale: [1, 1.25 + amplitude * 0.4, 1.48 + amplitude * 0.6],
                opacity: [0.8, 0.25, 0],
              }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              className={`absolute inset-[-10px] rounded-full border-2 ${theme.ringColor} pointer-events-none`}
            />
          )}
        </AnimatePresence>

        {/* Holographic Glowing Plasma Sphere */}
        <motion.div
          className="relative w-full h-full rounded-full flex items-center justify-center overflow-hidden transition-all duration-300 p-1"
          style={{
            background: theme.bgGradient,
            boxShadow: theme.shadow,
          }}
          animate={{
            scale: 1 + amplitude * 0.22,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          {/* Glass Specular Reflection Overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-white/35 pointer-events-none" />

          {/* Animated Internal Swirl Accent */}
          <motion.div
            className="absolute inset-2 rounded-full border border-white/25 pointer-events-none"
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          />

          {/* Glowing Center Core */}
          <motion.div
            className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-white/95 backdrop-blur-md ${theme.coreGlow} flex items-center justify-center z-10`}
            animate={{
              scale: state === 'speaking' ? [1, 1.25, 1] : state === 'listening' ? [1, 1.12, 1] : 1,
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full ${theme.coreBg} shadow-[0_0_18px_#ffffff]`} />
          </motion.div>
        </motion.div>
      </div>

      {/* State Badge with Pink Neon Drop Shadow */}
      <div className="mt-8 sm:mt-10 text-center pointer-events-none">
        <span className={`text-xs sm:text-sm tracking-[0.45em] font-black uppercase font-mono ${theme.textColor} ${theme.textShadow}`}>
          {theme.label}
        </span>
      </div>
    </div>
  );
};
