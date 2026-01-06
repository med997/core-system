import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TabsModule } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { TrpcService } from '../../../../core/trpc/trpc.service';

@Component({
  selector: 'app-equipment-detail',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ToastModule,
    CardModule,
    ButtonModule,
    TagModule,
    TabsModule,
    TableModule,
  ],
  providers: [MessageService],
  templateUrl: './equipment-detail.component.html',
  styleUrls: ['./equipment-detail.component.scss']
})
export class EquipmentDetailComponent implements OnInit {
  private trpc = inject(TrpcService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  equipment: any = null;
  movements: any[] = [];
  loading = false;

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      await this.loadEquipment(id);
      await this.loadMovements(id);
    }
  }

  async loadEquipment(id: string) {
    this.loading = true;
    try {
      const result = await this.trpc.client.field.equipment.findOne.query({ id });
      this.equipment = result;
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error loading equipment:', error);
      this.messageService.add({
        severity: 'error',
        summary: this.translate.instant('FIELD.EQUIPMENT.ERRORS.LOAD_FAILED'),
        detail: error.message || 'Unknown error',
      });
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async loadMovements(id: string) {
    try {
      const result = await this.trpc.client.field.equipment.getMovements.query({ equipmentId: id });
      this.movements = result || [];
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error loading movements:', error);
    }
  }

  onBack() {
    this.router.navigate(['/field/equipment']);
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    const severityMap: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null> = {
      available: 'success',
      in_use: 'info',
      maintenance: 'warn',
      damaged: 'danger',
      retired: 'secondary',
    };
    return severityMap[status] || null;
  }
}

