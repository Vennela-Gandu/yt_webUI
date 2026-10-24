import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PostService } from '../post.service';
import { toSlug } from '../utils/slug.util';
import { SeoService } from '../services/seo.service';
import { PAGE_META } from '../utils/page-meta';
import { withPostDates } from '../utils/date.util';
import { AuthorService } from '../services/author.service';
import { blogPageFrom, blogViewKey } from '../utils/blog-page.util';


@Component({
    selector: 'app-blog',
    templateUrl: './blog.component.html',
    styleUrls: ['./blog.component.css'],
    standalone: false
})
export class BlogComponent {
  /** The page of the list on screen; the URL's ?page, see utils/blog-page.util. */
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  /**
   * The view on screen, as "category|page", so the same view is never
   * fetched twice — neither the one the route resolver already provided, nor
   * one reached by a category change and a page change arriving together.
   */
  private shownView: string | null = null;
  searchQuery: string = '';
  posts: any[] = [];

  /** True until a load finishes; "No posts found" is only true after. */
  isLoading = true;

  /**
   * The posts could not be fetched. Told apart from a category with no posts,
   * so neither is shown as the other — and a server render never ships
   * "Loading articles…" as if it were the page. In the browser the list is
   * fetched again after hydration and replaces the message.
   */
  loadFailed = false;

  get showNoPosts(): boolean {
    return !this.isLoading && !this.loadFailed && this.posts.length === 0;
  }

  categories: any[] = [];
  isAdmin = false;
  selectedCategoryId: number | null = null;
  selectedCategory: string = '';
  constructor(private route: ActivatedRoute,
    private service: PostService,
    private router: Router,
    private authorService: AuthorService
  ,
    private seo: SeoService) {
    // Loads (and caches) the name-to-slug map the bylines link with.
    this.authorService.names().subscribe();

    // Detect admin route
    this.isAdmin = this.router.url.startsWith('/admin');
    this.currentPage = blogPageFrom(this.route.snapshot.queryParams['page']);

    // The list itself arrives through showList, from ngOnInit.

    this.loadCategories();

    
  }

  loadCategories() {
    this.service.getCategories('blog')
      .subscribe(res => {
        // "Trending" is a virtual category: posts ordered by how often they were opened.
        this.categories = [
          { categoryID: -2, name: 'Trending', slug: 'trending' },
          ...res.map(c => ({
            ...c,
            slug: toSlug(c.name)
          }))
        ];
        // A category change. Its page comes from the URL too: page 1 unless
        // the link carried ?page.
        this.route.params.subscribe(params => {
          this.showList(params['slug'],
            blogPageFrom(this.route.snapshot.queryParams['page']));
        });
      });
  }

  /**
   * Shows one page of one category (or of every post, with no slug) — the
   * single place the first load, a category change and a page change all
   * land. Skipped when that view is already on screen.
   */
  private showList(slug: string | undefined, page: number) {
    this.selectedCategory = slug || '';
    this.currentPage = page;

    // Needs the category list for the name; until it arrives the category
    // subscription in loadCategories applies it instead.
    if (slug && this.categories.length) {
      this.applyCategoryMeta(slug);
    }

    const view = blogViewKey(slug, page);
    if (view === this.shownView) return;

    // The route resolver fetched this very view — on the first load (the
    // server's response, reused by the browser) and on a category change —
    // so it is shown rather than fetched a second time. Without this the
    // page swapped the rendered list for an identical one on every visit,
    // costing a request and a layout shift.
    const resolved = this.route.snapshot.data['blogs'];
    if (resolved?.view === view) {
      if (!resolved.failed) {
        this.shownView = view;
        this.showPage.next(resolved);
        return;
      }

      // The resolver's request failed: say so now rather than leave the
      // loader up, and try once more below.
      this.showPage.error();
    }

    // Fetching a category needs its id from the category list; until that
    // arrives, loadCategories calls back here.
    if (slug && !this.categories.length) return;

    // Not resolved (a page change, a failed resolve, or /admin/blog, which
    // has no resolver): the page fetches it itself.
    this.shownView = view;
    this.loadPosts(slug || "-1");
  }

