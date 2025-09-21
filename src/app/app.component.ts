import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BaseMonitorComponent } from './base-monitor/base-monitor.component';
import { ResourceScannerComponent } from './resource-scanner/resource-scanner.component';
import { WarStatisticsComponent } from './war-statistics/war-statistics.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    BaseMonitorComponent,
    ResourceScannerComponent,
    WarStatisticsComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'foxhole-command-center';
}