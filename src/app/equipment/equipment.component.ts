import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EquipmentService } from '../services/equipment.service';
import { AuthorService } from '../services/author.service';
import { toSlug } from '../utils/slug.util';
import { SeoService } from '../services/seo.service';
import { withPostDates } from '../utils/date.util';
import { equipmentListSchema, pageUrlFor } from '../utils/schema';
import { blogPageFrom, searchTermFrom } from '../utils/blog-page.util';
import { keywordsText, pageMetaFor } from '../utils/page-meta';
import { CategoryMenuGroup } from '../components/category-menu/category-menu.component';

@Component({
  selector: 'app-equipment',
  templateUrl: './equipment.component.html',
  styleUrls: ['./equipment.component.css'],
  standalone: false
})
export class EquipmentComponent implements OnInit {

  /* ---------------- SEARCH & FILTER ---------------- */
  /** The text in the search box, as typed. */
  searchText = '';

  /** The search the list on screen shows: the URL's ?q, '' when browsing. */
  activeSearch = '';

  /** The request behind the list on screen; see loadPage. */
  private lastRequest = '';
  selectedMainCategoryId: number | null = null;
  selectedSubCategoryId: number | null = null;

  /** The category slug from the URL, e.g. "dslr-mirrorless-cameras". */
  private categorySlug: string | null = null;

  /* ---------------- PAGINATION ---------------- */
  currentPage = 1;
  pageSize = 12; // number of cards per page

  /** How many guides match the current filters, as reported by the API. */
  totalCount = 0;

  /** True while a page is in flight, so the list can say so. */
  isLoading = true;

  /**
   * On the server an empty list may only mean the lookup failed, and that
   * HTML is what crawlers read. So "No equipment found" waits for the
   * browser's own lookup to confirm it. While loading, the site-wide loader
   * is on screen; the page has none of its own.
   */
  get showNoEquipment(): boolean {
    return isPlatformBrowser(this.platformId) &&
      !this.isLoading && this.equipments.length === 0;
  }

  /** Debounce handle: a keystroke must not mean a request. */
  private searchTimer: any = null;

  /* ---------------- DATA (loaded from API) ---------------- */
  categories: any[] = [];   // [{ id, name, subs:[{id,name}] }]

  /** The categories as the mobile menu shows them. */
  menuGroups: CategoryMenuGroup[] = [];
  equipments: any[] = [];   // [{ equipmentID, title, shortDescription, slug, categoryIDs, ... }]

