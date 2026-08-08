/**
 * ConnectionStatus - Cyber HUD overlay matching Dark & Pink theme:
 * - Top Left: NEURAL LINK + LATENCY in Pink
 * - Top Center: M Y R A A Title
 * - Top Right: VOICE info + HQ STREAM indicator in Pink
 * - Bottom Left: MODEL IDENTITY (GEMINI_3_1_FLASH_LIVE)
 * - Bottom Right: OPERATIONAL MODE (PCM_24KHZ_ACTIVE)
 */

import React from 'react';
import { PrebuiltVoice } from '../types';

interface ConnectionStatusProps {
  voice?: PrebuiltVoice;
  onOpenSettings?: () => void;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ voice = 'Aoede', onOpenSettings }) => {
  return (
    <>
      {/* Top Header HUD Bar */}
      <header className="relative z-20 w-full px-6 py-6 sm:px-12 sm:py-8 flex items-center justify-center pointer-events-none">
        {/* Top Center: M Y R A A Title */}
        <div className="text-center pointer-events-auto">
          <h1
            style={{ fontFamily: 'Georgia, serif' }}
            className="text-2xl sm:text-4xl font-extralight tracking-[0.6em] sm:tracking-[0.8em] text-white uppercase drop-shadow-[0_0_18px_rgba(255,0,127,0.4)]"
          >
            MYRAA
          </h1>
        </div>
      </header>
    </>
  );
};
