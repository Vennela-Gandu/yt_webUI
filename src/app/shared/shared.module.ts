import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { TeaserListComponent } from '../teaser-list/teaser-list.component';
import { FaqAccordionComponent } from '../faq-accordion/faq-accordion.component';
import { ExploreLinksComponent } from '../explore-links/explore-links.component';
import { CategoryMenuComponent } from '../components/category-menu/category-menu.component';

/**
 * What the lazily loaded page modules have in common: Angular's common
 * directives and pipes, forms, routerLink, and the small blocks several
 * pages show (the category menu is on the blog, FAQ and equipment pages).
 * AppModule imports it too, for the home page.
 */
@NgModule({
  declarations: [TeaserListComponent, FaqAccordionComponent, ExploreLinksComponent,
    CategoryMenuComponent],
  imports: [CommonModule, FormsModule, RouterModule],
  exports: [CommonModule, FormsModule, RouterModule,
    TeaserListComponent, FaqAccordionComponent, ExploreLinksComponent, CategoryMenuComponent]
})
export class SharedModule { }
