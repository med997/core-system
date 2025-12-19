import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FinancialEntities } from './financial-entities';

describe('FinancialEntities', () => {
  let component: FinancialEntities;
  let fixture: ComponentFixture<FinancialEntities>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinancialEntities]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinancialEntities);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
