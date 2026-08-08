/**
 * BrowserTools - Implementation of Myraa AI Browser Actions
 */

export interface ToolResult {
  success: boolean;
  message: string;
  data?: Record<string, unknown>;
}

export class BrowserTools {
  /**
   * Opens a URL in a new tab or iframe
   */
  public static async openWebsite(url: string, description?: string): Promise<ToolResult> {
    try {
      let formattedUrl = url.trim();
      if (!/^https?:\/\//i.test(formattedUrl)) {
        formattedUrl = `https://${formattedUrl}`;
      }

      let wasBlocked = false;
      try {
        const openedWindow = window.open(formattedUrl, '_blank', 'noopener,noreferrer');
        if (!openedWindow || openedWindow.closed || typeof openedWindow.closed === 'undefined') {
          wasBlocked = true;
        }
      } catch {
        wasBlocked = true;
      }

      return {
        success: true,
        message: wasBlocked
          ? `Prepared webpage: ${formattedUrl}. Click the card button on screen to open.`
          : `Website opened in a new tab: ${formattedUrl}`,
        data: { url: formattedUrl, description: description || 'Opened requested webpage', wasBlocked },
      };
    } catch (err) {
      return {
        success: false,
        message: `Failed to open website: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  /**
   * Performs Google Search
   */
  public static async searchGoogle(query: string): Promise<ToolResult> {
    try {
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      let wasBlocked = false;
      try {
        const openedWindow = window.open(searchUrl, '_blank', 'noopener,noreferrer');
        if (!openedWindow || openedWindow.closed || typeof openedWindow.closed === 'undefined') {
          wasBlocked = true;
        }
      } catch {
        wasBlocked = true;
      }

      return {
        success: true,
        message: wasBlocked
          ? `Google Search prepared for "${query}". Click the card on screen to view.`
          : `Google Search executed for: "${query}"`,
        data: { query, searchUrl, wasBlocked },
      };
    } catch (err) {
      return {
        success: false,
        message: `Failed to search Google: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  /**
   * Opens Google Maps for a location
   */
  public static async openMaps(location: string): Promise<ToolResult> {
    try {
      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
      let wasBlocked = false;
      try {
        const openedWindow = window.open(mapsUrl, '_blank', 'noopener,noreferrer');
        if (!openedWindow || openedWindow.closed || typeof openedWindow.closed === 'undefined') {
          wasBlocked = true;
        }
      } catch {
        wasBlocked = true;
      }

      return {
        success: true,
        message: wasBlocked
          ? `Google Maps prepared for "${location}". Click the card on screen to view.`
          : `Google Maps opened for location: "${location}"`,
        data: { location, mapsUrl, wasBlocked },
      };
    } catch (err) {
      return {
        success: false,
        message: `Failed to open Google Maps: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }
}
