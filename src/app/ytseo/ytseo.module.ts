import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { YtseoComponent } from './ytseo.component';
import { ContentFormComponent } from '../components/content-form/content-form.component';
import { ContentResultsComponent } from '../components/content-results/content-results.component';

// /youtubeseo, loaded when first opened (see app-routing.module.ts).
const routes: Routes = [
  {
    path: '',
    component: YtseoComponent,
    // A free tool: WebApplication JSON-LD (AppComponent.handleRoute).
    data: { schema: 'tool', toolName: 'YouTube SEO Tool', toolCategory: 'BusinessApplication' }
  }
];

@NgModule({
  declarations: [YtseoComponent, ContentFormComponent, ContentResultsComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class YtseoModule { }
