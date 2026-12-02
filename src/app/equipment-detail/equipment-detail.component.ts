import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { EquipmentService } from '../services/equipment.service';
import { SeoService } from '../services/seo.service';
import { AuthorService } from '../services/author.service';
import { ReactionsService, ReactionType } from '../services/reactions.service';
import { toSlug } from '../utils/slug.util';
import { withPostDates } from '../utils/date.util';
import { prepareArticleBody } from '../utils/article-html.util';
import { shareImageFor } from '../utils/share-image';
import { SITE_URL, authorPageUrl, breadcrumbSchema, pageUrlFor, productReviewSchema } from '../utils/schema';
import { CategoryMenuGroup } from '../components/category-menu/category-menu.component';

@Component({
  selector: 'app-equipment-detail',
  templateUrl: './equipment-detail.component.html',
  styleUrls: ['./equipment-detail.component.css'],
  standalone: false
})
export class EquipmentDetailComponent implements OnInit {

  equipment: any = null;

  /**
   * True until the lookup finishes, either way.
   *
   * Without it the template's *ngIf="!equipment" was true from the first
   * frame, so every visitor saw "Equipment not found" flash before the
   * guide arrived.
   */
  isLoading = true;

  /**
   * The API answered that no published guide has this slug — as opposed to a
   * lookup that failed, which says nothing about whether the guide exists.
   */
  notFound = false;

  /**
   * On the server a missing guide may only mean the lookup failed, and that
   * HTML is what crawlers read. So unless the API confirmed it, "not found"
   * waits for the browser's own lookup. While loading, the site-wide loader
   * is on screen; the page has none of its own.
   */
  get showNotFound(): boolean {
    return !this.isLoading && !this.equipment &&
      (isPlatformBrowser(this.platformId) || this.notFound);
  }

  /** Other guides in the same categories, shown under the article. */
  relatedEquipment: any[] = [];

  /** Equipment categories for the mobile menu. */
  menuGroups: CategoryMenuGroup[] = [];

  /** Shows "Copied!" for a moment after the copy-link button is used. */
  copied = false;

  /* ---------------- REACTIONS ---------------- */

  likes = 0;
  dislikes = 0;

  /** This viewer's own choice, remembered so they cannot vote twice. */
  myReaction: ReactionType | null = null;

