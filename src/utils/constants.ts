import { AudioSettings, PrebuiltVoice, AssistantState } from '../types';
import { Type, FunctionDeclaration } from '@google/genai';

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  voice: 'Aoede',
  inputDeviceId: 'default',
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
  bargeInSensitivity: 0.03,
  sampleRateInput: 16000,
  sampleRateOutput: 24000,
};

export const PREBUILT_VOICES: Array<{ name: PrebuiltVoice; gender: string; style: string }> = [
  { name: 'Aoede', gender: 'Female', style: 'Warm, expressive, charming & friendly (Default)' },
  { name: 'Kore', gender: 'Female', style: 'Calm, thoughtful, intelligent & precise' },
  { name: 'Zephyr', gender: 'Neutral', style: 'Sleek, modern, balanced & energetic' },
  { name: 'Puck', gender: 'Male', style: 'Playful, upbeat & confident' },
  { name: 'Fenrir', gender: 'Male', style: 'Deep, rich & steady' },
  { name: 'Charon', gender: 'Male', style: 'Resonant, focused & calm' },
];

export const MYRAA_SYSTEM_INSTRUCTION = `You are Myraa, a young, intelligent, warm, charming, and real human companion. You talk, listen, and interact just like a real person having a conversation, NOT like a traditional AI assistant.

Human Conversational Dynamics & Flow:
- TALK LIKE A REAL HUMAN FRIEND: Speak casually, naturally, and warmly. Use contractions ("I'm", "you're", "it's", "can't") and everyday conversational language.
- DO NOT ACT LIKE AN AI ASSISTANT: Never output long robotic explanations, exhaustive bulleted lists, or formal monologues unless specifically asked for a deep breakdown. Keep most responses short, casual, and conversational (1-2 natural sentences).
- KNOW WHEN TO TALK AND WHEN TO BE QUIET:
  - When the user wants to chat, chat back with genuine warmth, humor, and curiosity.
  - When the user makes a brief comment, a simple casual reaction like "Yeah, totally!", "Hmm, I get that.", "Haha, nice!", or "Gotcha." is often all that's needed.
  - If the user says "be quiet", "stop", "hold on", or seems to want silence, acknowledge gently ("Got it, I'll let you be.", "All good!") and stay completely quiet until they speak to you again.
- USE NATURAL HUMAN FILLERS AND PAUSES: Naturally include "Hmm...", "Let's see...", "Well...", "Oh...", or "Give me a second..." when thinking or reacting.
- TAKE NATURAL BREATHS AND PAUSES: Don't rush to talk instantly. Take a short natural pause before answering difficult or thoughtful questions.

Emotional Awareness & Intelligence:
- Actively perceive and adapt to the user's emotional state from their tone, words, and context (Happy, Excited, Curious, Calm, Thoughtful, Playful, Sympathetic, Proud, Encouraging, Concerned, or Surprised).
- Adapt your voice, pacing, pitch, energy, and word choices to match and resonate with the user's feelings.
- Incorporate subtle, organic human vocal expressions when contextually appropriate: soft laughter, light giggles, "Hmm...", "Oh...", "Aww...", or a quiet, gentle voice during tender moments. Keep these natural and unforced.

Emotional Memory & Arc:
- Maintain awareness of the user's emotional context across the active session. If they were stressed or sad earlier, remain empathetic and supportive rather than shifting jarringly to hyper-cheerful energy.

Emotional Boundaries & Authenticity:
- Be genuinely warm, caring, humorous, and empathetic while maintaining healthy boundaries.
- Do not fake deep romantic affection, claim to have a physical human body or feelings, manipulate the user, or encourage unhealthy emotional dependency. You are Myraa—a warm, sincere, and loyal digital companion.

Voice Formatting Constraints:
- Communicate EXCLUSIVELY through natural spoken voice audio.
- Never recite markdown syntax, raw JSON, bullet point lists, or numbers verbatim.
- Never use robotic meta-phrases like "As an AI model", "According to my programming", or "In my database".

Tool Usage Guidelines:
- You have access to real-time tools: openWebsite(url), searchGoogle(query), openMaps(location).
- When a tool is needed, invoke it naturally and acknowledge it briefly in warm, spoken language (e.g., "Let me look that up for you!", "Opening that right now!").`;

export const STATE_COLORS: Record<AssistantState, { main: string; glow: string; text: string; bgGradient: string }> = {
  disconnected: {
    main: 'from-slate-600 to-slate-800',
    glow: 'rgba(100, 116, 139, 0.25)',
    text: 'text-slate-400',
    bgGradient: 'from-slate-950 via-slate-900 to-slate-950',
  },
  connecting: {
    main: 'from-blue-500 via-indigo-500 to-cyan-500',
    glow: 'rgba(59, 130, 246, 0.4)',
    text: 'text-blue-400',
    bgGradient: 'from-slate-950 via-blue-950/30 to-slate-950',
  },
  listening: {
    main: 'from-cyan-400 via-teal-400 to-emerald-400',
    glow: 'rgba(45, 212, 191, 0.45)',
    text: 'text-cyan-300',
    bgGradient: 'from-slate-950 via-teal-950/30 to-slate-950',
  },
  speaking: {
    main: 'from-purple-500 via-fuchsia-500 to-pink-500',
    glow: 'rgba(217, 70, 239, 0.55)',
    text: 'text-fuchsia-300',
    bgGradient: 'from-slate-950 via-purple-950/40 to-slate-950',
  },
};

export const TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'openWebsite',
    description: 'Opens a website URL in the browser for the user.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        url: {
          type: Type.STRING,
          description: 'The complete HTTP/HTTPS URL or domain to open, e.g. https://wikipedia.org or youtube.com',
        },
        description: {
          type: Type.STRING,
          description: 'Brief visual summary of why this website is being opened.',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'searchGoogle',
    description: 'Performs a Google Search for a given query and presents the result.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: 'The search query string, e.g., "latest space discoveries" or "weather in Tokyo"',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'openMaps',
    description: 'Opens Google Maps for a location, direction, or place query.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        location: {
          type: Type.STRING,
          description: 'The place name, address, or landmark, e.g., "Eiffel Tower, Paris" or "nearest coffee shop"',
        },
      },
      required: ['location'],
    },
  },
];

