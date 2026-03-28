import { TestBed } from '@angular/core/testing';

import { CategoryServive } from './category.servive';

describe('CategoryServive', () => {
  let service: CategoryServive;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CategoryServive);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
