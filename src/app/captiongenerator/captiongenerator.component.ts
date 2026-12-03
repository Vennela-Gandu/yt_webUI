import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { TeaserService, BLOG_CATEGORY } from '../services/teaser.service';
import { TeaserItem } from '../teaser-list/teaser-list.component';
import { CAPTION_GENERATOR_FAQS } from '../utils/page-faqs';
import { CaptionService } from '../services/caption.service';
import {
  CaptionGenerateRequest,
  CaptionPlatform,
  CaptionResult,
  PlatformCaptionSet
} from '../models/caption.model';

interface PlatformOption {
  name: CaptionPlatform;
  icon: string;
  hint: string;
}

/** The platform-neutral option; it can't be combined with specific platforms. */
const GENERAL: CaptionPlatform = 'General';

/** Per-card UI state, keyed by caption ID. */
interface CardState {
  regenerating: boolean;
  error: string;
  breakdownOpen: boolean;
  copied: '' | 'caption' | 'hashtags';
}

/** The settings a result set was generated with; regeneration reuses these, not the live form. */
type GenerationSettings = Omit<CaptionGenerateRequest, 'platforms' | 'numberOfCaptions'>;

@Component({
  selector: 'app-captiongenerator',
  templateUrl: './captiongenerator.component.html',
  styleUrls: ['./captiongenerator.component.css'],
  standalone: false
})
export class CaptiongeneratorComponent implements OnInit, OnDestroy {
  readonly platformOptions: PlatformOption[] = [
    { name: 'Instagram', icon: 'fa-brands fa-instagram', hint: 'Posts, Reels & carousels' },
    { name: 'Facebook', icon: 'fa-brands fa-facebook-f', hint: 'Pages, groups & profiles' },
    { name: 'LinkedIn', icon: 'fa-brands fa-linkedin-in', hint: 'Professional posts' },
    { name: 'TikTok', icon: 'fa-brands fa-tiktok', hint: 'Short-form video' },
    { name: 'Twitter (X)', icon: 'fa-brands fa-x-twitter', hint: 'Posts up to 280 characters' },
    { name: 'General', icon: 'fa-solid fa-globe', hint: 'Platform-neutral, used on its own' }
  ];

  /** Captions generated per platform (the API allows at most 3). */
  readonly captionsPerPlatform = 3;

  /** Explains an automatic change to the selection (General is exclusive). */
  selectionNotice = '';

  readonly contentTypes = ['Post', 'Reel / Short Video', 'Story', 'Carousel', 'Video', 'Article', 'Announcement', 'Product Promotion'];
  readonly tones = ['Informative', 'Friendly', 'Professional', 'Casual', 'Funny', 'Inspirational', 'Persuasive', 'Emotional'];
  readonly languages = ['English', 'Hindi', 'Hinglish', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Bengali',
    'Gujarati', 'Punjabi', 'Spanish', 'French', 'German', 'Portuguese', 'Arabic'];
  readonly captionLengths = ['Short', 'Medium', 'Long'];

  // ---- form
  topic = '';
  selectedPlatforms = new Set<CaptionPlatform>();
  contentType = 'Post';
  tone = 'Informative';
  language = 'English';
  targetAudience = '';
  captionLength = 'Medium';
  submitted = false;

  // ---- results
  isLoading = false;
  errorMessage = '';
  results: PlatformCaptionSet[] = [];
  activePlatform: CaptionPlatform | null = null;
  scoreDisclaimer = '';
  private settings: GenerationSettings | null = null;
  private cardStates: Record<string, CardState> = {};
  private subs = new Subscription();
  private generateSub?: Subscription;
  private copyTimers: Record<string, ReturnType<typeof setTimeout>> = {};

  /** Questions shown in the FAQ block at the foot of the page. */
  pageFaqs = CAPTION_GENERATOR_FAQS;

  /** Blog posts relevant to this page, teased below the content. */
  latestPosts: TeaserItem[] = [];

  /** The newest published equipment guides. */
  latestEquipment: TeaserItem[] = [];

  constructor(private captionService: CaptionService, private teasers: TeaserService) { }

