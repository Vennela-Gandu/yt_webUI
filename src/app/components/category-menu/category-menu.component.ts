import { Component, HostListener, Input, OnDestroy, OnInit } from '@angular/core';
import { IsActiveMatchOptions, NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';

/** One link in the menu. */
export interface CategoryMenuItem {
  name: string;
  link: any[];
}

/** A set of links, optionally under a heading (equipment's main categories). */
export interface CategoryMenuGroup {
  heading?: string;
  /** Optional link for the heading itself (a main equipment category). */
  headingLink?: any[];
  items: CategoryMenuItem[];
}

/**
 * Mobile-only categories menu: a tab fixed to the right edge of the screen,
 * reachable at any point while scrolling, that opens the page's categories as
 * a dropdown.
 *
 * On small screens the page's sidebar would otherwise stack below the whole
 * list or article. The sidebar is hidden there (global .blog-layout rule) and
 * this takes its place; on wider screens this is hidden and the sidebar shows.
 * Every entry is a real link, so the categories stay crawlable either way.
 */
@Component({
  selector: 'app-category-menu',
  templateUrl: './category-menu.component.html',
  styleUrls: ['./category-menu.component.css'],
  standalone: false
})
export class CategoryMenuComponent implements OnInit, OnDestroy {

  @Input() title = 'Categories';

  /** The "everything" entry at the top, e.g. All Articles. */
  @Input() allLabel = '';
  @Input() allLink: any[] | null = null;

  @Input() groups: CategoryMenuGroup[] = [];

  open = false;

  /**
   * The highlighted entry is the one matching the current path. Query params
   * (?page=2, ?search=) are ignored, so a paged list keeps its highlight.
   */
  readonly exactPath: IsActiveMatchOptions = {
    paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored'
  };

  /** Unique per instance, for aria-controls. */
  readonly panelId = `category-menu-${Math.random().toString(36).slice(2, 8)}`;

  private sub?: Subscription;

  constructor(private router: Router) { }

  ngOnInit(): void {
    // A category link changes the route; the menu closes behind it.
    this.sub = this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => this.open = false);
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  get hasItems(): boolean {
    return this.groups.some(g => g.items.length || g.heading);
  }

  toggle(): void {
    this.open = !this.open;
  }

  close(): void {
    this.open = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.open = false;
  }
}
