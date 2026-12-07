import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { publicOnly } from '../shared/public-only';
import { EquipmentComponent } from './equipment.component';
import { EquipmentListResolver } from '../services/equipment-list.resolver';

// /equipment and its categories, loaded when first opened. /admin/equipment
// loads it too, for the edit buttons; there the list resolver stands aside.
const routes: Routes = [
  {
    path: '',
    component: EquipmentComponent,
    // 'full' so /equipment/<category> reaches the route below.
    pathMatch: 'full',
    // Fetched before the page opens, like the blog list, so it shows complete
    // rather than loading again on its own.
    resolve: { guides: publicOnly(EquipmentListResolver) },
    // The component publishes its CollectionPage JSON-LD once the guides load.
    data: { schema: 'component' }
  },
  {
    // One equipment category, e.g. /equipment/dslr-mirrorless-cameras.
    // Same component: the slug just narrows what it lists.
    path: ':category',
    component: EquipmentComponent,
    resolve: { guides: publicOnly(EquipmentListResolver) },
    data: { schema: 'component' }
  }
];

@NgModule({
  declarations: [EquipmentComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class EquipmentModule { }