  ngOnInit(): void {
    this.subs.add(this.teasers.postsIn(BLOG_CATEGORY.socialMedia)
      .subscribe(items => this.latestPosts = items));

    this.subs.add(this.teasers.latestEquipment()
      .subscribe(items => this.latestEquipment = items));
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    this.generateSub?.unsubscribe();
    Object.values(this.copyTimers).forEach(t => clearTimeout(t));
  }

  // ================================================================ platform selection

  isSelected(p: CaptionPlatform): boolean {
    return this.selectedPlatforms.has(p);
  }

  /**
   * General is a platform-neutral set, so it is used on its own: choosing it unselects every
   * other platform, and choosing a specific platform unselects General. The API enforces the same.
   */
  togglePlatform(p: CaptionPlatform): void {
    this.selectionNotice = '';
    if (this.selectedPlatforms.has(p)) {
      this.selectedPlatforms.delete(p);
      return;
    }
    if (p === GENERAL) {
      const cleared = this.selectedPlatforms.size;
      this.selectedPlatforms.clear();
      if (cleared > 0) {
        this.selectionNotice = 'General is a platform-neutral set used on its own, so your other platforms were unselected.';
      }
    } else if (this.selectedPlatforms.delete(GENERAL)) {
      this.selectionNotice = 'General was unselected because it can’t be combined with specific platforms.';
    }
    this.selectedPlatforms.add(p);
  }

  /** Selects every specific platform. General is left out because it can't be combined with them. */
  selectAll(): void {
    this.selectionNotice = '';
    this.selectedPlatforms.delete(GENERAL);
    this.specificPlatforms.forEach(p => this.selectedPlatforms.add(p));
  }

  clearSelection(): void {
    this.selectionNotice = '';
    this.selectedPlatforms.clear();
  }

  get allSelected(): boolean {
    return this.specificPlatforms.every(p => this.selectedPlatforms.has(p));
  }

  private get specificPlatforms(): CaptionPlatform[] {
    return this.platformOptions.map(o => o.name).filter(p => p !== GENERAL);
  }

  get topicMissing(): boolean {
    return !this.topic.trim();
  }

  get platformsMissing(): boolean {
    return this.selectedPlatforms.size === 0;
  }

  // ================================================================ generate

  generateContent(): void {
    this.submitted = true;
    if (this.isLoading || this.topicMissing || this.platformsMissing) return;

    // Keep the UI's platform order regardless of click order.
    const platforms = this.platformOptions.map(o => o.name).filter(p => this.selectedPlatforms.has(p));
    const settings: GenerationSettings = {
      topic: this.topic.trim(),
      contentType: this.contentType,
      tone: this.tone,
      language: this.language,
      targetAudience: this.targetAudience.trim(),
      captionLength: this.captionLength
    };

    this.isLoading = true;
    this.errorMessage = '';
    this.generateSub?.unsubscribe();
    this.generateSub = this.captionService.generate({ ...settings, platforms, numberOfCaptions: this.captionsPerPlatform }).subscribe({
      next: res => {
        this.isLoading = false;
        const sets = res.data?.platforms ?? [];
        if (!sets.some(s => s.success)) {
          this.errorMessage = sets[0]?.error || 'Captions could not be generated. Please try again.';
          return;
        }
        this.settings = settings;
        this.results = sets;
        this.cardStates = {};
        this.scoreDisclaimer = res.data.scoreDisclaimer;
        this.activePlatform = (sets.find(s => s.success) ?? sets[0]).platform;
      },
      error: err => {
        this.isLoading = false;
        this.errorMessage = this.describeError(err, 'Failed to generate captions. Please try again.');
      }
    });
  }

  get activeSet(): PlatformCaptionSet | undefined {
    return this.results.find(r => r.platform === this.activePlatform);
  }

  selectTab(p: CaptionPlatform): void {
    this.activePlatform = p;
  }

