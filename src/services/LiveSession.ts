/**
 * LiveSession - WebSocket client managing connection to server-side Gemini Live API
 */

import { ClientWsMessage, LiveSessionMessage, PrebuiltVoice, ToolResponsePayload } from '../types';

export interface LiveSessionCallbacks {
  onAudioReceived: (base64Pcm16: string) => void;
  onInterrupted: () => void;
  onToolCall: (calls: Array<{ id: string; name: string; args: Record<string, unknown> }>) => void;
  onStateChange: (status: 'connected' | 'connecting' | 'disconnected' | 'error', errorMsg?: string) => void;
}

export class LiveSession {
  private ws: WebSocket | null = null;
  private callbacks: LiveSessionCallbacks;
  private isConnected = false;
  private reconnectTimer: number | null = null;
  private autoReconnect = true;

  constructor(callbacks: LiveSessionCallbacks) {
    this.callbacks = callbacks;
  }

  public connect(voice: PrebuiltVoice = 'Aoede'): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.callbacks.onStateChange('connecting');

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live?voice=${encodeURIComponent(voice)}`;

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.callbacks.onStateChange('connected');
        if (this.reconnectTimer) {
          window.clearTimeout(this.reconnectTimer);
          this.reconnectTimer = null;
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const msg: LiveSessionMessage = JSON.parse(event.data);

          switch (msg.type) {
            case 'audio':
              if (msg.audio) {
                this.callbacks.onAudioReceived(msg.audio);
              }
              break;

            case 'interrupted':
              this.callbacks.onInterrupted();
              break;

            case 'toolCall':
              if (msg.functionCalls && msg.functionCalls.length > 0) {
                this.callbacks.onToolCall(msg.functionCalls);
              }
              break;

            case 'status':
              if (msg.status === 'connected') {
                this.callbacks.onStateChange('connected');
              }
              break;

            case 'error':
              console.error('Gemini Live Session error:', msg.error);
              this.callbacks.onStateChange('error', msg.error || 'Live API session error');
              break;
          }
        } catch (e) {
          console.error('Error parsing WebSocket message:', e);
        }
      };

      this.ws.onerror = (err) => {
        console.error('WebSocket connection error:', err);
        this.callbacks.onStateChange('error', 'Network error connecting to Myraa AI server.');
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        this.callbacks.onStateChange('disconnected');

        if (this.autoReconnect && !this.reconnectTimer) {
          this.reconnectTimer = window.setTimeout(() => {
            this.reconnectTimer = null;
            if (this.autoReconnect) {
              this.connect(voice);
            }
          }, 3000);
        }
      };
    } catch (err) {
      console.error('Failed to initialize WebSocket:', err);
      this.callbacks.onStateChange('error', 'Failed to initialize connection');
    }
  }

  public sendAudio(base64Pcm16: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const msg: ClientWsMessage = {
        type: 'audio',
        audio: base64Pcm16,
      };
      this.ws.send(JSON.stringify(msg));
    }
  }

  public sendInterrupt(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const msg: ClientWsMessage = {
        type: 'interrupt',
      };
      this.ws.send(JSON.stringify(msg));
    }
  }

  public sendToolResponse(response: ToolResponsePayload): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const msg: ClientWsMessage = {
        type: 'toolResponse',
        toolResponse: response,
      };
      this.ws.send(JSON.stringify(msg));
    }
  }

  public disconnect(): void {
    this.autoReconnect = false;
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
    this.callbacks.onStateChange('disconnected');
  }

  public getIsConnected(): boolean {
    return this.isConnected;
  }
}
