import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { loadingInterceptor } from './core/interceptors/loading.interceptor';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { importProvidersFrom } from '@angular/core';
import { Observable, of } from 'rxjs';
import ar from '../assets/i18n/ar.json';
import en from '../assets/i18n/en.json';

export class CustomTranslateLoader implements TranslateLoader {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getTranslation(lang: string): Observable<any> {
        console.log(`Loading inline translations for ${lang}`);
        const translations = lang === 'ar' ? ar : en;
        console.log('Loaded translations:', Object.keys(translations).slice(0, 5));
        return of(translations);
    }
}

export function HttpLoaderFactory() {
  return new CustomTranslateLoader();
}

import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(appRoutes),
    provideHttpClient(withInterceptors([loadingInterceptor, authInterceptor])),
    provideAnimations(),
    provideCharts(withDefaultRegisterables()),
    importProvidersFrom(
        TranslateModule.forRoot({
            defaultLanguage: 'ar',
            loader: {
                provide: TranslateLoader,
                useFactory: HttpLoaderFactory
            }
        })
    ),
    providePrimeNG({
        theme: {
            preset: Aura
        }
    })
  ],
};
