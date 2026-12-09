import { InjectionToken } from '@angular/core';

/**
 * Per-render bookkeeping, provided by server.ts for each server render.
 * ServerRequestInterceptor counts the API requests that failed, and server.ts
 * only caches a rendered page when none did: pages turn a failed request into
 * an empty list or an error message, and that must not be served to everyone
 * for the next few minutes.
 */
export interface RenderStats {
  failedRequests: number;
  /**
   * The HTTP status the page should be sent with. Set to 404 by a page that
   * found nothing to show (see NotFoundStatus), so a missing page is not
   * reported to search engines as a working one.
   */
  status?: number;
}

export const RENDER_STATS = new InjectionToken<RenderStats>('RENDER_STATS');
