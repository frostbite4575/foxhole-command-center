import { TestBed } from '@angular/core/testing';

import { FoxholeDataService } from './foxhole-data.service';

describe('FoxholeDataService', () => {
  let service: FoxholeDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FoxholeDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
