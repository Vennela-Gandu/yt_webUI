import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ContentIdeasService } from '../services/content-ideas.service';
import { ContentResearchRequest, ContentResearchResponse, ContentSuggestion } from '../models/content-ideas.model';
import { ContentIdeasStateService, ContentToolForm, emptyForm } from './content-ideas-state.service';
import {
  CountryOption, GROWTH_DISCLAIMER, LANGUAGES, TOOLS, ToolConfig, YOUTUBE_CATEGORIES, countryOptions
} from './content-ideas.data';

const MAX_COMPETITORS = 5;

/**
 * One Content Ideas tool: its form, the research run and the results. The
 * route's data names which of the four tools this is.
 */
@Component({
  selector: 'app-content-tool',
  templateUrl: './content-tool.component.html',
  styleUrls: ['./content-tool.component.css'],
  standalone: false
})
export class ContentToolComponent implements OnInit, OnDestroy {

  tool!: ToolConfig;
  form: ContentToolForm = emptyForm();
  result: ContentResearchResponse | null = null;

  readonly countries: CountryOption[] = countryOptions();
  readonly categories = YOUTUBE_CATEGORIES;
  readonly languages = LANGUAGES;
  readonly maxCompetitors = MAX_COMPETITORS;
  readonly disclaimer = GROWTH_DISCLAIMER;

  errors: Record<string, string> = {};
  formError = '';
  loading = false;
  elapsed = 0;
  copied = false;

  private timer: any = null;
  private sub?: Subscription;
  private routeSub?: Subscription;
  private readonly browser: boolean;

  constructor(
    private route: ActivatedRoute,
    private api: ContentIdeasService,
    private state: ContentIdeasStateService,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.browser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.routeSub = this.route.data.subscribe(data => {
      this.tool = TOOLS.find(t => t.key === data['tool']) || TOOLS[0];
      const saved = this.state.get(this.tool.key);
      this.form = { ...saved.form, competitors: [...saved.form.competitors], formats: [...saved.form.formats] };
      this.result = saved.result;
      this.errors = {};
      this.formError = '';
    });
  }

  ngOnDestroy(): void {
    this.stopTimer();
    this.sub?.unsubscribe();
    this.routeSub?.unsubscribe();
  }

  /* ---------------- form helpers ---------------- */

  /** The creator gave their own channel or page: we read it, so the rest is optional. */
  get hasOwnPage(): boolean {
    return (this.tool.channelUrl && !!this.form.channelUrl.trim())
      || (this.tool.instagramUrl && !!this.form.instagramUrl.trim());
  }

  /** Without their own channel or page, every detail field is required. */
  get detailsRequired(): boolean { return !this.hasOwnPage; }

  /** "YouTube channel", "Instagram page" or "YouTube channel or Instagram page". */
  get ownPageName(): string {
    return this.tool.channelUrl && this.tool.instagramUrl ? 'YouTube channel or Instagram page'
      : this.tool.instagramUrl ? 'Instagram page' : 'YouTube channel';
  }

  /** Shorts/Reels and Niche Ideas take a YouTube channel, an Instagram page, or both. */
  get bothPlatforms(): boolean { return this.tool.channelUrl && this.tool.instagramUrl; }

  /** "channel", "page" or "channel and page" — whichever links were entered. */
  get ownPageShort(): string {
    const yt = this.tool.channelUrl && !!this.form.channelUrl.trim();
    const ig = this.tool.instagramUrl && !!this.form.instagramUrl.trim();
    return yt && ig ? 'channel and page' : ig ? 'page' : 'channel';
  }

  /** What we will read, shown once a link is entered. */
  get readingNote(): string {
    const yt = this.tool.channelUrl && !!this.form.channelUrl.trim();
    const ig = this.tool.instagramUrl && !!this.form.instagramUrl.trim();
    const what = yt && ig ? 'both your YouTube channel and your Instagram page' : ig ? 'your Instagram page' : 'your YouTube channel';
    return `We'll read ${what} to build your suggestions. Your details below are now optional.`;
  }

