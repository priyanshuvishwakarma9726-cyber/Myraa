import React, { useState } from 'react';
import { useGeminiLive } from './hooks/useGeminiLive';
import { Background } from './components/Background';
import { AssistantOrb } from './components/AssistantOrb';
import { ConnectionStatus } from './components/ConnectionStatus';
import { Controls } from './components/Controls';
import { ToolOverlay } from './components/ToolOverlay';
import { SettingsModal } from './components/SettingsModal';
import { ErrorMessage } from './components/ErrorMessage';
import { BrowserModal } from './components/BrowserModal';

export default function App() {
  const {
    state,
    audioSettings,
    setAudioSettings,
    errorMessage,
    setErrorMessage,
    executedActions,
    isMuted,
    startSession,
    stopSession,
    toggleMute,
    handleInterrupt,
    getWaveformData,
    dismissAction,
  } = useGeminiLive();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBrowserOpen, setIsBrowserOpen] = useState(false);
  const [browserUrl, setBrowserUrl] = useState('');
  const [browserMode, setBrowserMode] = useState<'search' | 'maps' | 'browser'>('browser');

  const handleToggleCall = () => {
    if (state === 'disconnected') {
      startSession();
    } else {
      stopSession();
    }
  };

  const handleOpenBrowser = (mode: 'search' | 'maps' | 'browser' = 'browser', url?: string) => {
    setBrowserMode(mode);
    setBrowserUrl(url || '');
    setIsBrowserOpen(true);
  };

  const handleOpenUrlFromOverlay = (url: string) => {
    handleOpenBrowser('browser', url);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#05020a] text-white flex flex-col justify-between font-sans select-none">
      {/* Deep Teal Atmospheric Canvas Background */}
      <Background state={state} />

      {/* Top Header HUD */}
      <ConnectionStatus
        voice={audioSettings?.voice || 'Aoede'}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Tool Action Notifications Overlay */}
      <ToolOverlay
        actions={executedActions}
        onDismiss={dismissAction}
        onOpenUrlInBrowserModal={handleOpenUrlFromOverlay}
      />

      {/* Center Stage: Glowing AI Disc Orb */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 -mt-10">
        <AssistantOrb
          state={state}
          getWaveformData={getWaveformData}
          onClick={handleToggleCall}
        />
      </main>

      {/* Floating Bottom Control Bar Capsule */}
      <Controls
        state={state}
        isMuted={isMuted}
        onToggleCall={handleToggleCall}
        onToggleMute={toggleMute}
        onInterrupt={handleInterrupt}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenBrowser={handleOpenBrowser}
        getWaveformData={getWaveformData}
      />

      {/* In-App Web Browser Companion Modal */}
      <BrowserModal
        isOpen={isBrowserOpen}
        onClose={() => setIsBrowserOpen(false)}
        initialUrl={browserUrl}
        initialMode={browserMode}
      />

      {/* Voice Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={audioSettings}
        onUpdateSettings={setAudioSettings}
      />

      {/* Error Message Toast */}
      <ErrorMessage
        message={errorMessage}
        onDismiss={() => setErrorMessage(null)}
        onRetry={startSession}
      />
    </div>
  );
}
