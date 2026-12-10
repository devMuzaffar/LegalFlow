/*
   Forbidden

   Standalone 403 screen for signed-in users who lack access to a requested page.
*/

// Imports
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';

@Component({
    selector: 'app-forbidden',
    imports: [RouterLink, ButtonDirective],
    templateUrl: './forbidden.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Forbidden {}
