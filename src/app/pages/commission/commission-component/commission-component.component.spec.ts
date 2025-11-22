import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommissionComponentComponent } from './commission-component.component';

describe('CommissionComponentComponent', () => {
  let component: CommissionComponentComponent;
  let fixture: ComponentFixture<CommissionComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommissionComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommissionComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
