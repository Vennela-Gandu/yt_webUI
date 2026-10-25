import { Component } from '@angular/core';
import { EmailLinkComponent } from '../email-link/email-link.component';

@Component({
    selector: 'app-cookiepolicy',
    templateUrl: './cookiepolicy.component.html',
    styleUrls: ['./cookiepolicy.component.css'],
    standalone: true,
    imports: [EmailLinkComponent],
})
export class CookiepolicyComponent {

}
