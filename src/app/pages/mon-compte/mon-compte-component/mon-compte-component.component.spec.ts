import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonCompteComponentComponent } from './mon-compte-component.component';

describe('MonCompteComponentComponent', () => {
  let component: MonCompteComponentComponent;
  let fixture: ComponentFixture<MonCompteComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonCompteComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MonCompteComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
