/**
 * Background - Dynamic Deep Space Canvas adaptively tuned per AI state:
 * Light Pink in Speaking, Light Blue in Listening, Pure Black in Standby
 */

import React from 'react';
import { motion } from 'motion/react';
import { AssistantState } from '../types';

interface BackgroundProps {
  state: AssistantState;
}

export const Background: React.FC<BackgroundProps> = ({ state }) => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0 bg-[#020204]">
      {/* Animated Aurora Glowing Blobs */}
      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          x: [-20, 20, -20],
          y: [-10, 15, -10],
          opacity: state === 'speaking' ? 0.45 : state === 'listening' ? 0.45 : 0.1,
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] max-w-[700px] max-h-[700px] rounded-full blur-[140px] transition-colors duration-1000 ${
          state === 'speaking'
            ? 'bg-gradient-to-br from-pink-500/35 via-rose-600/30 to-fuchsia-950/20'
            : state === 'listening'
            ? 'bg-gradient-to-br from-sky-400/35 via-blue-500/30 to-cyan-950/20'
            : 'bg-gradient-to-br from-zinc-800/20 via-zinc-900/10 to-transparent'
        }`}
      />

      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          x: [20, -20, 20],
          y: [15, -15, 15],
          opacity: state === 'speaking' ? 0.45 : state === 'listening' ? 0.45 : 0.1,
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute bottom-[-15%] right-[-10%] w-[60vw] h-[60vw] max-w-[700px] max-h-[700px] rounded-full blur-[150px] transition-colors duration-1000 ${
          state === 'speaking'
            ? 'bg-gradient-to-tl from-rose-500/35 via-pink-600/30 to-fuchsia-950/20'
            : state === 'listening'
            ? 'bg-gradient-to-tl from-cyan-400/35 via-sky-500/30 to-indigo-950/20'
            : 'bg-gradient-to-tl from-zinc-800/20 via-zinc-900/10 to-transparent'
        }`}
      />

      {/* Reactive Central Plasma Core Glow */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full blur-[130px] transition-all duration-1000"
        animate={{
          scale: state === 'speaking' ? [1, 1.3, 1] : state === 'listening' ? [1, 1.18, 1] : [1, 1.05, 1],
          opacity: state === 'speaking' ? 0.65 : state === 'listening' ? 0.55 : 0.15,
        }}
        style={{
          background:
            state === 'speaking'
              ? 'radial-gradient(circle, rgba(244,114,182,0.55) 0%, rgba(236,72,153,0.35) 45%, rgba(131,24,67,0.15) 75%, transparent 90%)'
              : state === 'listening'
              ? 'radial-gradient(circle, rgba(56,189,248,0.55) 0%, rgba(14,165,233,0.35) 45%, rgba(3,105,161,0.15) 75%, transparent 90%)'
              : 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, rgba(39,39,42,0.05) 50%, transparent 80%)',
        }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Stardust Matrix Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:38px_38px] opacity-40" />

      {/* Vignette Depth Shadow */}
      <div className="absolute inset-0 bg-radial from-transparent via-[#020204]/60 to-[#020204]" />
    </div>
  );
};