  /** The query for a pagination link: page 1 is the list's own URL. */
  pageQuery(page: number) {
    return { page: page > 1 ? page : null };
  }

  /** 1…totalPages, for the pagination links. */
  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  /**
   * Title and description for a category page.
   *
   * Built from the category's real name rather than the slug, so
   * "youtube-seo" reads as "YouTube SEO". Without this these pages fell
   * back to the site-wide default, which described none of them.
   */
  private applyCategoryMeta(slug: string) {
    const category = this.categories.find(c => c.slug === slug);

    // Page 2 onwards says so, so each page of the list has its own title.
    const onPage = this.currentPage > 1 ? ` – Page ${this.currentPage}` : '';

    // An unknown slug lists every post, so it takes the blog's own title.
    if (!category) {
      const blog = PAGE_META['blog'];
      this.seo.setPageMeta(blog.title + onPage, blog.description);
      return;
    }

    this.seo.setPageMeta(
      `${category.name} Articles & Guides${onPage} | YT Creator`,
      `${category.name} articles for creators: practical guides, updates and ` +
      `tips you can act on, written from hands-on experience.`,
      category.name
    );
  }

  loadPosts(slug?: string) {
    if (slug === 'trending') {
      this.loadTrendingPosts();
      return;
    }
    var categoryID = -1;
    if (slug != "-1") {
      const category = this.categories.find(c => c.slug === slug);
      if (category) {
        categoryID = category.categoryID;
       
      }
    }
    this.service.getPostsByCategory(this.currentPage,
      this.pageSize,
      this.searchQuery, categoryID)
      .subscribe(this.showPage);

  }
  loadTrendingPosts() {
    this.service.getTrendingPosts(this.currentPage, this.pageSize, this.searchQuery)
      .subscribe(this.showPage);
  }

  /** Where every list request lands, whichever endpoint it came from. */
  private readonly showPage = {
    next: (res: any) => {
      this.isLoading = false;
      this.loadFailed = false;
      this.totalCount = res.totalCount;
      this.posts = res.posts.map((c: any) =>
        withPostDates({ ...c, slug: toSlug(c.title) })
      );
    },
    error: () => {
      this.isLoading = false;
      this.loadFailed = true;
      this.posts = [];
    }
  };

  onCategoryClick(category: any) {
    this.selectedCategory = category;
    const slug = toSlug(category);
    this.router.navigate(['/blog', slug]);
  }

  editPost(postId: number) {
    this.router.navigate(['/admin/edit-post', postId]);
  }



  ngOnInit() {
    // Read the 'q' parameter from the URL on load
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['q'] || '';
      if (this.searchQuery) {
        this.performSearch(this.searchQuery);
      }
    });

    // A page change: a pagination link, or the browser's back and forward
    // buttons. The snapshot already holds the new URL's category.
    this.route.queryParamMap.subscribe(params => {
      this.showList(this.route.snapshot.params['slug'], blogPageFrom(params.get('page')));
    });
  }

  onSearch() {
    this.startSearch();
    this.loadPosts(this.selectedCategory || "-1");
  }
  clear() {
    this.searchQuery = "";
    this.startSearch();
    this.loadPosts("-1");
  }

  /**
   * A search shows its own first page. The ?page of the list it replaced is
   * dropped from the URL, and marking page 1 as shown stops that URL change
   * from fetching the list a second time.
   */
  private startSearch() {
    const hadPage = this.currentPage > 1;
    this.currentPage = 1;
    this.shownView = blogViewKey(this.route.snapshot.params['slug'], 1);

    if (hadPage) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { page: null },
        queryParamsHandling: 'merge'
      });
    }
  }
  performSearch(query: string) {
    // Call your .NET API service here
    console.log('Searching for:', query);
  }

  openPost(name: any) {
    if (name != "-1") {
       const postdetail = this.posts.find(c => c.slug === name);
      if (postdetail) {
        this.router.navigate(['/blog', name, postdetail.postID]);

      }
    }
  }
  get totalPages() {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  /** URL segment of the author page for a byline. */
  authorSlug(name: string): string {
    return this.authorService.slugFor(name);
  }

}
