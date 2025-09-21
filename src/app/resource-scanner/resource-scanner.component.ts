import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FoxholeDataService } from '../shared/foxhole-data.service';

@Component({
  selector: 'app-resource-scanner',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './resource-scanner.component.html',
  styleUrl: './resource-scanner.component.css'
})
export class ResourceScannerComponent implements OnInit {
  
  // Properties for the dropdown and results
  mapNames: string[] = [];
  selectedHex: string = '';
  resourceResults: string = '';
  isLoading: boolean = false;

  constructor(private foxholeService: FoxholeDataService) {}

  ngOnInit() {
    this.loadMapNames();
  }



async loadMapNames() {
  try {
    console.log('Loading map names from API...');
    const response = await fetch('https://war-service-live.foxholeservices.com/api/worldconquest/maps');
    const maps = await response.json();
    
    // Filter out the home regions like in your original code
    this.mapNames = maps.filter((map: string) => map !== 'HomeRegionC' && map !== 'HomeRegionW');
    
    console.log('Loaded maps:', this.mapNames);
  } catch (error) {
    console.error('Failed to load maps:', error);
  }
}

async onScanResources() {
  if (!this.selectedHex) {
    this.resourceResults = '<div class="error-message">Please select a hex first!</div>';
    return;
  }
  
  console.log('Scanning resources for:', this.selectedHex);
  this.isLoading = true;
  this.resourceResults = '<div class="loading">Loading resources...</div>';
  
  try {
    const url = `https://war-service-live.foxholeservices.com/api/worldconquest/maps/${this.selectedHex}/dynamic/public`;
    const response = await fetch(url);
    const mapData = await response.json();
    
    // Resource types from your original code
    const resourceTypes: { [key: number]: string } = {
      20: 'Salvage Field',
      21: 'Component Field', 
      22: 'Fuel Field',
      23: 'Sulfur Field',
      61: 'Coal Field',
      62: 'Oil Field'
    };
    
    // Filter for resource fields
    const resourceFields = mapData.mapItems.filter((item: any) => 
      Object.keys(resourceTypes).includes(item.iconType.toString())
    );
    
    // Count each resource type
    const resourceCounts: { [key: string]: number } = {};
    resourceFields.forEach((field: any) => {
      const resourceName = resourceTypes[field.iconType];
      resourceCounts[resourceName] = (resourceCounts[resourceName] || 0) + 1;
    });
    
    // Build the HTML results
    if (Object.keys(resourceCounts).length > 0) {
      let resultsHTML = `<h3>Resources in ${this.selectedHex}:</h3>`;
      
      for (const [resource, count] of Object.entries(resourceCounts)) {
        resultsHTML += `
          <div class="resource-item">
            <span class="resource-name">${resource}</span>
            <span class="resource-count">${count}</span>
          </div>
        `;
      }
      
      this.resourceResults = resultsHTML;
      const totalResources = Object.values(resourceCounts).reduce((sum, count) => sum + count, 0);
      this.foxholeService.triggerUpdate(`Resource scan completed: ${totalResources} resources found in ${this.selectedHex}`);
    } else {
    
      this.resourceResults = `<div class="error-message">No resource fields found in ${this.selectedHex}</div>`;
      this.foxholeService.triggerUpdate(`Resource scan completed: No resources found in ${this.selectedHex}`);
    }
 
    
  } catch (error) {
    console.error('Failed to scan resources:', error);
    this.resourceResults = `<div class="error-message">Error loading data for ${this.selectedHex}</div>`;
  } finally {
    this.isLoading = false;
  }
}

}