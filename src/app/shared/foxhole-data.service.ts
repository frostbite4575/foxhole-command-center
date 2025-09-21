import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FoxholeDataService {
  
  // Subject for broadcasting updates
  private updateTrigger = new Subject<string>();
  
  // Observable that components can subscribe to
  updateTrigger$ = this.updateTrigger.asObservable();

  // Method to trigger an update
  triggerUpdate(message: string) {
    console.log('🔄 Service: Broadcasting update:', message);
    this.updateTrigger.next(message);
  }

  // Track total captures across the app
  totalCaptures: number = 0;

  addCapture() {
    this.totalCaptures++;
    console.log('🚨 Service: Total captures now:', this.totalCaptures);
    this.triggerUpdate(`Capture detected! Total: ${this.totalCaptures}`);
  }
}