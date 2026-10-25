import { Component, Inject, Input, OnDestroy, PLATFORM_ID } from '@angular/core';
import { CommonModule, DOCUMENT, isPlatformBrowser } from '@angular/common';

/**
 * An email address as the site shows it everywhere — header, footer, contact
 * and policy pages, author profiles: a mailto: link that opens the visitor's
 * own mail app, and a button that copies the address.
 *
 * Takes the colour of the text around it, so it fits the dark header and
 * footer as well as the white pages.
 */
@Component({
  selector: 'app-email-link',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './email-link.component.html',
  styleUrls: ['./email-link.component.css']
})
export class EmailLinkComponent implements OnDestroy {
  @Input({ required: true }) address!: string;

  /** Shows "Copied!" for a moment after the button is used. */
  copied = false;

  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject(DOCUMENT) private document: Document
  ) { }

  copy(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    // The Clipboard API needs a secure page and permission; some in-app
    // browsers have neither, so the older select-and-copy is the fallback.
    const clipboard = navigator.clipboard;
    if (clipboard?.writeText) {
      clipboard.writeText(this.address).then(() => this.showCopied(), () => this.copyBySelection());
    } else {
      this.copyBySelection();
    }
  }

  private copyBySelection(): void {
    const field = this.document.createElement('textarea');
    field.value = this.address;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    this.document.body.appendChild(field);
    field.select();
    try {
      if (this.document.execCommand('copy')) {
        this.showCopied();
      }
    } finally {
      field.remove();
    }
  }

  private showCopied(): void {
    this.copied = true;
    if (this.resetTimer) clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.copied = false, 2000);
  }

  ngOnDestroy(): void {
    if (this.resetTimer) clearTimeout(this.resetTimer);
  }
}
