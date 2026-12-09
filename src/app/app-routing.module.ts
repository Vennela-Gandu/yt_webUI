import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { AuthGuard } from './Authguard';
import { RegisterComponent } from './register/register.component';

const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    data: { schema: 'home' }
  },

  // Every other section is a module loaded the first time it is opened, so a
  // visitor downloads the code for the page they are on rather than for every
  // tool on the site. Each module's file lists its routes and route data.
  { path: 'youtubeseo', loadChildren: () => import('./ytseo/ytseo.module').then(m => m.YtseoModule) },
  { path: 'socialmedia', loadChildren: () => import('./socialmedia/socialmedia.module').then(m => m.SocialmediaModule) },
  {
    path: 'competitoranalysis',
    loadChildren: () => import('./competitoranalysis/competitoranalysis.module').then(m => m.CompetitoranalysisModule)
  },
  { path: 'content-ideas', loadChildren: () => import('./contentideas/contentideas.module').then(m => m.ContentideasModule) },

  // Old Content Ideas addresses (before the hyphenated URLs) still work.
  { path: 'contentideas', redirectTo: '/content-ideas', pathMatch: 'full' },
  { path: 'contentideas/youtubecontentsuggestions', redirectTo: '/content-ideas/youtube-content-suggestions', pathMatch: 'full' },
  { path: 'contentideas/instagramcontentsuggestions', redirectTo: '/content-ideas/instagram-content-suggestions', pathMatch: 'full' },
  { path: 'contentideas/shortvideossuggestions', redirectTo: '/content-ideas/shorts-reels-strategy', pathMatch: 'full' },
  { path: 'contentideas/nichecontentideas', redirectTo: '/content-ideas/niche-content-ideas', pathMatch: 'full' },
  // The Strategy Sessions tool was removed; its old link goes to the Content Ideas page.
  { path: 'contentideas/youtubestrategysuggestions', redirectTo: '/content-ideas', pathMatch: 'full' },
  { path: 'learninghub', loadChildren: () => import('./learninghub/learninghub.module').then(m => m.LearninghubModule) },
  { path: 'equipment', loadChildren: () => import('./equipment/equipment.module').then(m => m.EquipmentModule) },
  {
    // Everyone who writes for the site.
    path: 'author',
    loadComponent: () => import('./author-index/author-index.component').then(m => m.AuthorIndexComponent)
  },
  {
    // One author: profile plus everything they published. Linked from the
    // byline on the blog list, a post, and an equipment guide.
    path: 'author/:name',
    loadComponent: () => import('./author/author.component').then(m => m.AuthorComponent),
    // The component publishes its own JSON-LD once the author loads.
    data: { schema: 'component' }
  },
  {
    path: 'equipment-detail',
    loadChildren: () => import('./equipment-detail/equipment-detail.module').then(m => m.EquipmentDetailModule)
  },
  { path: 'analysis', loadChildren: () => import('./analysis/analysis.module').then(m => m.AnalysisModule) },
  {
    path: 'contactus',
    loadComponent: () => import('./contactus/contactus.component').then(m => m.ContactusComponent),
    data: { schema: 'contact' }
  },
  {
    path: 'privacy-policy',
    loadComponent: () => import('./privacy-policy/privacy-policy.component').then(m => m.PrivacyPolicyComponent)
  },
  {
    path: 'terms-conditions',
    loadComponent: () => import('./terms-conditions/terms-conditions.component').then(m => m.TermsConditionsComponent)
  },
  {
    path: 'cookiepolicy',
    loadComponent: () => import('./cookiepolicy/cookiepolicy.component').then(m => m.CookiepolicyComponent)
  },
  {
    path: 'disclaimer',
    loadComponent: () => import('./disclaimer/disclaimer.component').then(m => m.DisclaimerComponent)
  },
  {
    path: 'aboutus',
    loadComponent: () => import('./aboutus/aboutus.component').then(m => m.AboutusComponent),
    data: { schema: 'about' }
  },
  {
    // Linked from the block at the foot of About Us, and nested under it.
    // A sibling path rather than a child route: About Us has no router-outlet,
    // and this page replaces it rather than rendering inside it.
    path: 'aboutus/editorial-policy',
    loadComponent: () => import('./editorial-policy/editorial-policy.component').then(m => m.EditorialPolicyComponent)
  },

  { path: 'blog', loadChildren: () => import('./blog/blog.module').then(m => m.BlogModule) },

  { path: 'register', component: RegisterComponent },
  {
    path: 'admin',
    children: [
      // These reuse the PUBLIC page modules, which show edit buttons when the
      // URL starts with /admin (their list resolvers stand aside there, see
      // shared/public-only.ts).
      {
        path: 'blog',
        canActivate: [AuthGuard],
        loadChildren: () => import('./blog/blog.module').then(m => m.BlogModule)
      },
      { path: 'faqs', loadChildren: () => import('./faqs/faqs.module').then(m => m.FaqsModule) },

      // The equipment page with edit buttons, the counterpart of /admin/blog.
      // pathMatch 'full' so it cannot swallow /admin/equipment-form or
      // /admin/equipment-list, which live in the lazy admin module.
      {
        path: 'equipment',
        pathMatch: 'full',
        canActivate: [AuthGuard],
        loadChildren: () => import('./equipment/equipment.module').then(m => m.EquipmentModule)
      },

      // Everything else behind /admin is loaded on demand — ~62 KB of screens
      // no visitor can use. Paths are unchanged; see admin-routing.module.ts.
      {
        path: '',
        loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule)
      }
    ]
  },

  // Anything else: a real 404 page (status 404, see NotFoundStatus). Last,
  // so every route above is tried first.
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found.component').then(m => m.NotFoundComponent),
    data: { meta: 'component' }
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      // Every navigation lands at the top of the new page rather than keeping
      // the scroll offset of the page being left.
      scrollPositionRestoration: 'top'
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
