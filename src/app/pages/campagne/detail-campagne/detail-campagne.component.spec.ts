import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailCampagneComponent } from './detail-campagne.component';

describe('DetailCampagneComponent', () => {
  let component: DetailCampagneComponent;
  let fixture: ComponentFixture<DetailCampagneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailCampagneComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailCampagneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
