import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaqAdmin } from './faq-admin';

describe('FaqAdmin', () => {
  let component: FaqAdmin;
  let fixture: ComponentFixture<FaqAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaqAdmin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FaqAdmin);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
