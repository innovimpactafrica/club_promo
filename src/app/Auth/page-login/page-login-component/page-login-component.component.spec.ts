import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PageLoginComponentComponent } from './page-login-component.component';

describe('PageLoginComponentComponent', () => {
  let component: PageLoginComponentComponent;
  let fixture: ComponentFixture<PageLoginComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageLoginComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PageLoginComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
