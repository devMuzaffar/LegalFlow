/*
   Not Found

   Standalone 404 screen for unmatched routes. Sits outside the dashboard and
   auth layouts so it stays reachable in any session state.
*/

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';

@Component({
    selector: 'app-not-found',
    imports: [RouterLink, ButtonDirective],
    templateUrl: './not-found.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
    // Vars
    readonly year = new Date().getFullYear();
}
