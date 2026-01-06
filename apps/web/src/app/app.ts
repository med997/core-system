import { Component, Inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslateService, LangChangeEvent } from '@ngx-translate/core';
import { DOCUMENT } from '@angular/common';
@Component({
  imports: [RouterModule],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected title = 'web';

  constructor(private translate: TranslateService, @Inject(DOCUMENT) private document: Document) {
    // Set default language first
    this.translate.setDefaultLang('ar');
    
    // Wait for translations to load before using the language
    this.translate.use('ar').subscribe({
      next: () => {
        console.log('Translations loaded successfully');
        this.updateDirection('ar');
      },
      error: (err) => {
        console.error('Error loading translations:', err);
        this.updateDirection('ar');
      }
    });

    this.translate.onLangChange.subscribe((event: LangChangeEvent) => {
      this.updateDirection(event.lang);
    });
  }

  private updateDirection(lang: string) {
    const htmlTag = this.document.documentElement;
    if (lang === 'ar') {
      htmlTag.setAttribute('dir', 'rtl');
      htmlTag.setAttribute('lang', 'ar');
    } else {
      htmlTag.setAttribute('dir', 'ltr');
      htmlTag.setAttribute('lang', 'en');
    }
  }
}
