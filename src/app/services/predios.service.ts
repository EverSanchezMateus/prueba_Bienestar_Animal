// src/app/services/predios.service.ts

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Predio {
  id?:          number;
  codigo_ica?:  string;
  nombre:       string;
  municipio:    string;
  departamento?: string;
  direccion?:   string;
}

@Injectable({ providedIn: 'root' })
export class PrediosService {

  constructor(private api: ApiService) {}

  listar(): Observable<Predio[]> {
    return this.api.get<Predio[]>('predios');
  }

  obtener(id: number): Observable<Predio> {
    return this.api.get<Predio>(`predios/${id}`);
  }

  crear(predio: Predio): Observable<{ mensaje: string; id: number }> {
    return this.api.post<{ mensaje: string; id: number }>('predios', predio);
  }

  actualizar(id: number, predio: Predio): Observable<{ mensaje: string }> {
    return this.api.put<{ mensaje: string }>(`predios/${id}`, predio);
  }
}