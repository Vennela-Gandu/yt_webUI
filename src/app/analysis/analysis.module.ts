import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { AnalysisComponent } from './analysis.component';
import { SocialmediastatsComponent } from '../socialmediastats/socialmediastats.component';
import { YoutubeanalysisComponent } from '../youtubeanalysis/youtubeanalysis.component';

// /analysis and its pages, loaded when first opened.
const routes: Routes = [
  {
    path: '',
    component: AnalysisComponent,
    children: [
      { path: 'socialmediastats', component: SocialmediastatsComponent },
      { path: 'youtubeanalysis', component: YoutubeanalysisComponent },
    ]
  }
];

@NgModule({
  declarations: [AnalysisComponent, SocialmediastatsComponent, YoutubeanalysisComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class AnalysisModule { }
