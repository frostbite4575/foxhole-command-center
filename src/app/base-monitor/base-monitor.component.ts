import { Component, OnInit, OnDestroy } from '@angular/core';
import { FoxholeDataService } from '../shared/foxhole-data.service';
import { BaseMonitorService } from '../shared/base-monitor.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-base-monitor',
  standalone: true,
  imports: [],
  templateUrl: './base-monitor.component.html',
  styleUrl: './base-monitor.component.css'
})
export class BaseMonitorComponent implements OnInit, OnDestroy {
  
  // Properties to track monitoring data
  lastUpdateTime: string = '--:--:--';
  monitoringStatus: string = 'Initializing monitoring systems...';
  manualUpdatesRun: number = 0;
  isMonitoring: boolean = false;
  
  private captureSubscription?: Subscription;
  
  // Inject both services
  constructor(
    private foxholeService: FoxholeDataService,
    private baseMonitor: BaseMonitorService
  ) {}

  ngOnInit() {
    // Start the real base monitoring system
    this.startRealMonitoring();
    
    // Listen for capture events
    this.captureSubscription = this.baseMonitor.captureDetected$.subscribe(message => {
      console.log('🚨 Base Monitor Component: Received capture alert:', message);
      this.monitoringStatus = message;
      this.lastUpdateTime = new Date().toLocaleTimeString();
    });
  }

  ngOnDestroy() {
    // Clean up subscription when component is destroyed
    if (this.captureSubscription) {
      this.captureSubscription.unsubscribe();
    }
    this.baseMonitor.stopMonitoring();
  }

  async startRealMonitoring() {
    this.monitoringStatus = 'Starting real base capture detection...';
    try {
      await this.baseMonitor.startMonitoring();
      this.isMonitoring = true;
      this.monitoringStatus = 'Monitoring active - watching for base captures across all maps';
      this.lastUpdateTime = new Date().toLocaleTimeString();
    } catch (error) {
      console.error('Failed to start monitoring:', error);
      this.monitoringStatus = 'Failed to start monitoring system';
    }
  }
  
  // Manual update now just triggers a manual check
  onManualUpdate() {
    console.log('Manual update button clicked!');
    
    this.manualUpdatesRun++;
    this.lastUpdateTime = new Date().toLocaleTimeString();
    this.monitoringStatus = `Manual check #${this.manualUpdatesRun} - scanning all maps for changes...`;
    
    // Trigger a manual check of all maps
    // We'll implement this next
    this.foxholeService.triggerUpdate(`Manual update #${this.manualUpdatesRun} completed`);
  }
}