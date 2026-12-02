import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { GROWTH_DISCLAIMER, TOOLS } from '../content-tool/content-ideas.data';

/** /content-ideas: the four Content Ideas tools; each opens as a child route. */
@Component({
  selector: 'app-contentideas',
  templateUrl: './contentideas.component.html',
  styleUrls: ['./contentideas.component.css'],
  standalone: false
})
export class ContentideasComponent {
  readonly tools = TOOLS;
  readonly disclaimer = GROWTH_DISCLAIMER;

  constructor(private router: Router) { }

  /** A tool's page is open; the hub content gives way to it. */
  get isChildRouteActive(): boolean {
    return this.router.url.split(/[?#]/)[0].replace(/\/$/, '') !== '/content-ideas';
  }
}
