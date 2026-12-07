import { NgModule } from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';

import { HTTP_INTERCEPTORS, provideHttpClient, withFetch, withInterceptorsFromDi } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { EmailLinkComponent } from './email-link/email-link.component';
import { HomeComponent } from './home/home.component';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { RegisterComponent } from './register/register.component';
import { LoaderInterceptor } from './services/loader.interceptor';
import { LoaderComponent } from './loader/loader.component';
import { SharedModule } from './shared/shared.module';

@NgModule({
  // Only the shell every page shows, the home page and sign-up. Each section
  // of the site is its own module, loaded when first opened (see
  // app-routing.module.ts), so its code is not in every visitor's download.
  declarations: [
    AppComponent,
    HomeComponent,
    HeaderComponent,
    FooterComponent,
    RegisterComponent,
    LoaderComponent,
  ],
  bootstrap: [AppComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
    SharedModule,
    // Standalone: the header and footer show the support address with it.
    EmailLinkComponent
  ],
  providers: [
    // withFetch() makes the server render call the API with the platform
    // fetch, not the xhr2 shim — the same client as the sitemap proxy in
    // server.ts. Do not remove it. Without it the live server's API calls
    // fail on and off (seen repeatedly on 2026-09-27: every page shipped
    // with no articles, equipment or FAQs, while the sitemap, calling the
    // same API with fetch at the same moment, worked). ServerRequestInterceptor
    // adds the User-Agent that goes with it. A local build cannot show this —
    // xhr2 works from a home connection — so check the live server's HTML.
    provideHttpClient(withFetch(), withInterceptorsFromDi()),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: LoaderInterceptor,
      multi: true
    },
    provideClientHydration(withEventReplay())]
})
export class AppModule { }
