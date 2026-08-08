/**
 * ErrorMessage - Display user-friendly error dialog for permission/network issues
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';

interface ErrorMessageProps {
  message: string | null;
  onDismiss: () => void;
  onRetry?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onDismiss, onRetry }) => {
  if (!message) return null;

  return (
    <AnimatePresence>
      <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-40 w-full max-w-md px-4">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="bg-red-950/90 border border-red-800/80 backdrop-blur-2xl p-4 rounded-2xl shadow-2xl text-red-100 flex items-start gap-3"
        >
          <div className="p-2 rounded-xl bg-red-900/50 text-red-400 shrink-0 mt-0.5 border border-red-700/50">
            <AlertCircle className="w-5 h-5" />
          </div>

          <div className="flex flex-col min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-red-200">Session Notice</h4>
            <p className="text-xs text-red-300/90 mt-1 leading-relaxed">{message}</p>

            <div className="flex items-center gap-2 mt-3">
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-800 hover:bg-red-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry Connection
                </button>
              )}
              <button
                onClick={onDismiss}
                className="px-3 py-1.5 rounded-lg bg-red-900/40 hover:bg-red-900/80 text-red-300 text-xs transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>

          <button
            onClick={onDismiss}
            className="p-1 text-red-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
