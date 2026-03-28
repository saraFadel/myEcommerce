import { TestBed } from '@angular/core/testing';
import { CanMatchFn } from '@angular/router';

import { userCanMatchGuardGuard } from './user-can-match-guard-guard';

describe('userCanMatchGuardGuard', () => {
  const executeGuard: CanMatchFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => userCanMatchGuardGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
