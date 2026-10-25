import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { EquipmentService } from './equipment.service';
import { blogPageFrom, searchTermFrom } from '../utils/blog-page.util';

/**
 * The guides for /equipment and /equipment/<category>, fetched before the page
 * opens — like the blog list — so the list appears complete behind the site's
 * normal loader, on the way in and on Back from a guide, instead of opening
 * empty and loading again on its own.
 *
 * Resolves to { request, res }: the API's response and the request it
 * answers, in EquipmentComponent.loadPage's "page|search|category" form, so
 * the page uses it only for that very list. Null when there is nothing to
 * resolve (an unknown category) or the API could not be reached — the page
 * then loads the list itself, as before.
 */
@Injectable({ providedIn: 'root' })
export class EquipmentListResolver {

  /** Matches EquipmentComponent.pageSize. */
  private readonly pageSize = 12;

  constructor(private service: EquipmentService) { }

  resolve(route: ActivatedRouteSnapshot) {
    const slug = route.paramMap.get('category');
    const page = blogPageFrom(route.queryParamMap.get('page'));
    const search = searchTermFrom(route.queryParamMap.get('q'));

    // undefined: the URL names a category that does not exist.
    const categoryId$ = slug
      ? this.service.getCategories().pipe(map(flat => {
          const match = this.service.findCategoryBySlug(this.service.buildCategoryTree(flat), slug);
          return match ? (match.sub || match.main).id : undefined;
        }))
      : of(null);

    return categoryId$.pipe(
      switchMap(categoryId => categoryId === undefined
        ? of(null)
        // publishedOnly: a scheduled guide must not appear before its time.
        : this.service.getList(page, this.pageSize, search, categoryId, true).pipe(
            map(res => ({ request: `${page}|${search}|${categoryId}`, res })))),
      catchError(() => of(null))
    );
  }
}
