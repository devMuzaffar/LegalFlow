/*
   Auth Layout

   Split layout for unauthenticated screens: brand panel on the left, routed
   form on the right. The brand panel hides below `lg`.
*/

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgxAuroraComponent } from '@omnedia/ngx-aurora';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, NgxAuroraComponent],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayout {
  // Vars
  protected readonly year = new Date().getFullYear();
}
