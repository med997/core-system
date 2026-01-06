import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-station-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, ToastModule, TableModule, ButtonModule],
  providers: [MessageService],
  templateUrl: './station-detail.component.html',
  styleUrls: ['./station-detail.component.scss']
})
export class StationDetailComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  stationId: string | null = null;
  station: any = null;
  assets: any[] = [];
  loading = false;
  activeTab = 'overview';

  async ngOnInit() {
    this.stationId = this.route.snapshot.paramMap.get('id');
    if (this.stationId) {
      await this.loadStation();
      await this.loadAssets();
    }
  }

  async loadStation() {
    if (!this.stationId) return;
    
    try {
      this.loading = true;
      this.station = await this.trpc.client.organizations.getStation.query({ id: this.stationId });
    } catch (error: any) {
      console.error('Error loading station:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('COMMON.ERROR'),
        detail: this.translate.instant('ASSETS.FAILED_TO_LOAD_DETAILS'),
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadAssets() {
    if (!this.stationId) return;
    
    try {
      this.assets = await this.trpc.client.assets.assets.findAll.query({ stationId: this.stationId });
    } catch (error: any) {
      console.error('Error loading assets:', error);
    } finally {
      this.cdr.detectChanges();
    }
  }

  setTab(tab: string) {
    this.activeTab = tab;
  }

  insertNewAsset() {
    this.router.navigate(['/assets/accounting'], { 
      queryParams: { stationId: this.stationId, stationName: this.station?.name } 
    });
  }
}
