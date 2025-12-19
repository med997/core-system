import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsEditor } from './wbs-editor';

describe('WbsEditor', () => {
  let component: WbsEditor;
  let fixture: ComponentFixture<WbsEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WbsEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(WbsEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
