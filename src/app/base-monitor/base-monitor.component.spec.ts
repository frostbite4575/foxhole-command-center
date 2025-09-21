import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseMonitorComponent } from './base-monitor.component';

describe('BaseMonitorComponent', () => {
  let component: BaseMonitorComponent;
  let fixture: ComponentFixture<BaseMonitorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseMonitorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BaseMonitorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
