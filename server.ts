import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { MYRAA_SYSTEM_INSTRUCTION, TOOL_DECLARATIONS } from './src/utils/constants';

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  const server = http.createServer(app);

  // Initialize Google GenAI Client
  const apiKey = process.env.GEMINI_API_KEY || '';
  const ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // REST Health Check Endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      hasApiKey: Boolean(apiKey),
      model: 'gemini-3.1-flash-live-preview',
      timestamp: new Date().toISOString(),
    });
  });

  // WebSocket Server for Gemini Live API Proxy
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const pathname = new URL(request.url || '', `http://${request.headers.host}`).pathname;
    if (pathname === '/api/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', async (clientWs: WebSocket, req) => {
    console.log('[Myraa Server] Client WebSocket connected');

    const urlParams = new URLSearchParams(req.url?.split('?')[1] || '');
    const selectedVoice = urlParams.get('voice') || 'Aoede';

    let liveSession: Awaited<ReturnType<typeof ai.live.connect>> | null = null;

    if (!apiKey) {
      clientWs.send(
        JSON.stringify({
          type: 'error',
          error: 'GEMINI_API_KEY environment variable is missing. Please configure it in Secrets.',
        })
      );
      return;
    }

    try {
      liveSession = await ai.live.connect({
        model: 'gemini-3.1-flash-live-preview',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: selectedVoice,
              },
            },
          },
          systemInstruction: MYRAA_SYSTEM_INSTRUCTION,
          tools: [
            {
              functionDeclarations: TOOL_DECLARATIONS,
            },
          ],
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            try {
              // 1. Audio output payload
              const parts = message.serverContent?.modelTurn?.parts;
              if (parts) {
                for (const part of parts) {
                  if (part.inlineData?.data) {
                    clientWs.send(
                      JSON.stringify({
                        type: 'audio',
                        audio: part.inlineData.data,
                      })
                    );
                  }
                }
              }

              // 2. Interruption event
              if (message.serverContent?.interrupted) {
                clientWs.send(JSON.stringify({ type: 'interrupted' }));
              }

              // 3. Tool Call request from Gemini
              const toolCalls = message.toolCall?.functionCalls;
              if (toolCalls && toolCalls.length > 0) {
                clientWs.send(
                  JSON.stringify({
                    type: 'toolCall',
                    functionCalls: toolCalls.map((call) => ({
                      id: call.id,
                      name: call.name,
                      args: call.args || {},
                    })),
                  })
                );
              }
            } catch (err) {
              console.error('[Myraa Server] Error handling Gemini Live message:', err);
            }
          },
        },
      });

      clientWs.send(JSON.stringify({ type: 'status', status: 'connected' }));
    } catch (err) {
      console.error('[Myraa Server] Failed to connect to Gemini Live API:', err);
      clientWs.send(
        JSON.stringify({
          type: 'error',
          error: `Gemini Live session connection failed: ${err instanceof Error ? err.message : String(err)}`,
        })
      );
      return;
    }

    // Handle messages from client browser
    clientWs.on('message', async (rawData) => {
      if (!liveSession) return;

      try {
        const msg = JSON.parse(rawData.toString());

        if (msg.type === 'audio' && msg.audio) {
          // Stream 16kHz PCM audio chunk to Gemini Live Session
          liveSession.sendRealtimeInput({
            audio: {
              data: msg.audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } else if (msg.type === 'toolResponse' && msg.toolResponse) {
          // Send function call execution response back to Gemini Live
          const { id, name, response } = msg.toolResponse;
          liveSession.sendToolResponse({
            functionResponses: [
              {
                id,
                name,
                response,
              },
            ],
          });
        } else if (msg.type === 'interrupt') {
          // Handle client barge-in / interruption
          // Send empty text realtime input to clear turn
          liveSession.sendRealtimeInput({
            text: '',
          });
        }
      } catch (err) {
        console.error('[Myraa Server] Error processing client WebSocket payload:', err);
      }
    });

    clientWs.on('close', () => {
      console.log('[Myraa Server] Client WebSocket closed');
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // Ignore close errors
        }
        liveSession = null;
      }
    });

    clientWs.on('error', (err) => {
      console.error('[Myraa Server] Client WebSocket error:', err);
    });
  });

  // Serve Vite development assets or static production build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[Myraa Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
