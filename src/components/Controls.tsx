/**
 * Controls - Floating bottom dock capsule matching Dark & Pink theme
 * Features integrated audio visualizer waveform and hot-pink session pill buttons
 */

import React from 'react';
import { motion } from 'motion/react';
import { AssistantState, WaveformData } from '../types';
import { Mic, MicOff, Settings } from 'lucide-react';

interface ControlsProps {
  state: AssistantState;
  isMuted: boolean;
  onToggleCall: () => void;
  onToggleMute: () => void;
  onInterrupt?: () => void;
  onOpenSettings: () => void;
  onOpenBrowser?: (mode?: 'search' | 'maps' | 'browser') => void;
  getWaveformData?: () => WaveformData;
  freqData?: number[];
}

export const Controls: React.FC<ControlsProps> = ({
  state,
  isMuted,
  onToggleCall,
  onToggleMute,
  onInterrupt,
  onOpenSettings,
}) => {
  const isConnected = state !== 'disconnected';

  return (
    <footer className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 w-full max-w-lg px-4 flex flex-col items-center">
      {/* Transparent Bottom Action Bar */}
      <div className="w-full flex items-center justify-between">
        {/* Bottom Section: Action Buttons */}
        <div className="w-full flex items-center justify-between px-2 sm:px-4">
          {/* Circular Mic Button */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={onToggleMute}
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
              isMuted
                ? 'border-red-500/70 bg-red-500/25 text-red-400 shadow-[0_0_16px_rgba(239,68,68,0.5)]'
                : 'border-pink-500/30 bg-pink-500/10 hover:bg-pink-500/20 text-pink-200'
            }`}
            title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
          >
            {isMuted ? <MicOff className="w-5 h-5 text-red-400" /> : <Mic className="w-5 h-5 text-pink-300" />}
          </motion.button>

          {/* Optional Interrupt Button when Speaking */}
          {state === 'speaking' && onInterrupt && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onInterrupt}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 hover:bg-amber-500/30 transition-all flex items-center justify-center cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.4)]"
              title="Interrupt AI Speech"
            >
              <div className="w-3.5 h-3.5 bg-amber-300 rounded-sm" />
            </motion.button>
          )}

          {/* Circular Settings Button */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={onOpenSettings}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-pink-500/30 bg-pink-500/10 hover:bg-pink-500/20 text-pink-200 transition-all flex items-center justify-center cursor-pointer"
            title="Session Settings"
          >
            <Settings className="w-5 h-5 text-pink-200" />
          </motion.button>
        </div>
      </div>
    </footer>
  );
};
