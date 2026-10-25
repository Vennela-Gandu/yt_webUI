import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EquipmentService } from '../services/equipment.service';
import { AuthorService } from '../services/author.service';
import { toSlug } from '../utils/slug.util';
import { SeoService } from '../services/seo.service';
import { withPostDates } from '../utils/date.util';
import { equipmentListSchema, pageUrlFor } from '../utils/schema';

@Component({
  selector: 'app-equipment',
  templateUrl: './equipment.component.html',
  styleUrls: ['./equipment.component.css'],
  standalone: false
})
export class EquipmentComponent implements OnInit {

  /* ---------------- SEARCH & FILTER ---------------- */
  searchText = '';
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
   * HTML is what crawlers read. So the server sends the loader, and "No
   * equipment found" waits for the browser's own lookup to confirm it.
   */
  get showLoader(): boolean {
    return this.isLoading ||
      (!isPlatformBrowser(this.platformId) && this.equipments.length === 0);
  }

  get showNoEquipment(): boolean {
    return isPlatformBrowser(this.platformId) &&
      !this.isLoading && this.equipments.length === 0;
  }

  /** Debounce handle: a keystroke must not mean a request. */
  private searchTimer: any = null;

  /* ---------------- DATA (loaded from API) ---------------- */
  categories: any[] = [];   // [{ id, name, subs:[{id,name}] }]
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

    this.service.getCategories().subscribe(res => {
      this.categories = this.service.buildCategoryTree(res);
      this.applyCategoryFromUrl();
    });

    // The categories and the URL arrive independently, so both call the
    // same method and it copes with being run before the other lands.
    this.route.paramMap.subscribe(params => {
      this.categorySlug = params.get('category');
      this.currentPage = 1;
      this.applyCategoryFromUrl();
    });

    this.loadPage();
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
    this.isLoading = true;

    // publishedOnly: a scheduled guide must not appear before its time.
    this.service
      .getList(this.currentPage, this.pageSize, this.searchText,
               this.selectedSubCategoryId, true)
      .subscribe({
        error: () => { this.isLoading = false; },
        next: res => {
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
      // the page's title — a category page sets its own before loading.
      this.seo.setPageSchema(equipmentListSchema(this.seo.pageTitle(),
        pageUrlFor(this.router.url), this.equipments));
        }
      });
  }

  /* ---------------- CURRENT PAGE ---------------- */

  /** The rows the API returned: already filtered and already this page. */
  get paginatedEquipments() {
    return this.equipments;
  }

  get totalPages() {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadPage();
      if (isPlatformBrowser(this.platformId)) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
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

    for (const cat of this.categories) {
      const sub = (cat.subs || []).find(
        (s: any) => toSlug(s.name) === this.categorySlug);

      if (sub) {
        this.selectedSubCategoryId = sub.id;
        // Open the parent so the selected entry is visible in the sidebar.
        this.selectedMainCategoryId = cat.id;
        this.applyCategoryMeta(sub.name);
        this.loadPage();
        return;
      }

      if (toSlug(cat.name) === this.categorySlug) {
        this.selectedSubCategoryId = cat.id;
        this.selectedMainCategoryId = cat.id;
        this.applyCategoryMeta(cat.name);
        this.loadPage();
        return;
      }
    }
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
      this.currentPage = 1;
      this.loadPage();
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
