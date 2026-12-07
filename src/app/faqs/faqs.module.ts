import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { FaqsComponent } from './faqs.component';
import { FaqResolver } from '../services/faq.resolver';
import { publicOnly } from '../shared/public-only';

// The FAQ pages, loaded when first opened: /learninghub/faqs (from
// LearninghubModule) and /admin/faqs (from app-routing.module.ts).
const routes: Routes = [
  {
    // Each FAQ category is its own indexable page: resolved server-side so
    // the HTML carries that category's questions and their JSON-LD.
    // /learninghub/faqs/<category>. One segment, so it cannot be confused
    // with the unfiltered list below.
    path: ':slug',
    component: FaqsComponent,
    resolve: { faqs: publicOnly(FaqResolver) },
    data: { schema: 'faq' }
  },
  {
    path: '',
    component: FaqsComponent,
    resolve: { faqs: publicOnly(FaqResolver) },
    data: { schema: 'faq' }
  }
];

@NgModule({
  declarations: [FaqsComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class FaqsModule { }