  /** Every detail field this tool asks for is filled in. */
  get detailsComplete(): boolean {
    const t = this.tool;
    const f = this.form;
    return !!f.countryName.trim() && !!f.niche.trim() && !!f.language.trim()
      && (!t.category || !!f.category)
      && (!t.targetAudience || !!f.targetAudience.trim())
      && (!t.formats || f.formats.length > 0);
  }

  /** Nothing entered in either option. */
  private get nothingEntered(): boolean {
    const t = this.tool;
    const f = this.form;
    return !this.hasOwnPage && !f.countryName.trim() && !f.niche.trim() && !f.language.trim()
      && (!t.category || !f.category) && (!t.targetAudience || !f.targetAudience.trim())
      && (!t.formats || f.formats.length === 0);
  }

  /** Clears the "required" errors once an own URL makes the details optional. */
  onOwnUrlInput(field: string): void {
    delete this.errors[field];
    if (this.hasOwnPage) {
      for (const k of ['country', 'category', 'niche', 'language', 'targetAudience', 'formats']) {
        if (this.errors[k]?.endsWith('required.') || this.errors[k]?.startsWith('Choose at least')) delete this.errors[k];
      }
    }
  }

  /** Field labels for the "detected from your channel" note. */
  readonly profileLabels: Record<string, string> = {
    country: 'Country', category: 'Category', niche: 'Niche', language: 'Language', audience: 'Audience'
  };

  get competitorPlaceholder(): string {
    return this.tool.competitorKind === 'instagram' ? 'https://www.instagram.com/…'
      : this.tool.competitorKind === 'youtube' ? 'https://www.youtube.com/@…'
        : 'YouTube or Instagram URL';
  }

  addCompetitor(): void {
    if (this.form.competitors.length < MAX_COMPETITORS) this.form.competitors.push('');
  }

  removeCompetitor(i: number): void {
    this.form.competitors.splice(i, 1);
    delete this.errors['competitorUrls'];
  }

  trackIndex(i: number): number { return i; }

  toggleFormat(f: string): void {
    const i = this.form.formats.indexOf(f);
    if (i >= 0) this.form.formats.splice(i, 1); else this.form.formats.push(f);
    delete this.errors['formats'];
  }

  hasFormat(f: string): boolean { return this.form.formats.includes(f); }

  /* ---------------- validation ---------------- */

  private countryCode(): string | null {
    const v = this.form.countryName.trim().toLowerCase();
    if (!v) return null;
    const match = this.countries.find(c => c.name.toLowerCase() === v || c.code.toLowerCase() === v);
    return match?.code ?? null;
  }

  private static host(url: string): string | null {
    try {
      const u = new URL(url.trim());
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
      return u.hostname.toLowerCase().replace(/^(www|m)\./, '');
    } catch { return null; }
  }

  private static isYouTube(url: string): boolean {
    const h = ContentToolComponent.host(url);
    return h === 'youtube.com' || h === 'youtu.be';
  }

  private static isInstagram(url: string): boolean {
    return ContentToolComponent.host(url) === 'instagram.com';
  }