  /** Dislike counts are for the admin only; likes are public. */
  isAdmin = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: EquipmentService,
    private sanitizer: DomSanitizer,
    private seo: SeoService,
    private authorService: AuthorService,
    private reactions: ReactionsService,
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject(DOCUMENT) private document: Document
  ) { }

  private loadReactions(id: number) {
    this.reactions.counts('equipment', id).subscribe({
      next: res => {
        this.likes = res?.likes || 0;
        this.dislikes = res?.dislikes || 0;
      },
      // The counts keep their starting value rather than vanishing when the
      // request fails.
      error: () => { }
    });
  }

  /** Records a like or dislike, or withdraws one already given. */
  react(type: ReactionType) {
    const id = this.equipment?.equipmentID;
    if (!id || !isPlatformBrowser(this.platformId)) return;

    // Clicking the same button again withdraws the vote.
    const next = this.myReaction === type ? null : type;

    const counts = this.reactions.applyChange(
      { likes: this.likes, dislikes: this.dislikes }, this.myReaction, next);
    this.likes = counts.likes;
    this.dislikes = counts.dislikes;

    this.myReaction = next;
    this.reactions.remember('equipment', id, next);

    if (next) {
      this.reactions.submit('equipment', id, next).subscribe({ error: () => { } });
    }
  }

  /** URL segment of the author page for the byline. */
  authorSlug(name: string): string {
    return this.authorService.slugFor(name);
  }

  ngOnInit(): void {
    // Loads (and caches) the name-to-slug map the byline links with.
    this.authorService.names().subscribe();

    this.service.getCategories().subscribe({
      next: res => this.menuGroups = this.service.categoryMenuGroups(this.service.buildCategoryTree(res)),
      error: () => this.menuGroups = []
    });

    // A link to another guide (Related Equipment) keeps this component and
    // only changes the route's slug, so ngOnInit would not run again. The
    // resolver fetches each guide, and it arrives here: once on the first
    // load, then once per guide opened.
    this.route.data.subscribe(data => {
      this.showRoute(this.route.snapshot.paramMap.get('title'), data['guide']);
    });
  }

  /** Shows the guide a route names, starting clean from whatever was shown before. */
  private showRoute(slug: string | null, resolved: any): void {
    this.equipment = null;
    this.isLoading = true;
    this.notFound = false;
    this.relatedEquipment = [];
    this.likes = 0;
    this.dislikes = 0;
    this.myReaction = null;
    this.copied = false;

    // Site-wide JSON-LD only until the guide loads, so the previous page's
    // entities are never left attached to this one — or to a missing guide.
    this.seo.setPageSchema([]);

    if (!slug) { this.isLoading = false; return; }

    // EquipmentDetailResolver fetched the guide before the page opened — the
    // way an article's resolver does — so it is shown at once, with no
    // "Loading guide…" of the page's own on the way in.
    if (resolved?.guide) {
      this.showGuide(resolved.guide, slug);
      return;
    }

    if (resolved?.notFound) {
      this.markNotFound();
      return;
    }

    // The resolver could not reach the API: the page looks the guide up
    // itself, showing its loader meanwhile.
    this.service.findBySlug(slug).subscribe({
      error: () => { this.isLoading = false; },
      next: guide => guide ? this.showGuide(guide, slug) : this.markNotFound()
    });
  }

  /** No published guide has this slug: shown as such, with its own title. */
  private markNotFound(): void {
    this.isLoading = false;
    this.notFound = true;
    this.seo.setPageMeta('Equipment not found | YT Creator',
      'This equipment guide may have been moved or removed.');
  }

  /** Renders one guide: its content, title and description, JSON-LD and votes. */
  private showGuide(res: any, slug: string): void {
    const id = res.equipmentID;
    const cats = res.categories || [];
    const main = cats.find((c: any) => !c.parentCategoryID);
    const sub = cats.find((c: any) => c.parentCategoryID);

    // withPostDates turns the API's zone-less UTC values into real Dates
    // and works out whether an "Updated" stamp is worth showing.
    this.isLoading = false;
    this.equipment = withPostDates({
      ...res,
      category: main?.name || '',
      // "Others" alone is meaningless, so it takes its parent's name.
      subCategory: sub
        ? this.service.subCategoryName(sub.name, main?.name || '')
        : '',
      // Description is HTML from the editor — trust it so it renders formatted.
      content: this.sanitizer.bypassSecurityTrustHtml(prepareArticleBody(res.description || ''))
    });

    // The guide supplies its own title and description, overriding the
    // route default AppComponent applied on navigation.
    // Third argument is the bare topic title - what a shared link shows.
    this.seo.setPageMeta(
      `${res.title} | Creator Equipment | YT Creator`,
      res.shortDescription,
      res.title
    );

    // A shared link carries the guide's picture.
    this.seo.setShareImage(shareImageFor(res, res.description));

    // The product the guide reviews, with the guide as its Review (and
    // the rating it shows), plus the breadcrumb trail above the guide.
    this.seo.setPageSchema([
      ...productReviewSchema(res, pageUrlFor(this.router.url),
        res.authorName ? authorPageUrl(this.authorSlug(res.authorName)) : null),
      ...breadcrumbSchema([
        { name: 'Home', url: SITE_URL },
        { name: 'Equipment', url: `${SITE_URL}equipment` },
        { name: res.title }
      ])
    ]);

    // Browser only: the vote is per-visitor state, and SSR has no
    // localStorage to read a previous choice from.
    if (isPlatformBrowser(this.platformId)) {
      this.isAdmin = this.reactions.isAdmin();
      this.myReaction = this.reactions.remembered('equipment', id);
      this.loadReactions(id);
    }

    this.loadRelated(id, slug);
  }

  /** Same shape as the blog's related-posts list: five title links. */
  loadRelated(id: number, currentSlug: string): void {
    if (!id) { return; }

    this.service.getRelated(id, 8).subscribe({
      next: rows => {
        const seen = new Set<string>([currentSlug]);
        const list: any[] = [];

        for (const row of rows || []) {
          const slug = toSlug(row.title);
          // Two guides can share a title (the URL is built from it), which would
          // otherwise show the same link twice — or link back to this page.
          if (seen.has(slug)) { continue; }
          seen.add(slug);
          list.push({ ...row, slug });
          if (list.length === 5) { break; }
        }

        this.relatedEquipment = list;
      },
      error: () => this.relatedEquipment = []
    });
  }

  /**
   * Opens the platform's share dialog in a new tab. The URL and title are
   * encoded, so a title containing & or ? does not truncate the link.
   * Same behaviour as the blog post page.
   */
  share(platform: string): void {
    if (!isPlatformBrowser(this.platformId)) { return; }

    const url = encodeURIComponent(this.document.location.href);
    const title = encodeURIComponent(this.equipment?.title || '');

    const targets: { [key: string]: string } = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      whatsapp: `https://api.whatsapp.com/send?text=${title}%20${url}`
    };

    const shareUrl = targets[platform];
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'noopener');
    }
  }

  /** Copies this page's URL, showing "Copied!" briefly. */
  copyLink(): void {
    if (!isPlatformBrowser(this.platformId)) { return; }

    navigator.clipboard.writeText(this.document.location.href).then(() => {
      this.copied = true;
      setTimeout(() => this.copied = false, 2000);
    });
  }

}
