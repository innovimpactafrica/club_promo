import { TestBed } from '@angular/core/testing';

import { TransfererdonnerSidebarTopbarService } from './transfererdonner-sidebar-topbar.service';

describe('TransfererdonnerSidebarTopbarService', () => {
  let service: TransfererdonnerSidebarTopbarService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TransfererdonnerSidebarTopbarService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
