import React from 'react';
import { motion } from 'motion/react';
import { AssistantState } from '../types';
import { Mic, MicOff, Volume2, VolumeX, Settings, Square, Power, Hand } from 'lucide-react';

interface ControlsOverlayProps {
  state: AssistantState;
  onStartSession: () => void;
  onStopSession: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isSpeakerMuted: boolean;
  onToggleSpeakerMute: () => void;
  onOpenSettings: () => void;
  onInterrupt: () => void;
}

export const ControlsOverlay: React.FC<ControlsOverlayProps> = ({
  state,
  onStartSession,
  onStopSession,
  isMuted,
  onToggleMute,
  isSpeakerMuted,
  onToggleSpeakerMute,
  onOpenSettings,
  onInterrupt,
}) => {
  const isConnected = state === 'listening' || state === 'speaking' || state === 'connecting';

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-5 py-3.5 rounded-full bg-gray-900/80 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
    >
      <button onClick={onToggleMute} disabled={!isConnected} className="p-3 rounded-full border bg-white/10 border-white/20 text-gray-200 cursor-pointer transition-colors">
        {isMuted ? <MicOff className="w-5 h-5 text-rose-400" /> : <Mic className="w-5 h-5" />}
      </button>

      {/* Main End / Talk Session Button */}
      <button
        onClick={isConnected ? onStopSession : onStartSession}
        className={`px-8 sm:px-10 h-14 sm:h-16 rounded-full font-bold text-xs sm:text-sm tracking-widest uppercase transition-all duration-300 flex items-center gap-2.5 cursor-pointer ${
          isConnected
            ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-[0_0_25px_rgba(225,29,72,0.4)]'
            : 'bg-white text-black shadow-[0_4px_20px_rgba(255,255,255,0.3)] hover:scale-105'
        }`}
      >
        {isConnected ? (
          <>
            <Square className="w-4 h-4 fill-current" />
            <span>End Session</span>
          </>
        ) : (
          <>
            <Power className="w-4 h-4 text-cyan-600" />
            <span>Talk to Myraa</span>
          </>
        )}
      </button>

      {state === 'speaking' && (
        <button onClick={onInterrupt} className="p-3 rounded-full bg-amber-500/20 border border-amber-500/50 text-amber-300 animate-pulse cursor-pointer">
          <Hand className="w-5 h-5" />
        </button>
      )}

      <button onClick={onToggleSpeakerMute} className="p-3 rounded-full border bg-white/10 border-white/20 text-gray-200 cursor-pointer transition-colors">
        {isSpeakerMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
      </button>

      <button onClick={onOpenSettings} className="p-3 rounded-full bg-white/10 border border-white/20 text-gray-200 cursor-pointer transition-colors">
        <Settings className="w-5 h-5" />
      </button>
    </motion.div>
  );
};
