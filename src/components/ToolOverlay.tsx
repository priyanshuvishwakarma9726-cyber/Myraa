/**
 * ToolOverlay - Displays floating visual cards when Myraa executes browser tools
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExecutedToolAction } from '../types';
import { ExternalLink, Globe, MapPin, Search, Loader2, X } from 'lucide-react';

interface ToolOverlayProps {
  actions: ExecutedToolAction[];
  onDismiss: (id: string) => void;
  onOpenUrlInBrowserModal?: (url: string) => void;
}

export const ToolOverlay: React.FC<ToolOverlayProps> = ({ actions, onDismiss, onOpenUrlInBrowserModal }) => {
  if (actions.length === 0) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 w-full max-w-sm px-4 flex flex-col gap-2.5 pointer-events-none">
      <AnimatePresence>
        {actions.map((action) => {
          const isSearch = action.name === 'searchGoogle';
          const isMaps = action.name === 'openMaps';
          const isWebsite = action.name === 'openWebsite';

          const getIcon = () => {
            if (isSearch) return <Search className="w-4 h-4 text-cyan-300" />;
            if (isMaps) return <MapPin className="w-4 h-4 text-emerald-300" />;
            return <Globe className="w-4 h-4 text-fuchsia-300" />;
          };

          const getTitle = () => {
            if (isSearch) return `Google Search: "${action.args.query}"`;
            if (isMaps) return `Google Maps: "${action.args.location}"`;
            if (isWebsite) return `Website: ${action.args.url}`;
            return action.name;
          };

          const getActionUrl = () => {
            if (isSearch) return `https://www.google.com/search?q=${encodeURIComponent(String(action.args.query || ''))}`;
            if (isMaps) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(String(action.args.location || ''))}`;
            if (isWebsite) {
              const url = String(action.args.url || '');
              return /^https?:\/\//i.test(url) ? url : `https://${url}`;
            }
            return '#';
          };

          return (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              className="pointer-events-auto bg-[#0d091f]/90 backdrop-blur-2xl border border-fuchsia-500/40 rounded-2xl p-3.5 shadow-[0_15px_40px_rgba(0,0,0,0.8),0_0_20px_rgba(217,70,239,0.2)] flex items-center justify-between gap-3 text-slate-100"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-xl bg-gradient-to-tr from-fuchsia-500/20 via-purple-500/20 to-cyan-500/20 border border-fuchsia-400/40 shrink-0">
                  {getIcon()}
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white truncate">{getTitle()}</span>
                  </div>
                  <span className="text-[11px] text-fuchsia-200/80 truncate">
                    {action.resultMessage || 'Executing browser action...'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {action.status === 'executing' ? (
                  <Loader2 className="w-4 h-4 text-cyan-300 animate-spin" />
                ) : (
                  <>
                    {onOpenUrlInBrowserModal && (
                      <button
                        onClick={() => onOpenUrlInBrowserModal(getActionUrl())}
                        className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-cyan-500/30 to-teal-500/30 hover:from-cyan-500/40 hover:to-teal-500/40 text-cyan-200 border border-cyan-400/50 font-bold text-xs transition-colors cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.2)]"
                        title="View In-App"
                      >
                        Preview
                      </button>
                    )}
                    <a
                      href={getActionUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white border border-white/20 transition-colors"
                      title="Open in Browser"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </>
                )}

                <button
                  onClick={() => onDismiss(action.id)}
                  className="p-1.5 rounded-xl hover:bg-white/15 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