  private validate(): boolean {
    const e: Record<string, string> = {};
    const t = this.tool;
    const f = this.form;

    const channel = t.channelUrl ? f.channelUrl.trim() : '';
    const insta = t.instagramUrl ? f.instagramUrl.trim() : '';
    if (channel && !ContentToolComponent.isYouTube(channel)) e['channelUrl'] = 'Enter a YouTube link, e.g. https://www.youtube.com/@yourchannel';
    if (insta && !ContentToolComponent.isInstagram(insta)) e['instagramUrl'] = 'Enter an Instagram link, e.g. https://www.instagram.com/yourpage';

    // A typed country must be one from the list, required or not.
    if (f.countryName.trim() && !this.countryCode()) e['country'] = 'Choose a country from the list.';
    if (f.niche.length > 120) e['niche'] = 'Keep this under 120 characters.';

    if (this.detailsRequired) {
      if (!f.countryName.trim()) e['country'] = 'Country is required.';
      if (t.category && !f.category) e['category'] = 'Category is required.';
      if (!f.niche.trim()) e['niche'] = `${t.nicheLabel} is required.`;
      if (!f.language.trim()) e['language'] = 'Language is required.';
      if (t.targetAudience && !f.targetAudience.trim()) e['targetAudience'] = 'Target audience is required.';
      if (t.formats && f.formats.length === 0) e['formats'] = 'Choose at least one format.';
    }

    const competitors = f.competitors.map(c => c.trim()).filter(Boolean);
    const badCompetitor = competitors.find(c =>
      t.competitorKind === 'youtube' ? !ContentToolComponent.isYouTube(c)
        : t.competitorKind === 'instagram' ? !ContentToolComponent.isInstagram(c)
          : !ContentToolComponent.isYouTube(c) && !ContentToolComponent.isInstagram(c));
    if (badCompetitor) {
      e['competitorUrls'] = t.competitorKind === 'youtube' ? 'Competitor URLs must be YouTube channel links.'
        : t.competitorKind === 'instagram' ? 'Competitor URLs must be Instagram page links.'
          : 'Competitor URLs must be YouTube or Instagram links.';
    }

    if (f.language.length > 40) e['language'] = 'Keep this under 40 characters.';
    if (f.targetAudience.length > 150) e['targetAudience'] = 'Keep this under 150 characters.';
    if (f.additionalContext.length > 600) e['additionalContext'] = 'Keep this under 600 characters.';

    this.errors = e;
    return Object.keys(e).length === 0;
  }

  /* ---------------- research ---------------- */

  submit(): void {
    if (this.loading) return;
    this.formError = '';
    if (!this.validate()) {
      if (this.nothingEntered) {
        // Neither option started: one message, and the cursor in the link field.
        this.errors = {};
        this.formError = `Enter your ${this.ownPageName} URL (Option 1), or fill in your details (Option 2).`;
        if (this.browser) {
          setTimeout(() => document.getElementById(this.tool.channelUrl ? 'ci-channel' : 'ci-instagram')?.focus(), 50);
        }
        return;
      }
      this.formError = 'Please fix the highlighted fields.';
      this.focusFirstError();
      return;
    }

    const t = this.tool;
    const f = this.form;
    const req: ContentResearchRequest = {
      tool: t.key,
      country: this.countryCode() || undefined,
      niche: f.niche.trim() || undefined,
      category: t.category ? f.category || undefined : undefined,
      channelUrl: t.channelUrl ? f.channelUrl.trim() || undefined : undefined,
      instagramUrl: t.instagramUrl ? f.instagramUrl.trim() || undefined : undefined,
      competitorUrls: f.competitors.map(c => c.trim()).filter(Boolean),
      language: f.language.trim() || undefined,
      targetAudience: t.targetAudience ? f.targetAudience.trim() || undefined : undefined,
      formats: t.formats ? [...f.formats] : undefined,
      additionalContext: f.additionalContext.trim() || undefined
    };

    this.loading = true;
    this.result = null;
    this.startTimer();
    this.state.save(t.key, this.form, null);

    this.sub?.unsubscribe();
    this.sub = this.api.research(req).subscribe({
      next: res => {
        this.finish();
        if (res?.success && res.data) {
          this.result = res.data;
          this.state.save(t.key, this.form, this.result);
          this.scrollTo('ci-results');
        } else {
          this.formError = res?.message || 'The research could not be completed. Please try again.';
        }
      },
      error: err => {
        this.finish();
        const body = err?.error;
        if (err?.status === 400 && body?.field) {
          this.errors = { [body.field]: body.message };
          this.focusFirstError();
        }
        this.formError = body?.message
          || (err?.status === 0 ? 'Could not reach YTCreator.in. Check your connection and try again.'
            : err?.status === 429 ? 'Too many searches in a short time. Please wait a minute and try again.'
              : 'The research could not be completed right now. Please try again shortly.');
      }
    });
  }

  /** Back to the form with the same values, to adjust and run again. */
  modifyInputs(): void {
    this.scrollTo('ci-form');
    setTimeout(() => document.getElementById('ci-country')?.focus({ preventScroll: true }), 60);
  }

