// src/app/services/auth.service.ts
// Maneja login, logout y estado del usuario autenticado

import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

export interface Usuario {
  id:              number;
  nombre_completo: string;
  email:           string;
  rol:             'admin' | 'evaluador' | 'lectura';
}

export interface LoginResponse {
  token:   string;
  usuario: Usuario;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly BASE_URL = 'http://localhost:3000/api';

  // Signal reactivo con el usuario actual (null = no autenticado)
  private _usuario = signal<Usuario | null>(this._cargarUsuarioLocal());

  // Computed públicos para usar en templates
  readonly usuario  = computed(() => this._usuario());
  readonly logueado = computed(() => this._usuario() !== null);
  readonly rol      = computed(() => this._usuario()?.rol ?? null);

  constructor(private http: HttpClient, private router: Router) {}

  // ── Login ──────────────────────────────────────────────────────
  login(email: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.BASE_URL}/auth/login`, { email, password })
      .pipe(
        tap(res => {
          localStorage.setItem('token',   res.token);
          localStorage.setItem('usuario', JSON.stringify(res.usuario));
          this._usuario.set(res.usuario);
        })
      );
  }

  // ── Logout ─────────────────────────────────────────────────────
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this._usuario.set(null);
    this.router.navigate(['/Bienestar-animal']);
  }

  // ── Verifica si el usuario tiene un rol permitido ──────────────
  tieneRol(...roles: string[]): boolean {
    const rol = this._usuario()?.rol;
    return rol ? roles.includes(rol) : false;
  }

  // ── Carga el usuario desde localStorage al iniciar la app ──────
  private _cargarUsuarioLocal(): Usuario | null {
    try {
      const raw = localStorage.getItem('usuario');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}