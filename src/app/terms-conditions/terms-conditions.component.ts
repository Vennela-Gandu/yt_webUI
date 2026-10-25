import { Component } from '@angular/core';
import { EmailLinkComponent } from '../email-link/email-link.component';

@Component({
    selector: 'app-terms-conditions',
    templateUrl: './terms-conditions.component.html',
    styleUrls: ['./terms-conditions.component.css'],
    standalone: true,
    imports: [EmailLinkComponent],
})
export class TermsConditionsComponent {

}
