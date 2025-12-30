import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-pos-interface',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `<div class="p-6"><h1>POS Interface</h1><p>POS interface coming soon</p></div>`,
})
export class PosInterfaceComponent {}

