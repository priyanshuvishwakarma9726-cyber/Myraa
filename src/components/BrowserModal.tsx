/**
 * BrowserModal - In-app web browser & search drawer
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Search, MapPin, ExternalLink, X, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';

interface BrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialUrl?: string;
  initialMode?: 'search' | 'maps' | 'browser';
}

export const BrowserModal: React.FC<BrowserModalProps> = ({
  isOpen,
  onClose,
  initialUrl = '',
  initialMode = 'browser',
}) => {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [currentUrl, setCurrentUrl] = useState(initialUrl || 'https://wikipedia.org');
  const [mode, setMode] = useState<'search' | 'maps' | 'browser'>(initialMode);
  const [iframeKey, setIframeKey] = useState(0);

  if (!isOpen) return null;

  const handleNavigate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    let target = urlInput.trim();
    if (!target) return;

    if (mode === 'search') {
      target = `https://www.google.com/search?q=${encodeURIComponent(target)}`;
    } else if (mode === 'maps') {
      target = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(target)}`;
    } else {
      if (!/^https?:\/\//i.test(target)) {
        target = `https://${target}`;
      }
    }

    setCurrentUrl(target);
    setIframeKey((prev) => prev + 1);
  };

  const handleOpenExternal = () => {
    window.open(currentUrl, '_blank', 'noopener,noreferrer');
  };

  const setQuickSearch = (query: string) => {
    setMode('search');
    setUrlInput(query);
    const target = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    setCurrentUrl(target);
    setIframeKey((prev) => prev + 1);
  };

  const setQuickMap = (place: string) => {
    setMode('maps');
    setUrlInput(place);
    const target = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
    setCurrentUrl(target);
    setIframeKey((prev) => prev + 1);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-5xl h-[85vh] bg-[#090a0f] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100"
        >
          {/* Header Bar */}
          <div className="p-4 border-b border-white/10 bg-white/5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                {mode === 'search' ? <Search className="w-4 h-4" /> : mode === 'maps' ? <MapPin className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
              </div>
              <span className="font-semibold text-sm tracking-wide text-white">Myraa Browser Companion</span>
            </div>

            {/* Address Bar Form */}
            <form onSubmit={handleNavigate} className="flex-1 max-w-xl flex items-center gap-2 bg-black/40 border border-white/10 rounded-full px-4 py-1.5 focus-within:border-cyan-400 transition-colors">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder={mode === 'search' ? 'Search Google...' : mode === 'maps' ? 'Search location on maps...' : 'Enter website URL (e.g. wikipedia.org)...'}
                className="w-full bg-transparent border-none text-xs text-white focus:outline-none placeholder:text-white/40"
              />
              <button type="submit" className="p-1 rounded-full hover:bg-white/10 text-cyan-400 cursor-pointer">
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIframeKey((prev) => prev + 1)}
                className="p-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
                title="Refresh"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                onClick={handleOpenExternal}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 hover:bg-cyan-400/20 text-cyan-300 font-semibold text-xs cursor-pointer"
                title="Open in new browser tab"
              >
                <span>New Tab</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={onClose}
                className="p-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Shortcuts Bar */}
          <div className="px-4 py-2 border-b border-white/5 bg-black/20 flex items-center gap-2 overflow-x-auto text-xs">
            <span className="text-white/40 text-[10px] uppercase tracking-wider font-bold shrink-0">Quick Shortcuts:</span>
            <button
              onClick={() => setQuickSearch('latest AI technology news')}
              className="px-3 py-1 rounded-full border border-white/10 bg-white/5 hover:bg-cyan-500/20 hover:border-cyan-500/40 text-white/80 hover:text-cyan-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              🔍 AI News Search
            </button>
            <button
              onClick={() => setQuickMap('Eiffel Tower, Paris')}
              className="px-3 py-1 rounded-full border border-white/10 bg-white/5 hover:bg-emerald-500/20 hover:border-emerald-500/40 text-white/80 hover:text-emerald-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              📍 Paris Maps
            </button>
            <button
              onClick={() => {
                setMode('browser');
                setUrlInput('https://wikipedia.org');
                setCurrentUrl('https://wikipedia.org');
                setIframeKey((prev) => prev + 1);
              }}
              className="px-3 py-1 rounded-full border border-white/10 bg-white/5 hover:bg-fuchsia-500/20 hover:border-fuchsia-500/40 text-white/80 hover:text-fuchsia-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              🌐 Wikipedia
            </button>
          </div>

          {/* Main Browser Window Content */}
          <div className="relative flex-1 bg-black/50 overflow-hidden flex flex-col">
            <iframe
              key={iframeKey}
              src={currentUrl}
              title="Browser Preview"
              className="w-full h-full border-none bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />

            {/* Embedded Helper Overlay Banner */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 px-4 py-2 rounded-full bg-slate-900/90 backdrop-blur-md border border-white/15 text-xs text-white/80 flex items-center gap-3 shadow-2xl">
              <span>Note: Some sites restrict embedding. If blank, click:</span>
              <button
                onClick={handleOpenExternal}
                className="px-3 py-1 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs flex items-center gap-1 cursor-pointer transition-all"
              >
                <span>Open Direct Link</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
