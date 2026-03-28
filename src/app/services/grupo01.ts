import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class Grupo01 {
  
  private apiUrl = 'http://localhost:3001/test';

  constructor(private http: HttpClient) {}

  obtenerDatos() {
    return this.http.get<any[]>(this.apiUrl);
  }
}
