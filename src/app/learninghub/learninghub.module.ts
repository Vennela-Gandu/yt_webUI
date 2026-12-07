import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { LearninghubComponent } from './learninghub.component';
import { MonetizationComponent } from '../monetization/monetization.component';
import { CommunityComponent } from '../community/community.component';
import { YoutubeissuesComponent } from '../youtubeissues/youtubeissues.component';

// /learninghub and its pages, loaded when first opened. The FAQ pages are a
// module of their own because /admin/faqs uses them too.
const routes: Routes = [
  {
    path: '',
    component: LearninghubComponent,
    children: [
      { path: 'monetization', component: MonetizationComponent },
      { path: 'community', component: CommunityComponent },
      { path: 'faqs', loadChildren: () => import('../faqs/faqs.module').then(m => m.FaqsModule) },
      { path: 'youtubeissues', component: YoutubeissuesComponent },
    ]
  }
];

@NgModule({
  declarations: [LearninghubComponent, MonetizationComponent, CommunityComponent, YoutubeissuesComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class LearninghubModule { }