  /** Clears the form and results. */
  newSearch(): void {
    this.sub?.unsubscribe();
    this.finish();
    this.form = emptyForm();
    this.result = null;
    this.errors = {};
    this.formError = '';
    this.state.clear(this.tool.key);
    this.scrollTo('ci-form');
  }

  get progressStep(): number {
    return this.elapsed < 12 ? 0 : this.elapsed < 40 ? 1 : 2;
  }

  readonly progressSteps = [
    'Searching public YouTube and Instagram content',
    'Reading the sources found and comparing creators',
    'Verifying links and applying safety checks'
  ];

  private startTimer(): void {
    this.elapsed = 0;
    if (!this.browser) return;
    this.stopTimer();
    this.timer = setInterval(() => this.elapsed++, 1000);
  }

  private stopTimer(): void {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
  }

  private finish(): void {
    this.loading = false;
    this.stopTimer();
  }

  /* ---------------- results ---------------- */

  get existingCount(): number {
    return this.result?.suggestions.filter(s => s.kind === 'existing').length ?? 0;
  }

  get reviewedCount(): number {
    return this.result?.submittedUrls.filter(u => u.status === 'reviewed').length ?? 0;
  }

  /** Plain-text copy of the results, sources included. */
  /** True when a dated example is more than 12 months older than the research date. */
  isOlderThanAYear(published: string, researched: string): boolean {
    const p = Date.parse(published);
    const r = Date.parse(researched);
    if (isNaN(p) || isNaN(r)) return false;
    return r - p > 365 * 24 * 3600 * 1000;
  }

  copyResults(): void {
    if (!this.result || !this.browser) return;
    const r = this.result;
    const lines: string[] = [
      `${r.toolName} — YTCreator.in`,
      [r.countryName && `Country: ${r.countryName}`, r.language && `Language: ${r.language}`, `Researched: ${r.researchDate}`].filter(Boolean).join(' | '),
      ''
    ];
    if (r.summary) lines.push(r.summary, '');
    r.suggestions.forEach((s, i) => {
      lines.push(`${i + 1}. ${s.title} [${s.kind === 'existing' ? 'Existing Example' : 'New Content Idea'}]`);
      const add = (label: string, v: string) => { if (v) lines.push(`   ${label}: ${v}`); };
      add('Channel', s.channelName);
      add('Format', s.format);
      add('Duration', s.duration || (s.durationSeconds ? `${s.durationSeconds} seconds` : ''));
      add('Hook', s.hook);
      add('Concept', s.concept);
      add('Audience value', s.audienceValue);
      add('Why it may work', s.whyItWorks);
      add('Adaptation', s.adaptation);
      add('Unique angle', s.uniqueAngle);
      add('Target audience', s.targetAudience);
      add('Visual approach', s.visualApproach);
      if (s.structure.length) lines.push('   Structure:', ...s.structure.map(x => `   - ${x}`));
      add('Evidence (as shown by source)', s.evidence);
      add('Published', s.publishedDate);
      s.sources.forEach(src => lines.push(`   Source: ${src.url}`));
      lines.push('');
    });
    if (r.insights.length) lines.push('Research insights:', ...r.insights.map(x => `- ${x}`), '');
    lines.push(r.disclaimer || this.disclaimer);

    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      this.copied = true;
      setTimeout(() => this.copied = false, 2000);
    }).catch(() => { });
  }

  durationLabel(s: ContentSuggestion): string {
    if (s.duration) return s.duration;
    if (s.durationSeconds > 0) return s.durationSeconds < 60 ? `${s.durationSeconds} sec` : `${Math.round(s.durationSeconds / 6) / 10} min`;
    return '';
  }

  /* ---------------- DOM ---------------- */

  private scrollTo(id: string): void {
    if (!this.browser) return;
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  private focusFirstError(): void {
    if (!this.browser) return;
    setTimeout(() => {
      const el = document.querySelector('.ci-form .has-error input, .ci-form .has-error select, .ci-form .has-error textarea') as HTMLElement | null;
      el?.focus();
    }, 50);
  }
}
