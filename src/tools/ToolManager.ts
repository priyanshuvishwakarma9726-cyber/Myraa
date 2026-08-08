/**
 * ToolManager - Central registry & execution manager for Myraa AI tools
 */

import { BrowserTools, ToolResult } from './BrowserTools';
import { ExecutedToolAction, ToolCallPayload, ToolResponsePayload } from '../types';
import { TOOL_DECLARATIONS } from '../utils/constants';

export class ToolManager {
  private onActionExecutedCallbacks: Array<(action: ExecutedToolAction) => void> = [];

  public getToolDeclarations() {
    return TOOL_DECLARATIONS;
  }

  public subscribeActionExecuted(callback: (action: ExecutedToolAction) => void): () => void {
    this.onActionExecutedCallbacks.push(callback);
    return () => {
      this.onActionExecutedCallbacks = this.onActionExecutedCallbacks.filter((cb) => cb !== callback);
    };
  }

  private notifyActionExecuted(action: ExecutedToolAction): void {
    this.onActionExecutedCallbacks.forEach((cb) => cb(action));
  }

  /**
   * Executes a tool call requested by Gemini Live API
   */
  public async executeTool(toolCall: ToolCallPayload): Promise<ToolResponsePayload> {
    const { id, name, args } = toolCall;
    const timestamp = Date.now();

    const actionItem: ExecutedToolAction = {
      id,
      name,
      args,
      timestamp,
      status: 'executing',
    };

    this.notifyActionExecuted(actionItem);

    let result: ToolResult;

    switch (name) {
      case 'openWebsite':
        result = await BrowserTools.openWebsite(
          String(args.url || ''),
          args.description ? String(args.description) : undefined
        );
        break;

      case 'searchGoogle':
        result = await BrowserTools.searchGoogle(String(args.query || ''));
        break;

      case 'openMaps':
        result = await BrowserTools.openMaps(String(args.location || ''));
        break;

      default:
        result = {
          success: false,
          message: `Tool "${name}" is not supported.`,
        };
    }

    const updatedAction: ExecutedToolAction = {
      ...actionItem,
      status: result.success ? 'completed' : 'failed',
      resultMessage: result.message,
    };

    this.notifyActionExecuted(updatedAction);

    return {
      id,
      name,
      response: {
        result: result.message,
        details: result.data || {},
      },
    };
  }
}

export const toolManager = new ToolManager();
