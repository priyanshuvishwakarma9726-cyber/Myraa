/**
 * SettingsModal - Vibe UI Glassmorphic Audio Settings Modal
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AudioSettings, DeviceInfo } from '../types';
import { PREBUILT_VOICES, DEFAULT_AUDIO_SETTINGS } from '../utils/constants';
import { X, Mic, Volume2, Sliders, Sparkles, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings?: AudioSettings;
  onUpdateSettings?: (newSettings: AudioSettings) => void;
  devices?: DeviceInfo[];
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings = DEFAULT_AUDIO_SETTINGS,
  onUpdateSettings = (_s: AudioSettings) => {},
  devices = [],
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="w-full max-w-lg bg-[#0c0c1e]/90 border border-white/15 rounded-3xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(168,85,247,0.2)] text-slate-100 flex flex-col gap-6 max-h-[85vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-fuchsia-500/15 border border-fuchsia-500/30 text-fuchsia-400 shadow-[0_0_15px_rgba(217,70,239,0.3)]">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white tracking-wide">Vibe Audio Configuration</h2>
                <p className="text-xs text-slate-400">Customize voice style, microphone, and barge-in sensitivity</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Voice Persona Selector */}
          <div className="flex flex-col gap-3">
            <label className="text-xs font-mono font-bold uppercase tracking-widest text-fuchsia-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Voice Persona Tone
            </label>

            <div className="grid grid-cols-1 gap-2.5">
              {PREBUILT_VOICES.map((v) => {
                const isSelected = settings.voice === v.name;
                return (
                  <button
                    key={v.name}
                    onClick={() => onUpdateSettings({ ...settings, voice: v.name })}
                    className={`flex items-start justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-fuchsia-500/20 to-purple-500/20 border-fuchsia-400 text-white shadow-[0_0_20px_rgba(217,70,239,0.25)]'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{v.name}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/10">
                          {v.gender}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 mt-1">{v.style}</span>
                    </div>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-fuchsia-500 flex items-center justify-center text-white shrink-0 mt-0.5 shadow-[0_0_10px_rgba(217,70,239,0.8)]">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Microphone Input Selector */}
          <div className="flex flex-col gap-3">
            <label className="text-xs font-mono font-bold uppercase tracking-widest text-pink-400 flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5" />
              Microphone Hardware Input
            </label>

            <select
              value={settings.inputDeviceId}
              onChange={(e) => onUpdateSettings({ ...settings, inputDeviceId: e.target.value })}
              className="w-full bg-black/40 border border-white/15 rounded-2xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-pink-400 cursor-pointer"
            >
              <option value="default">Default System Microphone</option>
              {devices.map((device) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `Microphone ${device.deviceId.slice(0, 5)}`}
                </option>
              ))}
            </select>
          </div>

          {/* Barge-in Sensitivity */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" />
                Interruption Sensitivity
              </label>
              <span className="text-xs text-slate-400 font-mono">
                {Math.round((1 - settings.bargeInSensitivity / 0.1) * 100)}%
              </span>
            </div>

            <input
              type="range"
              min="0.01"
              max="0.1"
              step="0.005"
              value={settings.bargeInSensitivity}
              onChange={(e) => onUpdateSettings({ ...settings, bargeInSensitivity: parseFloat(e.target.value) })}
              className="w-full accent-fuchsia-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">
              Adjust how sensitive Myraa is when you talk over her response to interrupt her.
            </p>
          </div>

          {/* Footer Close Button */}
          <div className="pt-2 border-t border-white/10 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 text-white text-xs font-mono font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-[0_0_20px_rgba(217,70,239,0.4)]"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
