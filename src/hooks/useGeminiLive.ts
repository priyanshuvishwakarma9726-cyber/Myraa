/**
 * useGeminiLive - Primary orchestration hook for Myraa AI Live Session
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { AssistantState, AudioSettings, ExecutedToolAction, WaveformData, PrebuiltVoice } from '../types';
import { DEFAULT_AUDIO_SETTINGS } from '../utils/constants';
import { AudioStreamer } from '../audio/AudioStreamer';
import { AudioPlayer } from '../audio/AudioPlayer';
import { AudioProcessor } from '../audio/AudioProcessor';
import { LiveSession } from '../services/LiveSession';
import { toolManager } from '../tools/ToolManager';

export function useGeminiLive() {
  const [state, setState] = useState<AssistantState>('disconnected');
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(DEFAULT_AUDIO_SETTINGS);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [executedActions, setExecutedActions] = useState<ExecutedToolAction[]>([]);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const isMutedRef = useRef<boolean>(isMuted);
  const [micVolume, setMicVolume] = useState<number>(0);
  const [aiVolume, setAiVolume] = useState<number>(0);

  // Sync isMutedRef and audioStreamer mute state
  useEffect(() => {
    isMutedRef.current = isMuted;
    if (audioStreamerRef.current) {
      audioStreamerRef.current.setMuted(isMuted);
    }
  }, [isMuted]);

  // Audio references
  const audioStreamerRef = useRef<AudioStreamer | null>(null);
  const audioPlayerRef = useRef<AudioPlayer | null>(null);
  const audioProcessorRef = useRef<AudioProcessor>(new AudioProcessor());
  const liveSessionRef = useRef<LiveSession | null>(null);

  // Handle instant interruption / barge-in
  const handleInterrupt = useCallback(() => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.stopAndClear();
    }
    if (liveSessionRef.current) {
      liveSessionRef.current.sendInterrupt();
    }
    if (audioStreamerRef.current) {
      audioStreamerRef.current.setAiSpeaking(false);
    }
    setState('listening');
  }, []);

  // Initialize AudioPlayer
  useEffect(() => {
    audioPlayerRef.current = new AudioPlayer({
      onPlaybackStarted: () => {
        setState('speaking');
        if (audioStreamerRef.current) {
          audioStreamerRef.current.setAiSpeaking(true);
        }
      },
      onPlaybackEnded: () => {
        setState('listening');
        if (audioStreamerRef.current) {
          audioStreamerRef.current.setAiSpeaking(false);
        }
      },
    });

    audioProcessorRef.current.setAiAnalyser(audioPlayerRef.current.getAnalyserNode());

    return () => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.close();
        audioPlayerRef.current = null;
      }
    };
  }, []);

  // Subscribe to Tool Execution events
  useEffect(() => {
    const unsubscribe = toolManager.subscribeActionExecuted((action) => {
      setExecutedActions((prev) => {
        const index = prev.findIndex((a) => a.id === action.id);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = action;
          return updated;
        }
        return [action, ...prev].slice(0, 5); // Keep last 5 actions
      });
    });

    return unsubscribe;
  }, []);

  // Start Live Session
  const startSession = useCallback(async () => {
    setErrorMessage(null);
    setState('connecting');

    try {
      // 1. Initialize Audio Streamer (Microphone)
      audioStreamerRef.current = new AudioStreamer({
        onAudioData: (base64) => {
          if (!isMutedRef.current && liveSessionRef.current) {
            liveSessionRef.current.sendAudio(base64);
          }
        },
        onVolumeChange: (vol) => {
          setMicVolume(vol);
        },
        onBargeInDetected: () => {
          handleInterrupt();
        },
      });

      audioStreamerRef.current.setBargeInSensitivity(audioSettings.bargeInSensitivity);
      audioStreamerRef.current.setMuted(isMutedRef.current);
      await audioStreamerRef.current.start(audioSettings.inputDeviceId);
      audioProcessorRef.current.setMicAnalyser(audioStreamerRef.current.getAnalyserNode());

      // 2. Initialize WebSocket Live Session
      liveSessionRef.current = new LiveSession({
        onAudioReceived: (base64Audio) => {
          if (audioPlayerRef.current) {
            audioPlayerRef.current.playChunk(base64Audio);
          }
        },
        onInterrupted: () => {
          handleInterrupt();
        },
        onToolCall: async (calls) => {
          for (const call of calls) {
            const toolResponse = await toolManager.executeTool(call);
            if (liveSessionRef.current) {
              liveSessionRef.current.sendToolResponse(toolResponse);
            }
          }
        },
        onStateChange: (status, errorMsg) => {
          if (status === 'connected') {
            setState('listening');
          } else if (status === 'connecting') {
            setState('connecting');
          } else if (status === 'disconnected') {
            setState('disconnected');
          } else if (status === 'error') {
            setState('disconnected');
            setErrorMessage(errorMsg || 'Connection error occurred.');
          }
        },
      });

      liveSessionRef.current.connect(audioSettings.voice);
    } catch (err) {
      console.error('Failed to start Myraa AI session:', err);
      setState('disconnected');

      const errName = err && typeof err === 'object' && 'name' in err ? String((err as { name?: string }).name) : '';
      const errString = err instanceof Error ? err.message : String(err);

      let userMsg = 'Microphone access failed or audio initialization error.';
      if (
        errName === 'NotAllowedError' ||
        errName === 'SecurityError' ||
        errString.toLowerCase().includes('permission') ||
        errString.toLowerCase().includes('denied')
      ) {
        userMsg = 'Microphone permission was denied. Please allow microphone access in your browser site settings or address bar, then click "Retry Connection".';
      } else if (errName === 'NotFoundError' || errString.toLowerCase().includes('not found')) {
        userMsg = 'No microphone device was found. Please plug in a microphone and click "Retry Connection".';
      } else if (errString) {
        userMsg = errString;
      }

      setErrorMessage(userMsg);
      if (audioStreamerRef.current) {
        audioStreamerRef.current.stop();
        audioStreamerRef.current = null;
      }
    }
  }, [audioSettings, isMuted, handleInterrupt]);

  // Stop Session
  const stopSession = useCallback(() => {
    if (liveSessionRef.current) {
      liveSessionRef.current.disconnect();
      liveSessionRef.current = null;
    }

    if (audioStreamerRef.current) {
      audioStreamerRef.current.stop();
      audioStreamerRef.current = null;
    }

    if (audioPlayerRef.current) {
      audioPlayerRef.current.stopAndClear();
    }

    setState('disconnected');
    setMicVolume(0);
    setAiVolume(0);
  }, []);

  // Toggle Mute
  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  // Get current 60fps waveform animation data
  const getWaveformData = useCallback((): WaveformData => {
    return audioProcessorRef.current.getWaveformData();
  }, []);

  // Dismiss tool action banner
  const dismissAction = useCallback((id: string) => {
    setExecutedActions((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const [isSpeakerMuted, setIsSpeakerMuted] = useState<boolean>(false);

  // Active voice
  const selectedVoice = audioSettings.voice;
  const changeVoice = useCallback((voice: PrebuiltVoice) => {
    setAudioSettings((prev) => ({ ...prev, voice }));
  }, []);

  // Speaker mute toggle
  const toggleSpeakerMute = useCallback(() => {
    setIsSpeakerMuted((prev) => !prev);
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  // Active tool
  const activeTool = executedActions.length > 0 ? executedActions[0] : null;

  // Freq data helper array
  const freqData = audioProcessorRef.current ? audioProcessorRef.current.getWaveformData().aiFrequencies : new Array(32).fill(0.1);

  return {
    state,
    audioSettings,
    setAudioSettings,
    selectedVoice,
    changeVoice,
    errorMessage,
    setErrorMessage,
    clearError,
    executedActions,
    activeTool,
    isMuted,
    isSpeakerMuted,
    micVolume,
    aiVolume,
    freqData,
    startSession,
    stopSession,
    toggleMute,
    toggleSpeakerMute,
    handleInterrupt,
    interruptAI: handleInterrupt,
    getWaveformData,
    dismissAction,
  };
}
