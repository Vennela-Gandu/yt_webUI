import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotFoundStatus } from '../services/not-found-status';
import { SeoService } from '../services/seo.service';

/**
 * Any URL no route matches. Answered with status 404 (see NotFoundStatus):
 * before this page existed such URLs rendered as a blank page with status
 * 200, which search engines count against the site as "soft 404s".
 */
@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="not-found">
      <h1>Page not found</h1>
      <p>The page you were looking for does not exist or has moved.</p>
      <ul>
        <li><a routerLink="/">Home</a></li>
        <li><a routerLink="/blog">Blog</a></li>
        <li><a routerLink="/youtubeseo">YouTube SEO Tool</a></li>
        <li><a routerLink="/equipment">Creator Equipment</a></li>
        <li><a routerLink="/learninghub/faqs">FAQs</a></li>
      </ul>
    </section>
  `,
  styles: [`
    .not-found { max-width: 640px; margin: 64px auto; padding: 0 16px; text-align: center; }
    .not-found ul { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 12px 20px; justify-content: center; }
    .not-found a { font-weight: 600; }
  `]
})
export class NotFoundComponent implements OnInit {
  constructor(private status: NotFoundStatus, private seo: SeoService) { }

  ngOnInit(): void {
    this.seo.setPageMeta('Page not found | YT Creator', 'This page does not exist or has moved.');
    this.status.mark();
  }
}
