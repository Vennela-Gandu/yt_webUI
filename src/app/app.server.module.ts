import { NgModule } from '@angular/core';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { ServerModule } from '@angular/platform-server';

import { AppModule } from './app.module';
import { AppComponent } from './app.component';
import { ServerRequestInterceptor } from './services/server-request.interceptor';

@NgModule({
  imports: [
    AppModule,
    ServerModule
  ],
  providers: [
    // Server renders only: identifies the server's API requests and logs the
    // ones that fail.
    { provide: HTTP_INTERCEPTORS, useClass: ServerRequestInterceptor, multi: true }
  ],
  bootstrap: [AppComponent],
})
export class AppServerModule {}
