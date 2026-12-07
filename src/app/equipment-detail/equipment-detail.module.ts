import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { EquipmentDetailComponent } from './equipment-detail.component';
import { EquipmentDetailResolver } from '../services/equipment-detail.resolver';

// /equipment-detail/<title>, loaded when first opened.
const routes: Routes = [
  {
    path: ':title',
    component: EquipmentDetailComponent,
    // Fetched before the page opens, like a blog article, so the page shows
    // complete rather than with a loader of its own.
    resolve: { guide: EquipmentDetailResolver },
    // The component publishes its own JSON-LD, title and description once
    // the guide loads — also when a related guide is opened from this one.
    data: { schema: 'component', ogType: 'article', meta: 'component' }
  }
];

@NgModule({
  declarations: [EquipmentDetailComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class EquipmentDetailModule { }
