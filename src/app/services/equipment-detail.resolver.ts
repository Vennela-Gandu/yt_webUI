import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { EquipmentService } from './equipment.service';

/**
 * The guide for /equipment-detail/<slug>, fetched before the page opens — the
 * way PostResolver fetches a blog article — so the page appears complete
 * behind the site's normal navigation loader, instead of opening empty and
 * showing a "Loading guide…" spinner of its own while it looks the guide up.
 *
 * Resolves to one of:
 *   { guide }          the published guide
 *   { notFound: true } the API answered: no published guide has this slug
 *   { failed: true }   the API could not be reached; the page looks it up
 *                      itself instead
 */
@Injectable({ providedIn: 'root' })
export class EquipmentDetailResolver {

  constructor(private service: EquipmentService) { }

  resolve(route: ActivatedRouteSnapshot) {
    const slug = route.paramMap.get('title') || '';

    return this.service.findBySlug(slug).pipe(
      map(guide => guide ? { guide } : { notFound: true }),
      catchError(() => of({ failed: true }))
    );
  }
}
