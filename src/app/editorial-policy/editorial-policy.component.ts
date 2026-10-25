import { Component } from '@angular/core';
import { EmailLinkComponent } from '../email-link/email-link.component';

@Component({
  selector: 'app-editorial-policy',
  templateUrl: './editorial-policy.component.html',
  styleUrls: ['./editorial-policy.component.css'],
  standalone: true,
    imports: [EmailLinkComponent],
})
export class EditorialPolicyComponent {

}
