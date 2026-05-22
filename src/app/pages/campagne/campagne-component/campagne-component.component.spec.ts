import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampagneComponentComponent } from './campagne-component.component';

describe('CampagneComponentComponent', () => {
  let component: CampagneComponentComponent;
  let fixture: ComponentFixture<CampagneComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CampagneComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampagneComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