  /** Arrow-key navigation between platform tabs. */
  onTabKey(event: KeyboardEvent, index: number): void {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    if (!(event.key in keys) && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const n = this.results.length;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? n - 1 : (index + keys[event.key] + n) % n;
    this.activePlatform = this.results[next].platform;
    setTimeout(() => (document.getElementById(this.tabId(this.activePlatform!)) as HTMLElement | null)?.focus());
  }

  tabId(p: string): string {
    return 'cap-tab-' + this.slug(p);
  }

  panelId(p: string): string {
    return 'cap-panel-' + this.slug(p);
  }

  iconFor(p: CaptionPlatform): string {
    return this.platformOptions.find(o => o.name === p)?.icon ?? 'fa-solid fa-globe';
  }

  // ================================================================ regenerate one caption

  state(id: string): CardState {
    return this.cardStates[id] ??= { regenerating: false, error: '', breakdownOpen: false, copied: '' };
  }

  regenerate(set: PlatformCaptionSet, index: number): void {
    const current = set.captions[index];
    const s = this.state(current.captionId);
    if (s.regenerating || !this.settings) return; // one request per card at a time

    s.regenerating = true;
    s.error = '';
    this.subs.add(this.captionService.regenerate({
      ...this.settings,
      captionId: current.captionId,
      platform: set.platform,
      variationType: current.variationType,
      previousCaption: current.caption,
      guidelineVersion: current.guidelineVersion
    }).subscribe({
      next: res => {
        s.regenerating = false;
        const updated = res.data;
        // The card may have moved if results were replaced meanwhile; find it by ID.
        const i = set.captions.findIndex(c => c.captionId === current.captionId);
        if (!updated || i < 0) return;
        if (updated.captionId !== current.captionId) {
          this.cardStates[updated.captionId] = { ...s, breakdownOpen: false };
        }
        s.breakdownOpen = false;
        set.captions = set.captions.map((c, j) => j === i ? updated : c);
      },
      error: err => {
        s.regenerating = false;
        s.error = this.describeError(err, 'Could not regenerate this caption. Your original caption is unchanged.');
      }
    }));
  }

  toggleBreakdown(c: CaptionResult): void {
    const s = this.state(c.captionId);
    s.breakdownOpen = !s.breakdownOpen;
  }

  // ================================================================ copy

  copyCaption(c: CaptionResult): void {
    this.copy(c.caption, c.captionId, 'caption');
  }

  copyHashtags(c: CaptionResult): void {
    this.copy(c.hashtags.join(' '), c.captionId, 'hashtags');
  }

  private copy(text: string, id: string, what: 'caption' | 'hashtags'): void {
    if (!text || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      const s = this.state(id);
      s.copied = what;
      clearTimeout(this.copyTimers[id]);
      this.copyTimers[id] = setTimeout(() => s.copied = '', 1800);
    }).catch(() => { /* clipboard blocked: nothing to undo */ });
  }

  // ================================================================ score display

  /** Circle circumference for the score ring (r = 26). */
  readonly ringCircumference = 2 * Math.PI * 26;

  ringOffset(score: number): number {
    return this.ringCircumference * (1 - Math.max(0, Math.min(100, score)) / 100);
  }

  scoreBand(score: number): 'high' | 'mid' | 'low' {
    return score >= 80 ? 'high' : score >= 60 ? 'mid' : 'low';
  }

  paramBand(p: { score: number; maxScore: number }): 'high' | 'mid' | 'low' {
    return this.scoreBand(p.maxScore ? (p.score / p.maxScore) * 100 : 0);
  }

  percent(p: { score: number; maxScore: number }): number {
    return p.maxScore ? Math.round((p.score / p.maxScore) * 100) : 0;
  }

  overLimit(c: CaptionResult, set: PlatformCaptionSet): boolean {
    // Hashtags count toward the limit everywhere except Facebook and the General set (same rule as the API).
    const hashtagsCount = set.platform !== 'Facebook' && set.platform !== 'General';
    const counted = hashtagsCount ? c.characterCountWithHashtags : c.characterCount;
    return counted > c.characterLimit;
  }

  trackById(_: number, c: CaptionResult): string {
    return c.captionId;
  }

  // ================================================================ helpers

  private slug(s: string): string {
    return s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-+$/, '');
  }

  private describeError(err: any, fallback: string): string {
    if (err?.status === 0) return 'Could not reach the server. Check your connection and try again.';
    if (err?.status === 429) return err.error?.message || 'Too many requests. Please wait a minute and try again.';
    return err?.error?.message || fallback;
  }
}
