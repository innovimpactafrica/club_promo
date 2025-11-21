import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValiderCampagneComponentComponent } from './valider-campagne-component.component';

describe('ValiderCampagneComponentComponent', () => {
  let component: ValiderCampagneComponentComponent;
  let fixture: ComponentFixture<ValiderCampagneComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ValiderCampagneComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ValiderCampagneComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
