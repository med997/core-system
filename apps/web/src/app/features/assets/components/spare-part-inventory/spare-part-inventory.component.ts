import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-spare-part-inventory',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './spare-part-inventory.component.html',
  styleUrls: ['./spare-part-inventory.component.scss']
})
export class SparePartInventoryComponent implements OnInit {
  parts: any[] = [];
  stats = {
    totalItems: 0,
    lowStock: 0,
    value: 0
  };

  constructor() {}

  ngOnInit(): void {
    // Mock data
    this.parts = [
      { code: 'SP-FILT-01', name: 'Oil Filter Type A', category: 'Consumables', stock: 50, min: 10, unitCost: 25 },
      { code: 'SP-FUSE-20', name: '20A Fuse', category: 'Electrical', stock: 5, min: 10, unitCost: 2 },
      { code: 'SP-BELT-V', name: 'V-Belt 500mm', category: 'Mechanical', stock: 12, min: 5, unitCost: 15 },
    ];
    this.stats.totalItems = 67;
    this.stats.lowStock = 1;
    this.stats.value = 1450;
  }
}
