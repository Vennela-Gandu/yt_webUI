import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { ContentideasComponent } from './contentideas.component';
import { ContentToolComponent } from '../content-tool/content-tool.component';

// /content-ideas and its four tools, loaded when first opened.
const routes: Routes = [
  {
    path: '',
    component: ContentideasComponent,
    // One page serves all four tools; data.tool says which.
    children: [
      { path: 'youtube-content-suggestions', component: ContentToolComponent, data: { tool: 'youtube' } },
      { path: 'instagram-content-suggestions', component: ContentToolComponent, data: { tool: 'instagram' } },
      { path: 'shorts-reels-strategy', component: ContentToolComponent, data: { tool: 'shorts' } },
      { path: 'niche-content-ideas', component: ContentToolComponent, data: { tool: 'niche' } },
    ]
  }
];

@NgModule({
  declarations: [ContentideasComponent, ContentToolComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class ContentideasModule { }
