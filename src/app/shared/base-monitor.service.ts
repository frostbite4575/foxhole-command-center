import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { FoxholeDataService } from './foxhole-data.service';

interface Base {
  x: number;
  y: number;
  teamId: string;
  iconType: number;
}

@Injectable({
  providedIn: 'root'
})
export class BaseMonitorService {
  
  private mapNames: string[] = [];
  private allBasesData: { [mapName: string]: Base[] } = {};
  private lastETags: { [mapName: string]: string } = {};
  private cacheExpiries: { [mapName: string]: number } = {};
  private isMonitoring = false;
  private monitoringInterval: any;

  // Subject for broadcasting capture events
  private captureDetected = new Subject<string>();
  captureDetected$ = this.captureDetected.asObservable();

  constructor(private foxholeService: FoxholeDataService) {}

  async startMonitoring() {
    if (this.isMonitoring) {
      console.log('📡 Base Monitor: Already monitoring');
      return;
    }

    console.log('🎯 Base Monitor: Starting real base capture detection...');
    
    try {
      // Get list of maps
      await this.loadMapNames();
      
      // Initial check of all maps
      await this.checkAllMaps();
      
      // Start periodic monitoring every 30 seconds
      this.isMonitoring = true;
      this.monitoringInterval = setInterval(() => {
        this.checkAllMaps();
      }, 30000);
      
      console.log(`🎯 Base Monitor: Now monitoring ${this.mapNames.length} maps for base captures`);
      
    } catch (error) {
      console.error('❌ Base Monitor: Failed to start monitoring:', error);
    }
  }

  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.isMonitoring = false;
      console.log('🎯 Base Monitor: Stopped monitoring');
    }
  }

  private async loadMapNames() {
    const response = await fetch('https://war-service-live.foxholeservices.com/api/worldconquest/maps');
    const maps = await response.json();
    this.mapNames = maps.filter((map: string) => map !== 'HomeRegionC' && map !== 'HomeRegionW');
    console.log('🗺️ Base Monitor: Loaded maps:', this.mapNames);
  }

  private async checkAllMaps() {
    console.log('🔍 Base Monitor: Checking all maps for changes...');
    
    // Stagger requests to avoid overwhelming the API
    for (let i = 0; i < this.mapNames.length; i++) {
      setTimeout(() => {
        this.checkSingleMap(this.mapNames[i]);
      }, i * 2000); // 2 second delay between each map
    }
  }

  private async checkSingleMap(mapName: string) {
    try {
      const mapData = await this.makeMapRequest(mapName);
      if (mapData) {
        this.checkForBaseCaptures(mapName, mapData);
      }
    } catch (error) {
      console.error(`❌ Base Monitor: Failed to check ${mapName}:`, error);
    }
  }

  private async makeMapRequest(mapName: string) {
    // Check cache first
    if (this.cacheExpiries[mapName] && Date.now() < this.cacheExpiries[mapName]) {
      console.log(`💾 Base Monitor: ${mapName} still cached, skipping`);
      return null;
    }

    const url = `https://war-service-live.foxholeservices.com/api/worldconquest/maps/${mapName}/dynamic/public`;
    const headers: any = {};
    
    if (this.lastETags[mapName]) {
      headers['If-None-Match'] = this.lastETags[mapName];
    }

    const response = await fetch(url, { headers });
    
    // Handle ETag and caching
    const newETag = response.headers.get('ETag');
    if (newETag) {
      this.lastETags[mapName] = newETag;
    }
    
    const cacheControl = response.headers.get('Cache-Control');
    const maxAge = this.parseMaxAge(cacheControl);
    this.cacheExpiries[mapName] = Date.now() + maxAge;
    
    if (response.status === 304) {
      console.log(`📝 Base Monitor: ${mapName} unchanged (304)`);
      return null;
    }
    
    return response.json();
  }

  private parseMaxAge(cacheControl: string | null): number {
    if (!cacheControl) return 0;
    const match = cacheControl.match(/max-age=(\d+)/);
    return match ? parseInt(match[1]) * 1000 : 0;
  }

  private checkForBaseCaptures(mapName: string, mapData: any) {
    if (!mapData) return;

    // Filter for capturable bases (same types as your original code)
    const baseTypes = [27, 29, 45, 56, 57, 58];
    const captureableBases: Base[] = mapData.mapItems
      .filter((item: any) => baseTypes.includes(item.iconType))
      .map((item: any) => ({
        x: item.x,
        y: item.y,
        teamId: item.teamId,
        iconType: item.iconType
      }));

    console.log(`🏰 Base Monitor: ${mapName} has ${captureableBases.length} capturable bases`);

    // If this is the first time checking this map, just store the data
    if (!this.allBasesData[mapName]) {
      this.allBasesData[mapName] = captureableBases;
      console.log(`📝 Base Monitor: ${mapName} initial state stored`);
      return;
    }

    // Compare with previous state
    const previousBases = this.allBasesData[mapName];
    let capturesDetected = 0;

    captureableBases.forEach(currentBase => {
      // Find the same base in previous data (by coordinates)
      const previousBase = previousBases.find(prev => 
        Math.abs(prev.x - currentBase.x) < 0.001 && 
        Math.abs(prev.y - currentBase.y) < 0.001
      );

      if (previousBase && previousBase.teamId !== currentBase.teamId) {
        const message = `🚨 BASE CAPTURED in ${mapName}! Changed from ${previousBase.teamId} to ${currentBase.teamId}`;
        console.log(message);
        
        // Broadcast the capture
        this.captureDetected.next(message);
        this.foxholeService.addCapture();
        this.foxholeService.triggerUpdate(message);
        
        capturesDetected++;
      }
    });

    // Update stored data
    this.allBasesData[mapName] = captureableBases;
    
    if (capturesDetected === 0) {
      console.log(`✅ Base Monitor: ${mapName} - no changes detected`);
    }
  }
}