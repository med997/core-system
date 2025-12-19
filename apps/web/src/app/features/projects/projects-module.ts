import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProjectsRoutingModule } from './projects-routing-module';
import { ProjectDashboard } from './components/project-dashboard';
import { WbsEditor } from './components/wbs-editor';
import { GanttChart } from './components/gantt-chart';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ProjectsRoutingModule,
    ProjectDashboard,
    WbsEditor,
    GanttChart
  ]
})
export class ProjectsModule { }
