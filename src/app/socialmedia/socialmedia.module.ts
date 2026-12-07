import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { SocialmediaComponent } from './socialmedia.component';
import { CaptiongeneratorComponent } from '../captiongenerator/captiongenerator.component';
import { TrendingmusicfinderComponent } from '../trendingmusicfinder/trendingmusicfinder.component';
import { SocialmediabiogeneratorComponent } from '../socialmediabiogenerator/socialmediabiogenerator.component';

// /socialmedia and its tools, loaded when first opened (see app-routing.module.ts).
const routes: Routes = [
  {
    path: '',
    component: SocialmediaComponent,
    children: [
      {
        path: 'captiongenerator',
        component: CaptiongeneratorComponent,
        data: { schema: 'tool', toolName: 'Caption & Hashtag Generator', toolCategory: 'BusinessApplication' }
      },
      { path: 'trendingmusicfinder', component: TrendingmusicfinderComponent },
      { path: 'socialmediabiogenerator', component: SocialmediabiogeneratorComponent }
    ]
  }
];

@NgModule({
  declarations: [SocialmediaComponent, CaptiongeneratorComponent, TrendingmusicfinderComponent,
    SocialmediabiogeneratorComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class SocialmediaModule { }
