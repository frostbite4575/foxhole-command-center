import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResourceScannerComponent } from './resource-scanner.component';

describe('ResourceScannerComponent', () => {
  let component: ResourceScannerComponent;
  let fixture: ComponentFixture<ResourceScannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResourceScannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResourceScannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
