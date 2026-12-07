import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ContentResearchResponse, ContentToolKey } from '../models/content-ideas.model';

/** The form as the user filled it in (country by name, as typed). */
export interface ContentToolForm {
  countryName: string;
  category: string;
  niche: string;
  channelUrl: string;
  instagramUrl: string;
  competitors: string[];
  language: string;
  targetAudience: string;
  formats: string[];
  additionalContext: string;
}

export function emptyForm(): ContentToolForm {
  return {
    countryName: '', category: '', niche: '', channelUrl: '', instagramUrl: '', competitors: [],
    language: '', targetAudience: '', formats: [], additionalContext: ''
  };
}

interface ToolState { form: ContentToolForm; result: ContentResearchResponse | null; }

/**
 * Keeps each tool's form and last result, so leaving a tool and coming back
 * shows what the user entered until they start a new search. Session
 * storage carries it across a reload; it is a convenience only, so any
 * storage failure is ignored.
 */
@Injectable({ providedIn: 'root' })
export class ContentIdeasStateService {
  private readonly states = new Map<ContentToolKey, ToolState>();
  private readonly browser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.browser = isPlatformBrowser(platformId);
  }

  get(tool: ContentToolKey): ToolState {
    let s = this.states.get(tool);
    if (!s) {
      s = this.restore(tool) ?? { form: emptyForm(), result: null };
      this.states.set(tool, s);
    }
    return s;
  }

  save(tool: ContentToolKey, form: ContentToolForm, result: ContentResearchResponse | null): void {
    const s = { form: { ...form, competitors: [...form.competitors], formats: [...form.formats] }, result };
    this.states.set(tool, s);
    if (!this.browser) return;
    try { sessionStorage.setItem(this.key(tool), JSON.stringify(s)); } catch { /* storage unavailable */ }
  }

  clear(tool: ContentToolKey): void {
    this.states.set(tool, { form: emptyForm(), result: null });
    if (!this.browser) return;
    try { sessionStorage.removeItem(this.key(tool)); } catch { /* storage unavailable */ }
  }

  private restore(tool: ContentToolKey): ToolState | null {
    if (!this.browser) return null;
    try {
      const raw = sessionStorage.getItem(this.key(tool));
      if (!raw) return null;
      const s = JSON.parse(raw) as ToolState;
      return { form: { ...emptyForm(), ...s.form }, result: s.result ?? null };
    } catch {
      return null;
    }
  }

  private key(tool: ContentToolKey): string {
    return `ytc-content-ideas-${tool}`;
  }
}
