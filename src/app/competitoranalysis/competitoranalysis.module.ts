import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { CompetitoranalysisComponent } from './competitoranalysis.component';
import { CompetitoranalysisyoutubeComponent } from '../competitoranalysisyoutube/competitoranalysisyoutube.component';
import { CompetitoranalysisinstagramComponent } from '../competitoranalysisinstagram/competitoranalysisinstagram.component';
import { CompetitoranalysislinkedinComponent } from '../competitoranalysislinkedin/competitoranalysislinkedin.component';

// /competitoranalysis and its pages, loaded when first opened.
const routes: Routes = [
  {
    path: '',
    component: CompetitoranalysisComponent,
    children: [
      { path: 'competitoranalysisyoutube', component: CompetitoranalysisyoutubeComponent },
      { path: 'competitoranalysisinstagram', component: CompetitoranalysisinstagramComponent },
      { path: 'competitoranalysislinkedin', component: CompetitoranalysislinkedinComponent }
    ]
  }
];

@NgModule({
  declarations: [CompetitoranalysisComponent, CompetitoranalysisyoutubeComponent,
    CompetitoranalysisinstagramComponent, CompetitoranalysislinkedinComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class CompetitoranalysisModule { }
