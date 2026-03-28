import { TestBed } from '@angular/core/testing';

import { Grupo01 } from './grupo01';

describe('Grupo01', () => {
  let service: Grupo01;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Grupo01);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
