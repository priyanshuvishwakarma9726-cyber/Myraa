import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExecutedToolAction } from '../types';
import { Sparkles, Globe, Search, MapPin, Loader2 } from 'lucide-react';

interface ToolPillProps {
  tool?: ExecutedToolAction | null;
}

export const ToolPill: React.FC<ToolPillProps> = ({ tool }) => {
  if (!tool) return null;

  const getToolIcon = () => {
    switch (tool.toolName) {
      case 'searchGoogle':
        return <Search className="w-3.5 h-3.5 text-cyan-400" />;
      case 'openMaps':
        return <MapPin className="w-3.5 h-3.5 text-emerald-400" />;
      case 'openWebsite':
        return <Globe className="w-3.5 h-3.5 text-purple-400" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-cyan-400" />;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        className="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-slate-900/90 backdrop-blur-xl border border-cyan-500/30 text-xs text-slate-100 flex items-center gap-2.5 shadow-[0_0_20px_rgba(34,211,238,0.2)]"
      >
        <div className="p-1 rounded-full bg-white/5">
          {tool.status === 'executing' ? (
            <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
          ) : (
            getToolIcon()
          )}
        </div>
        <span className="font-semibold text-cyan-300 uppercase tracking-wider text-[10px]">
          {tool.toolName}
        </span>
        <span className="text-white/60 text-xs">
          {tool.status === 'executing' ? 'Executing...' : 'Completed'}
        </span>
      </motion.div>
    </AnimatePresence>
  );
};
