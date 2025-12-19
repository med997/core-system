import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-asset-registry',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './asset-registry.component.html',
  styleUrls: ['./asset-registry.component.scss']
})
export class AssetRegistryComponent implements OnInit {
  assets: any[] = [];
  stats = {
    totalValue: 0,
    depreciation: 0,
    newAssets: 0
  };

  constructor() {}

  ngOnInit(): void {
    // Mock data based on roadmap spec
    this.assets = [
      { code: 'AST-001', name: 'Main generator 500kVA', category: 'Machinery', purchaseDate: '2023-01-15', value: 120000, depreciation: 24000 },
      { code: 'AST-002', name: 'Solar Panels Lot A', category: 'Solar', purchaseDate: '2023-05-20', value: 45000, depreciation: 4500 },
      { code: 'AST-003', name: 'Office Building HQ', category: 'Building', purchaseDate: '2015-01-01', value: 500000, depreciation: 100000 },
    ];
    this.stats.totalValue = 665000;
    this.stats.depreciation = 128500;
    this.stats.newAssets = 2; // This month
  }
}
