// src/app/services/evaluaciones.service.ts

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface RespuestaEvaluacion {
  criterio_id: number;
  puntaje:     number;
  comentario?: string;
  excluido?:   boolean;
}

export interface PredioReferencia {
  id?:          number;
  codigo_ica?:  string;
  nombre:       string;
  municipio:    string;
  departamento?: string;
  direccion?:   string;
}

export interface NuevaEvaluacion {
  predio_id?:         number;
  predio?:            PredioReferencia;
  sistema_id:         number;       // 1=piso, 2=jaula
  fecha_visita:       string;       // 'YYYY-MM-DD'
  total_aves_predio:  number;
  observaciones?:     string;
  respuestas?:        RespuestaEvaluacion[];
}

export interface Evaluacion {
  id:                  number;
  fecha_visita:        string;
  estado:              'borrador' | 'completada' | 'anulada';
  calificacion_global: number;
  nivel_bienestar:     'excelente' | 'alto' | 'medio' | 'bajo';
  predio_nombre:       string;
  predio_municipio:    string;
  evaluador:           string;
  sistema:             string;
  total_aves_predio:   number;
  categoria_aves:      string;
}

@Injectable({ providedIn: 'root' })
export class EvaluacionesService {

  constructor(private api: ApiService) {}

  // Lista todas las evaluaciones
  listar(): Observable<Evaluacion[]> {
    return this.api.get<Evaluacion[]>('evaluaciones');
  }

  // Detalle completo con respuestas y evidencias
  obtener(id: number): Observable<any> {
    return this.api.get<any>(`evaluaciones/${id}`);
  }

  // Crea una evaluación nueva (en borrador)
  crear(evaluacion: NuevaEvaluacion): Observable<{ mensaje: string; id: number }> {
    return this.api.post<{ mensaje: string; id: number }>('evaluaciones', evaluacion);
  }

  // Guarda respuestas y calcula la calificación final
  completar(id: number, respuestas: RespuestaEvaluacion[]): Observable<any> {
    return this.api.put<any>(`evaluaciones/${id}/completar`, { respuestas });
  }

  // Solicita recomendaciones de IA para una evaluación
  recomendaciones(evaluacionId: number): Observable<any> {
    return this.api.post<any>('ai/recommendations', { evaluacion_id: evaluacionId });
  }
}
