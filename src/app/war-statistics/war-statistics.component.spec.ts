import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WarStatisticsComponent } from './war-statistics.component';

describe('WarStatisticsComponent', () => {
  let component: WarStatisticsComponent;
  let fixture: ComponentFixture<WarStatisticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WarStatisticsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WarStatisticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
