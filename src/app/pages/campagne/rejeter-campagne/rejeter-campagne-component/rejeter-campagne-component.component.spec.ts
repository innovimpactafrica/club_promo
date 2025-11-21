import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RejeterCampagneComponentComponent } from './rejeter-campagne-component.component';

describe('RejeterCampagneComponentComponent', () => {
  let component: RejeterCampagneComponentComponent;
  let fixture: ComponentFixture<RejeterCampagneComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RejeterCampagneComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RejeterCampagneComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
