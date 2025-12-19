import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { ProjectDashboard } from './components/project-dashboard';
import { WbsEditor } from './components/wbs-editor';
import { GanttChart } from './components/gantt-chart';

const routes: Routes = [
  { path: 'dashboard', component: ProjectDashboard },
  { path: 'wbs', component: WbsEditor },
  { path: 'gantt', component: GanttChart },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProjectsRoutingModule { }
