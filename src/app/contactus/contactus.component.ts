import { Component } from '@angular/core';
import { EmailLinkComponent } from '../email-link/email-link.component';

@Component({
    selector: 'app-contactus',
    templateUrl: './contactus.component.html',
    styleUrls: ['./contactus.component.css'],
    standalone: true,
    imports: [EmailLinkComponent],
})
export class ContactusComponent {

}
