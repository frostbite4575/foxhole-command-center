import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FoxholeDataService } from '../shared/foxhole-data.service';
import { BaseMonitorService } from '../shared/base-monitor.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-war-statistics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './war-statistics.component.html',
  styleUrl: './war-statistics.component.css'
})
export class WarStatisticsComponent implements OnInit, OnDestroy {
  
  // Properties for statistics
  mapsMonitored: number = 0;
  lastCheck: string = '--:--:--';
  capturesDetected: number = 0;
  isMonitoring: boolean = false;
  latestUpdate: string = 'System initialized';

  private captureSubscription?: Subscription;
  private updateSubscription?: Subscription;

  // Inject both services
  constructor(
    private foxholeService: FoxholeDataService,
    private baseMonitor: BaseMonitorService
  ) {}

  ngOnInit() {
    console.log('🎯 War Statistics Component: Starting up...');
    this.loadInitialStats();
    this.startMonitoring();
    this.listenForUpdates();
    this.listenForCaptures();
  }

  ngOnDestroy() {
    if (this.captureSubscription) {
      this.captureSubscription.unsubscribe();
    }
    if (this.updateSubscription) {
      this.updateSubscription.unsubscribe();
    }
  }

  loadInitialStats() {
    console.log('📊 War Statistics: Loading initial stats...');
    
    fetch('https://war-service-live.foxholeservices.com/api/worldconquest/maps')
      .then(response => {
        console.log('📊 War Statistics: Got API response for maps');
        return response.json();
      })
      .then(maps => {
        console.log('📊 War Statistics: Raw maps data:', maps);
        
        const filteredMaps = maps.filter((map: string) => map !== 'HomeRegionC' && map !== 'HomeRegionW');
        this.mapsMonitored = filteredMaps.length;
        
        console.log('📊 War Statistics: Filtered maps count:', this.mapsMonitored);
      })
      .catch(error => {
        console.error('❌ War Statistics: Failed to get map count:', error);
      });
  }

  startMonitoring() {
    console.log('🔄 War Statistics: Starting monitoring system...');
    this.isMonitoring = true;
    this.updateLastCheck();
    
    setInterval(() => {
      console.log('⏰ War Statistics: Updating last check time...');
      this.updateLastCheck();
    }, 10000);
  }

  updateLastCheck() {
    this.lastCheck = new Date().toLocaleTimeString();
    console.log('⏰ War Statistics: Last check updated to:', this.lastCheck);
  }

  listenForUpdates() {
    this.updateSubscription = this.foxholeService.updateTrigger$.subscribe(message => {
      console.log('📡 War Statistics: Received update:', message);
      this.latestUpdate = message;
    });
  }

  listenForCaptures() {
    this.captureSubscription = this.baseMonitor.captureDetected$.subscribe(message => {
      console.log('🚨 War Statistics: CAPTURE DETECTED:', message);
      this.capturesDetected = this.foxholeService.totalCaptures;
      this.latestUpdate = message;
    });
  }
}