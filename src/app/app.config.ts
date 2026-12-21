/*
   App Config
*/

// Imports
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import { MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { routes } from './app.routes';
import { AuthStore } from './core/auth/auth.store';
import { mockAuthInterceptor } from './core/interceptors/mock-auth.interceptor';
import { MATTERS_REPOSITORY } from './core/repositories/matters.repository';
import { MockMattersRepository } from './data/mock-matters.repository';

// PrimeNg Style Config
const LegalFlowPreset = definePreset(Aura, {
  components: {
    card: {
      root: {
        borderRadius: '{border.radius.md}',
      },
    },
    tag: {
      root: {
        borderRadius: '{border.radius.md}',
      },
    },
  },
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAppInitializer(() => inject(AuthStore).init()),
    provideHttpClient(withInterceptors([mockAuthInterceptor])),
    provideRouter(routes, withViewTransitions({ skipInitialTransition: false })),
    { provide: MATTERS_REPOSITORY, useClass: MockMattersRepository },
    MessageService,
    providePrimeNG({
      theme: {
        preset: LegalFlowPreset,
        options: {
          darkModeSelector: 'none',
        },
      },
      license:
        'eyJpZCI6ImU0ZDQ3M2E1LWE1YTAtNGExNC1iNjZhLTgyZWI5OTMxMDM1YyIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTQ0MjY1NzcsImV4cCI6MTgyNTk2MjU3N30.1q3pAdeE1lK0bRbGOKJwtuLcTcpRrwXexV0unwU55uJylW7IddiKkpSIevFJCjcg1DomXCt1sSCCyJpsj5fABw',
    }),
  ],
};
