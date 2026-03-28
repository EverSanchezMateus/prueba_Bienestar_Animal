import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Grupo01 } from './grupo01';

describe('Grupo01', () => {
  let component: Grupo01;
  let fixture: ComponentFixture<Grupo01>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Grupo01]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Grupo01);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
