import { Injectable, inject } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { RENDER_STATS } from './render-stats';

/**
 * Every API request made during a server render. Registered in
 * AppServerModule only, so it never runs in the browser.
 *
 * The User-Agent: the API sits behind Cloudflare, whose bot protection
 * rejects requests that do not identify themselves properly. A browser
 * always sends one; the server's requests get this one — the same the
 * sitemap proxy in server.ts sends, which has reached the API reliably
 * from the live server. It takes effect with withFetch() (AppModule); the
 * xhr2 shim ignores it.
 *
 * The log: resolvers and pages turn a failed request into an empty result,
 * so without this line the reason a server render came back empty never
 * reached the iisnode log.
 */
@Injectable()
export class ServerRequestInterceptor implements HttpInterceptor {

  // Counts failures for server.ts, which then keeps this render out of its
  // page cache. Absent when the app is rendered some other way.
  private readonly stats = inject(RENDER_STATS, { optional: true });

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const identified = req.clone({ setHeaders: { 'User-Agent': 'ytcreator-ssr/1.0' } });

    return next.handle(identified).pipe(
      tap({
        error: err => {
          if (this.stats) this.stats.failedRequests++;
          console.error(
            `SSR API ${err?.status ?? '?'} for ${req.urlWithParams} :: ${err?.message ?? err}`);
        }
      })
    );
  }
}
