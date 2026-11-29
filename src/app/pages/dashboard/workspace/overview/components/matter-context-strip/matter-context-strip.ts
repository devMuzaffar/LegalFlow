/*
   Matter Context Strip

   Active matter context: title, ID, legal hold pill, volume stats and the
   primary CTA back into the review queue.
*/

import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { AppCard } from '@app/pages/dashboard/components/app-card/app-card';
import { Matter } from '../../data/matters';

@Component({
    selector: 'app-matter-context-strip',
    imports: [RouterLink, ButtonDirective, Tag, AppCard, DecimalPipe],
    templateUrl: './matter-context-strip.html',
    host: { class: 'block' },
})
export class MatterContextStrip {
    // Vars
    readonly matter = input.required<Matter>();
}
