import { Type, inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { Observable, of } from 'rxjs';

/**
 * A list resolver that only runs on the public pages.
 *
 * The blog, FAQ and equipment pages are lazily loaded modules that /admin
 * loads too (/admin/blog, /admin/faqs, /admin/equipment). The resolvers fetch
 * the PUBLIC lists (published posts only), while the admin pages fetch their
 * own, which include scheduled posts. Under /admin this resolves to null, and
 * the page loads its list itself, as it did before these pages were lazy.
 */
export function publicOnly(resolver: Type<{ resolve(route: ActivatedRouteSnapshot): Observable<unknown> }>): ResolveFn<unknown> {
  return (route, state) =>
    state.url.startsWith('/admin') ? of(null) : inject(resolver).resolve(route);
}
