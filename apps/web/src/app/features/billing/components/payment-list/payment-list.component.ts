import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `<div class="p-6"><h1>{{ 'BILLING.PAYMENTS' | translate }}</h1><p>Payment list coming soon</p></div>`,
})
export class PaymentListComponent {}