  /** Edit buttons appear when this page is opened from /admin. */
  isAdmin = false;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private service: EquipmentService,
    private authorService: AuthorService,
    private router: Router,
    private route: ActivatedRoute,
    private seo: SeoService
  ) { }

  ngOnInit(): void {
    // The same check /admin/blog uses: one component, two audiences.
    this.isAdmin = this.router.url.startsWith('/admin');

    // Loads (and caches) the name-to-slug map the bylines link with.
    this.authorService.names().subscribe();

    // Site-wide JSON-LD only until the guides load, so the previous page's
    // entities are never left attached to this one.
    this.seo.setPageSchema([]);

    // The URL's category, search and page, read before anything can load the
    // list: in the browser the category list below can arrive at once (reused
    // from the server render), and loading before this would fetch the wrong
    // list.
    this.categorySlug = this.route.snapshot.paramMap.get('category');
    this.readSearchFromUrl();

    this.service.getCategories().subscribe(res => {
      this.categories = this.service.buildCategoryTree(res);
      this.menuGroups = this.service.categoryMenuGroups(this.categories);
      this.applyCategoryFromUrl();
    });

    // The categories and the URL arrive independently, so both call the
    // same method and it copes with being run before the other lands.
    this.route.paramMap.subscribe(params => {
      this.categorySlug = params.get('category');
      this.readSearchFromUrl();
      this.applyCategoryFromUrl();
    });

    // A search or a page change: typing in the search box, a page button, or
    // the browser's back and forward buttons. The snapshot already holds the
    // new URL's category.
    this.route.queryParamMap.subscribe(() => {
      this.categorySlug = this.route.snapshot.paramMap.get('category');
      this.readSearchFromUrl();
      this.applyCategoryFromUrl();
    });

    // No loadPage() here: the subscriptions above load the list as soon as
    // they can. A call here ran before a category page knew its category,
    // and fetched the whole unfiltered list for nothing.
  }

  /**
   * The search and the page live in the URL (?q=sony&page=2), like a search
   * engine's results: paging through results stays on them, and Back,
   * refresh and a shared link all keep the search until Clear removes it.
   */
  private readSearchFromUrl(): void {
    const query = this.route.snapshot.queryParamMap;
    const term = searchTermFrom(query.get('q'));
    this.activeSearch = term;
    // Leave the box alone while it already says this, so a trailing space
    // being typed is not snatched away.
    if (term !== this.searchText.trim()) {
      this.searchText = term;
    }
    this.currentPage = blogPageFrom(query.get('page'));
  }

  /** Changes the search and/or page by changing the URL; the URL loads it. */
  private navigateToList(query: { q?: string | null; page?: number | null },
                         replaceUrl = false): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: query,
      queryParamsHandling: 'merge',
      replaceUrl
    });
  }

  /**
   * Fetches one page of guides.
   *
   * Previously the page pulled all 75 published guides (99 KB) and sliced 12
   * out of them in the browser, which on a phone meant waiting on a request
   * seven times larger than the page needed. The API already accepts page,
   * search and category, so the filtering happens there and only the rows
   * being shown come down the wire.
   */
  private loadPage(): void {
    // The URL and the category list can both ask for the list; the same
    // request twice in a row is sent once.
    const request = `${this.currentPage}|${this.activeSearch}|${this.selectedSubCategoryId}`;
    if (request === this.lastRequest) return;
    this.lastRequest = request;

    // EquipmentListResolver fetched this very list before the page opened —
    // on the way in, after a category change, and on Back from a guide — so
    // it is shown at once rather than fetched again.
    const resolved = this.route.snapshot.data['guides'];
    if (resolved?.request === request) {
      this.showGuides(resolved.res);
      return;
    }

    this.isLoading = true;

    // publishedOnly: a scheduled guide must not appear before its time.
    this.service
      .getList(this.currentPage, this.pageSize, this.activeSearch,
               this.selectedSubCategoryId, true)
      .subscribe({
        // Forgotten on failure, so asking again does send it.
        error: () => { this.isLoading = false; this.lastRequest = ''; },
        next: res => {
          // A response to an earlier request — overtaken by a newer search,
          // page or category — must not replace the newer list.
          if (request !== this.lastRequest) return;
          this.showGuides(res);
        }
      });
  }

  /** Puts one page of guides on screen, with its CollectionPage JSON-LD. */
  private showGuides(res: any): void {
      this.isLoading = false;
      this.totalCount = res?.totalCount || 0;
      this.equipments = (res.equipments || []).map((e: any) =>
        withPostDates({
          equipmentID: e.equipmentID,
          title: e.title,
          shortDescription: e.shortDescription,
          slug: toSlug(e.title),
          authorName: e.authorName,
          publishedDate: e.publishedDate,
          updatedDate: e.updatedDate,
          categoryIDs: (e.categories || []).map((c: any) => c.categoryID),
          // Sub categories only: the main category name would repeat on every
          // card in a section and adds nothing to the card.
          categoryNames: (e.categories || [])
            .filter((c: any) => c.parentCategoryID)
            // A tag reading just "Others" says nothing; name it after its
            // parent, exactly as the sidebar does.
            .map((c: any) => this.service.subCategoryName(
              c.name,
              (e.categories || []).find(
                (p: any) => p.categoryID === c.parentCategoryID)?.name || ''))
        })
      );

      // CollectionPage JSON-LD listing the guides now on screen, named after
      // the page's title — a category page sets its own before loading — with
      // the main list's search phrases (none on a category page).
      this.seo.setPageSchema(equipmentListSchema(this.seo.pageTitle(),
        pageUrlFor(this.router.url), this.equipments,
        keywordsText(pageMetaFor(this.router.url)?.keywords)));
  }

  /* ---------------- CURRENT PAGE ---------------- */

  /** The rows the API returned: already filtered and already this page. */
  get paginatedEquipments() {
    return this.equipments;
  }

  get totalPages() {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  /**
   * Goes to another page of the list — of the search results while a search
   * is active, since the URL keeps ?q. The router scrolls the new page to
   * the top.
   */
  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.navigateToList({ page: page > 1 ? page : null });
    }
  }

  /** The whole card is clickable, the same as a blog post card. */
  openEquipment(item: any) {
    this.router.navigate(['/equipment-detail', item.slug]);
  }

  /** URL segment of the author page for a byline. */
  authorSlug(name: string): string {
    return this.authorService.slugFor(name);
  }

  /** Opens this guide in the admin editor. */
  editEquipment(equipmentID: number) {
    this.router.navigate(['/admin/equipment-form', equipmentID]);
  }

  /** The URL segment for a category name. */
  categorySlugOf(name: string): string {
    return toSlug(name || '');
  }

  /**
   * Narrows the list to the category named in the URL.
   *
   * Matches a sub-category first, then a main one: equipment records carry
   * both ids, so filtering on either works. An unknown slug simply lists
   * everything rather than showing an empty page.
   */
  private applyCategoryFromUrl() {
    if (!this.categorySlug) {
      this.selectedSubCategoryId = null;
      this.selectedMainCategoryId = null;
      this.loadPage();
      return;
    }

    if (!this.categories.length) return;

    const match = this.service.findCategoryBySlug(this.categories, this.categorySlug);
    if (!match) return;

    const chosen = match.sub || match.main;
    this.selectedSubCategoryId = chosen.id;
    // Open the parent so the selected entry is visible in the sidebar.
    this.selectedMainCategoryId = match.main.id;
    this.applyCategoryMeta(chosen.name);
    this.loadPage();
  }

  /** Title and description built from the category's real name. */
  private applyCategoryMeta(name: string) {
    this.seo.setPageMeta(
      `${name} for Creators | YT Creator`,
      `Reviews and buying guides for ${name.toLowerCase()} — what to look for, ` +
      `what each option is good at, and which suits your budget and content.`,
      name
    );
  }

  /**
   * Runs the search after a short pause.
   *
   * The filtering happens on the server now, so firing on every keystroke
   * would mean a request per character.
   */
  onSearchChange(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      // The term goes into the URL, back to the results' first page. While
      // a search is being refined the URL is replaced rather than added to,
      // so Back does not step through every word typed.
      this.navigateToList({ q: searchTermFrom(this.searchText) || null, page: null },
        !!this.activeSearch);
    }, 350);
  }

  /* ---------------- CATEGORY TOGGLE ---------------- */
  selectMainCategory(id: number) {
    this.selectedMainCategoryId =
      this.selectedMainCategoryId === id ? null : id;
    this.selectedSubCategoryId = null;
    this.currentPage = 1;
  }

  /** Each sub-category is its own page, so this is a navigation. */
  selectSubCategory(name: string) {
    this.router.navigate(['/equipment', this.categorySlugOf(name)]);
  }

  clearFilters() {
    this.searchText = '';
    this.currentPage = 1;

    // The category lives in the URL, so clearing it is a navigation back to
    // the unfiltered list; the param subscription resets the selection.
    this.router.navigate(['/equipment']);
  }
}
