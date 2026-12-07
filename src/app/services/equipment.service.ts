import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, shareReplay, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { toSlug } from '../utils/slug.util';
import { CategoryMenuGroup } from '../components/category-menu/category-menu.component';

@Injectable({ providedIn: 'root' })
export class EquipmentService {
  api = environment.apiBaseUrl.replace(/\/+$/, '') + '/api/equipment';

  constructor(private http: HttpClient) { }

  /**
   * The equipment categories, cached for the session — like the blog's.
   * The list page's resolver and its sidebar both need them, and every guide
   * page shows the same tree, so it is fetched once and shared.
   */
  getCategories(): Observable<any[]> {
    if (!this.categories$) {
      this.categories$ = this.http.get<any[]>(`${this.api}/categories`).pipe(
        shareReplay({ bufferSize: 1, refCount: false })
      );
    }
    return this.categories$;
  }

  private categories$: Observable<any[]> | null = null;

  getList(page: number, pageSize: number, search: string,
    categoryId?: number | null, publishedOnly: boolean = false,
    author?: string) {
    let params: any = { page, pageSize, publishedOnly };
    if (search) params.search = search;
    if (categoryId) params.categoryId = categoryId;
    if (author) params.author = author;
    return this.http.get<any>(`${this.api}/list`, { params });
  }

  getById(id: number) {
    return this.http.get<any>(`${this.api}/${id}`);
  }

  /**
   * The published guide whose URL slug (/equipment-detail/<slug>) this is,
   * or null when there is none. Errors pass through, so a caller can tell a
   * missing guide from an API that could not be reached.
   *
   * The API has no "get by slug", so the slug is resolved against the list.
   * Fetching every guide to do it cost ~99 KB and over a second before
   * anything could render, so the first word of the slug is passed as a
   * search term: the same lookup against a handful of rows. Only when that
   * misses — a title whose first word differs from the slug's — is the full
   * list searched, rather than calling a guide missing when it is not.
   * publishedOnly: a scheduled guide must not be readable by URL before its
   * time — the list page hides it, so the detail page has to as well.
   */
  findBySlug(slug: string): Observable<any | null> {
    const inList = (list: any) =>
      (list?.equipments || []).find((e: any) => toSlug(e.title) === slug);

    return this.getList(1, 50, slug.split('-')[0] || '', null, true).pipe(
      switchMap(list => {
        const match = inList(list);
        return match
          ? of(match)
          : this.getList(1, 1000, '', null, true).pipe(map(inList));
      }),
      switchMap(match => match ? this.getById(match.equipmentID) : of(null))
    );
  }

  add(data: any) {
    return this.http.post<any>(`${this.api}/add`, data);
  }

  update(data: any) {
    return this.http.put(`${this.api}/edit`, data);
  }

  /** Related guides shown under an equipment article. */
  getRelated(id: number, top = 5) {
    return this.http.get<any[]>(`${this.api}/related/${id}`, { params: { top } });
  }

  delete(id: number) {
    return this.http.delete(`${this.api}/${id}`);
  }

  /** The category tree as the mobile categories menu shows it: main categories as headings. */
  categoryMenuGroups(tree: any[]): CategoryMenuGroup[] {
    return (tree || []).map(main => ({
      heading: main.name,
      headingLink: ['/equipment', toSlug(main.name)],
      items: (main.subs || []).map((s: any) => ({ name: s.name, link: ['/equipment', toSlug(s.name)] }))
    }));
  }

  // Flat category rows (CategoryID, Name, ParentCategoryID) -> [{ id, name, subs:[{id,name}] }]
  buildCategoryTree(flat: any[]): any[] {
    return (flat || [])
      .filter(c => !c.parentCategoryID)
      .map(main => ({
        id: main.categoryID,
        name: main.name,
        subs: (flat || [])
          .filter(s => s.parentCategoryID === main.categoryID)
          .map(s => ({
            id: s.categoryID,
            name: this.subCategoryName(s.name, main.name)
          }))
      }));
  }

  /**
   * The display name for a sub-category.
   *
   * Every main category has one called "Others", so on their own the four are
   * indistinguishable in the sidebar — and they all slug to /equipment/others,
   * which left three of the four unreachable by URL. Naming them after their
   * parent makes both the label and the URL unique.
   */
  /**
   * The category a list URL names (/equipment/<slug>), in the tree
   * buildCategoryTree makes: a sub-category first, then a main one, so the
   * list page and its resolver always pick the same. Null when none matches.
   */
  findCategoryBySlug(tree: any[], slug: string): { main: any; sub: any | null } | null {
    for (const main of tree || []) {
      const sub = (main.subs || []).find((s: any) => toSlug(s.name) === slug);
      if (sub) return { main, sub };
      if (toSlug(main.name) === slug) return { main, sub: null };
    }
    return null;
  }

  subCategoryName(name: string, parentName: string): string {
    return /^others?$/i.test((name || '').trim())
      ? `Other ${parentName}`
      : name;
  }
}
