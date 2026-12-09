import { Injectable, inject } from '@angular/core';
import { RENDER_STATS } from './render-stats';
import { SeoService } from './seo.service';

/**
 * Marks the page being rendered as "not found": status 404 on the server
 * (server.ts reads it from RENDER_STATS) and noindex everywhere. Without it a
 * missing page answers 200, which Google reports as a "soft 404".
 */
@Injectable({ providedIn: 'root' })
export class NotFoundStatus {
  private readonly stats = inject(RENDER_STATS, { optional: true });
  private readonly seo = inject(SeoService);

  mark(): void {
    if (this.stats) this.stats.status = 404;
    this.seo.setNoIndex(true);
  }
}
