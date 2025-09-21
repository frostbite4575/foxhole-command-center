import { TestBed } from '@angular/core/testing';

import { BaseMonitorService } from './base-monitor.service';

describe('BaseMonitorService', () => {
  let service: BaseMonitorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BaseMonitorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
