// src/app/services/api.service.ts
// Servicio Angular que conecta con el backend Node.js
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';

const API = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class ApiService {

  // ── Estado de autenticación ──────────────────────────────────
  private _token = new BehaviorSubject<string | null>(localStorage.getItem('token'));
  token$ = this._token.asObservable();

  get token(): string | null { return this._token.value; }
  get isLoggedIn(): boolean  { return !!this._token.value; }

  private headers(): HttpHeaders {
    if (!this.token) {
      return new HttpHeaders();
    }
    return new HttpHeaders({ Authorization: `Bearer ${this.token}` });
  }

  constructor(private http: HttpClient) {}

  // ══════════════════════════════════════════════════════════════
  // AUTH
  // ══════════════════════════════════════════════════════════════

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${API}/auth/login`, { email, password }).pipe(
      tap((res: any) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('usuario', JSON.stringify(res.usuario));
        this._token.next(res.token);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this._token.next(null);
  }

  getUsuarioActual(): any {
    const u = localStorage.getItem('usuario');
    return u ? JSON.parse(u) : null;
  }

  // ══════════════════════════════════════════════════════════════
  // PREDIOS
  // ══════════════════════════════════════════════════════════════

  getPredios(): Observable<any[]> {
    return this.http.get<any[]>(`${API}/predios`, { headers: this.headers() });
  }

  getPredio(id: number): Observable<any> {
    return this.http.get<any>(`${API}/predios/${id}`, { headers: this.headers() });
  }

  crearPredio(data: any): Observable<any> {
    return this.http.post<any>(`${API}/predios`, data, { headers: this.headers() });
  }

  editarPredio(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${API}/predios/${id}`, data, { headers: this.headers() });
  }

  eliminarPredio(id: number): Observable<any> {
    return this.http.delete<any>(`${API}/predios/${id}`, { headers: this.headers() });
  }

  // ══════════════════════════════════════════════════════════════
  // INDICADORES
  // ══════════════════════════════════════════════════════════════

  getIndicadores(): Observable<{ MBR: any[], MBA: any[], MBG: any[] }> {
    return this.http.get<any>(`${API}/indicadores`, { headers: this.headers() });
  }

  // ══════════════════════════════════════════════════════════════
  // EVALUACIONES
  // ══════════════════════════════════════════════════════════════

  getEvaluaciones(predioId?: number): Observable<any[]> {
    const params = predioId ? `?predioId=${predioId}` : '';
    return this.http.get<any[]>(`${API}/evaluaciones${params}`, { headers: this.headers() });
  }

  getEvaluacion(id: number): Observable<any> {
    return this.http.get<any>(`${API}/evaluaciones/${id}`, { headers: this.headers() });
  }

  crearEvaluacion(predioId: number, observacionGeneral?: string): Observable<any> {
    return this.http.post<any>(
      `${API}/evaluaciones`,
      { predioId, observacionGeneral },
      { headers: this.headers() }
    );
  }

  /**
   * Guarda todos los puntajes de una evaluación.
   * @param id  ID de la evaluación
   * @param resultados  Array de { indicadorId, puntos, comentario }
   */
  guardarResultados(id: number, resultados: any[], observacionGeneral?: string): Observable<any> {
    return this.http.put<any>(
      `${API}/evaluaciones/${id}/resultados`,
      { resultados, observacionGeneral },
      { headers: this.headers() }
    );
  }

  cambiarEstado(id: number, estado: 'EN_PROGRESO' | 'COMPLETADA' | 'REVISADA'): Observable<any> {
    return this.http.patch<any>(
      `${API}/evaluaciones/${id}/estado`,
      { estado },
      { headers: this.headers() }
    );
  }

  generarRecomendaciones(id: number): Observable<any> {
    return this.http.post<any>(
      `${API}/evaluaciones/${id}/recomendaciones`,
      {},
      { headers: this.headers() }
    );
  }

  getRecomendacionesPDF(id: number): Observable<Blob> {
    return this.http.get(`${API}/evaluaciones/${id}/recomendaciones/pdf`, {
      headers: this.headers(),
      responseType: 'blob',
    });
  }

  /**
   * Sube imágenes para un indicador específico.
   * @param evalId           ID de la evaluación
   * @param indicadorCodigo  ej: "1.1", "2.3"
   * @param archivos         FileList o File[]
   */
  subirImagenes(evalId: number, indicadorCodigo: string, archivos: File[]): Observable<any> {
    const form = new FormData();
    archivos.forEach((f) => form.append('imagenes', f));
    // No se pone Content-Type manual; el browser lo hace con boundary automático
    const headers = new HttpHeaders({ Authorization: `Bearer ${this.token}` });
    return this.http.post<any>(
      `${API}/evaluaciones/${evalId}/imagenes/${indicadorCodigo}`,
      form,
      { headers }
    );
  }

  eliminarImagen(imagenId: number): Observable<any> {
    return this.http.delete<any>(
      `${API}/evaluaciones/imagenes/${imagenId}`,
      { headers: this.headers() }
    );
  }
}
