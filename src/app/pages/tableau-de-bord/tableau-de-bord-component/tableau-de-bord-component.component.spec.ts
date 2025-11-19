import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TableauDeBordComponentComponent } from './tableau-de-bord-component.component';

describe('TableauDeBordComponentComponent', () => {
  let component: TableauDeBordComponentComponent;
  let fixture: ComponentFixture<TableauDeBordComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableauDeBordComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TableauDeBordComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
