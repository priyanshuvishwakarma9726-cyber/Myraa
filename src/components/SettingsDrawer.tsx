import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PrebuiltVoice } from '../types';
import { PREBUILT_VOICES } from '../utils/constants';
import { X, Volume2, Mic, Check, Sliders } from 'lucide-react';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedVoice: PrebuiltVoice;
  onSelectVoice: (voice: PrebuiltVoice) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isSpeakerMuted: boolean;
  onToggleSpeakerMute: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  selectedVoice,
  onSelectVoice,
  isMuted,
  onToggleMute,
  isSpeakerMuted,
  onToggleSpeakerMute,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-[#0d131d] border border-white/10 rounded-3xl shadow-2xl p-6 text-slate-100 flex flex-col gap-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                <Sliders className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold tracking-wide">Myraa Settings</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Voice Selection */}
          <div className="flex flex-col gap-3">
            <label className="text-xs uppercase tracking-widest font-mono text-cyan-400 font-semibold">
              Select Voice Tone
            </label>
            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
              {PREBUILT_VOICES.map((v) => {
                const isSelected = selectedVoice === v.name;
                return (
                  <button
                    key={v.name}
                    onClick={() => onSelectVoice(v.name as PrebuiltVoice)}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all text-left cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/70'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-sm flex items-center gap-2">
                        <span>{v.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/60">
                          {v.gender}
                        </span>
                      </div>
                      <div className="text-xs text-white/40">{v.style}</div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-cyan-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Toggles */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={onToggleMute}
              className={`flex items-center gap-2 justify-center p-3 rounded-2xl border transition-all cursor-pointer text-xs font-semibold ${
                isMuted
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80'
              }`}
            >
              <Mic className="w-4 h-4" />
              <span>{isMuted ? 'Mic Muted' : 'Mic Active'}</span>
            </button>

            <button
              onClick={onToggleSpeakerMute}
              className={`flex items-center gap-2 justify-center p-3 rounded-2xl border transition-all cursor-pointer text-xs font-semibold ${
                isSpeakerMuted
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{isSpeakerMuted ? 'Muted' : 'Speaker Active'}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
