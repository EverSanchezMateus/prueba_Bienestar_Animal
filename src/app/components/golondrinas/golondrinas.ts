import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterModule } from '@angular/router';

import { EvaluacionesService, RespuestaEvaluacion } from '../../services/evaluaciones.service';
import { PrediosService } from '../../services/predios.service';

// ─────────────────────────────────────────────
// Interfaces
// ─────────────────────────────────────────────
interface Criterio {
  id: string;
  desc: string;
  puntos: number;
  comentario: string;
  imagenes: string[];
  opciones: { valor: number; texto: string }[];
  sistema: 'ambos' | 'piso' | 'jaula';
}

interface InfoPredio {
  nombre: string;
  responsable: string;
  municipio: string;
  departamento: string;
  direccion: string;
  codigoPredio: string;
  fechaVisita: string;
}

interface RecomendacionIA {
  title: string;
  detail: string;
}

// Mapa de código de criterio → id en la BD (tabla criterios)
// Ajusta estos IDs si los insertaste en diferente orden
const CRITERIO_ID_MAP: Record<string, number> = {
  '1.1': 1,  '1.2': 2,  '1.3': 3,  '1.4': 4,  '1.5': 5,
  '1.6': 6,  '1.7': 7,  '1.8': 8,  '1.9': 9,  '1.10': 10,
  '1.11': 11,'1.12': 12,'1.13': 13,'1.14': 14,
  '2.1': 15, '2.2': 16, '2.3': 17, '2.4': 18, '2.5': 19,
  '2.6': 20, '2.7': 21, '2.8': 22, '2.9': 23, '2.10': 24,
  '2.11': 25,
  '3.1': 26, '3.2': 27, '3.3': 28, '3.4': 29, '3.5': 30,
  '3.6': 31, '3.7': 32, '3.8': 33, '3.9': 34, '3.10': 35
};

@Component({
  selector: 'app-golondrinas',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatTabsModule, MatTableModule, MatCardModule,
    MatToolbarModule, MatSidenavModule, MatButtonModule,
    MatIconModule, MatDialogModule, MatSnackBarModule
  ],
  templateUrl: './golondrinas.html',
  styleUrls: ['./golondrinas.scss']
})
export class GolondrinasComponent {

  // ── Servicios ────────────────────────────────────────────────
  private evaluacionesService = inject(EvaluacionesService);
  private prediosService      = inject(PrediosService);
  private snackBar            = inject(MatSnackBar);

  // ── Estado de guardado ───────────────────────────────────────
  guardando:       boolean = false;
  evaluacionId:    number | null = null;  // ID asignado por la BD al guardar
  evaluacionGuardada: boolean = false;
  cargandoRecomendaciones: boolean = false;
  recomendacionesIA: RecomendacionIA[] = [];
  recomendacionesTexto: string | null = null;
  recomendacionesError: string | null = null;

  displayedColumns: string[] = ['id', 'desc', 'seleccion', 'comentario', 'imagen'];

  // ──────────────────────────────────────────────
  // PASO 1 – Info del predio y responsable
  // ──────────────────────────────────────────────
  infoPredio: InfoPredio = {
    nombre: '',
    responsable: '',
    municipio: '',
    departamento: '',
    direccion: '',
    codigoPredio: '',
    fechaVisita: new Date().toISOString().substring(0, 10)
  };

  // ──────────────────────────────────────────────
  // PASO 2 – Configuración del sistema (muestreo)
  // ──────────────────────────────────────────────
  totalAves: number = 0;
  sistemaProductivo: 'piso' | 'jaula' = 'piso';

  get masde200Aves(): boolean      { return this.totalAves >= 200; }
  get galponesAMuestrear(): number { return this.masde200Aves ? 2 : 1; }
  get puntosMuestreo(): number     { return this.masde200Aves ? 9 : 5; }
  get avesPorPunto(): number       { return 10; }
  get totalAvesMuestra(): number   { return this.puntosMuestreo * this.avesPorPunto; }

  // ──────────────────────────────────────────────
  // Control wizard
  // ──────────────────────────────────────────────
  pasoActivo: number = 1;

  get infoPredioCompleta(): boolean {
    return !!(
      this.infoPredio.nombre.trim() &&
      this.infoPredio.responsable.trim() &&
      this.infoPredio.municipio.trim() &&
      this.infoPredio.fechaVisita
    );
  }

  get muestreoConfigurado(): boolean { return this.totalAves > 0; }

  avanzarPaso(): void  { if (this.pasoActivo < 3) this.pasoActivo++; }
  retrocederPaso(): void { if (this.pasoActivo > 1) this.pasoActivo--; }

  // ──────────────────────────────────────────────
  // Escalas de puntaje
  // ──────────────────────────────────────────────
  readonly opciones100_55_0 = [
    { valor: 100, texto: 'Cumple (100)' },
    { valor: 55,  texto: 'Parcial (55)' },
    { valor: 0,   texto: 'No Cumple (0)' }
  ];
  readonly opciones100_0 = [
    { valor: 100, texto: 'Cumple (100)' },
    { valor: 0,   texto: 'No Cumple (0)' }
  ];
  readonly opciones100_50_0 = [
    { valor: 100, texto: 'Cumple (100)' },
    { valor: 50,  texto: 'Cumplimiento mínimo (50)' },
    { valor: 0,   texto: 'No Cumple (0)' }
  ];

  // ──────────────────────────────────────────────
  // Criterios MBR, MBA, MBG (sin cambios)
  // ──────────────────────────────────────────────
  criteriosMBR: Criterio[] = [
    { id: '1.1',  desc: 'Alojamiento (piso/jaula)',                         puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '1.2',  desc: 'Partículas suspendidas en el aire',                puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '1.3',  desc: 'Calidad de la cama (solo PISO)',                   puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'piso'  },
    { id: '1.4',  desc: 'Integridad de la jaula (solo JAULA)',              puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'jaula' },
    { id: '1.5',  desc: 'Integridad de los bebederos',                      puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '1.6',  desc: 'Suministro de agua en bebederos',                  puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '1.7',  desc: 'Animales por bebedero',                            puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '1.8',  desc: 'Calidad del agua de bebida',                       puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '1.9',  desc: 'Integridad de comederos',                          puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '1.10', desc: 'Animales por comedero',                            puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '1.11', desc: 'Medios para confort térmico',                      puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '1.12', desc: 'Nidales – calidad, integridad y funcionalidad',    puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '1.13', desc: 'Espacio en jaula (solo JAULA)',                    puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'jaula' },
    { id: '1.14', desc: 'Espacio en piso – ≤55 codornices/m² (solo PISO)', puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_0,    sistema: 'piso'  }
  ];

  criteriosMBA: Criterio[] = [
    { id: '2.1',  desc: 'Jadeo',                                                   puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '2.2',  desc: 'Amontonamiento',                                          puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '2.3',  desc: 'Integridad del hueso de la quilla',                       puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '2.4',  desc: 'Podo dermatitis',                                         puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '2.5',  desc: 'Daño en los dedos',                                       puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '2.6',  desc: 'Lesiones en piel y otros tegumentos',                     puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '2.7',  desc: 'Suciedad y apariencia del plumaje',                       puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '2.8',  desc: 'Integridad óculo-nasal',                                  puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '2.9',  desc: 'Condición del pico',                                      puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '2.10', desc: 'Mortalidad acumulada (solo ≥200 aves, últimos 5 ciclos)', puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' },
    { id: '2.11', desc: 'Relación Humano-Animal',                                  puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0, sistema: 'ambos' }
  ];

  criteriosMBG: Criterio[] = [
    { id: '3.1',  desc: 'Calidad del agua (documental)',                   puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_55_0,  sistema: 'ambos' },
    { id: '3.2',  desc: 'Alimentación equilibrada',                        puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_0,    sistema: 'ambos' },
    { id: '3.3',  desc: 'Vigilancia y gestión sanitaria',                  puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_0,    sistema: 'ambos' },
    { id: '3.4',  desc: 'POE – Bienestar Animal',                         puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_0,    sistema: 'ambos' },
    { id: '3.5',  desc: 'Condiciones térmicas y manejo de emergencias',   puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_0,    sistema: 'ambos' },
    { id: '3.6',  desc: 'Programa de iluminación',                         puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_0,    sistema: 'ambos' },
    { id: '3.7',  desc: 'Capacitación básica en bienestar animal',         puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_0,    sistema: 'ambos' },
    { id: '3.8',  desc: 'Protocolo de sacrificio humanitario / eutanasia', puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_0,    sistema: 'ambos' },
    { id: '3.9',  desc: 'Capacitación en técnicas de eutanasia',           puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_0,    sistema: 'ambos' },
    { id: '3.10', desc: 'Uso responsable de medicamentos (BPUMV)',          puntos: 0, comentario: '', imagenes: [], opciones: this.opciones100_50_0, sistema: 'ambos' }
  ];

  // ──────────────────────────────────────────────
  // Filtros activos según sistema y tamaño
  // ──────────────────────────────────────────────
  get criteriosMBRActivos(): Criterio[] {
    return this.criteriosMBR.filter(c => c.sistema === 'ambos' || c.sistema === this.sistemaProductivo);
  }

  get criteriosMBAActivos(): Criterio[] {
    return this.criteriosMBA.filter(c => !(c.id === '2.10' && !this.masde200Aves));
  }

  // ──────────────────────────────────────────────
  // Pesos y promedios
  // ──────────────────────────────────────────────
  get pesoMBA(): number { return this.masde200Aves ? 0.60 : 0.70; }
  get pesoMBR(): number { return this.masde200Aves ? 0.25 : 0.30; }
  get pesoMBG(): number { return this.masde200Aves ? 0.15 : 0.00; }

  get promedioMBR(): number {
    const activos = this.criteriosMBRActivos;
    const suma    = activos.reduce((acc, i) => acc + Number(i.puntos), 0);
    return activos.length > 0 ? (suma / (activos.length * 100)) * 100 : 0;
  }

  get promedioMBA(): number {
    const activos = this.criteriosMBAActivos;
    const suma    = activos.reduce((acc, i) => acc + Number(i.puntos), 0);
    return activos.length > 0 ? (suma / (activos.length * 100)) * 100 : 0;
  }

  get promedioMBG(): number {
    if (!this.masde200Aves) return 0;
    const suma = this.criteriosMBG.reduce((acc, i) => acc + Number(i.puntos), 0);
    return (suma / (this.criteriosMBG.length * 100)) * 100;
  }

  get calificacionGlobal(): number {
    return Math.round(
      (this.promedioMBA * this.pesoMBA) +
      (this.promedioMBR * this.pesoMBR) +
      (this.promedioMBG * this.pesoMBG)
    );
  }

  get estadoFinal(): { nivel: string; descripcion: string; color: string } {
    const p = this.calificacionGlobal;
    if (p >= 90) return { nivel: '🟢 Excelente', descripcion: 'Bienestar sobresaliente', color: 'bg-success' };
    if (p >= 75) return { nivel: '🔵 Alto',      descripcion: 'Bienestar alto',          color: 'bg-primary' };
    if (p >= 50) return { nivel: '🟡 Medio',     descripcion: 'Bienestar parcial',       color: 'bg-warning text-dark' };
    return             { nivel: '🔴 Bajo',       descripcion: 'Bienestar crítico',       color: 'bg-danger'  };
  }

  // ──────────────────────────────────────────────
  // GUARDAR EN BASE DE DATOS
  // Flujo: 1) crear/actualizar predio → 2) crear evaluación
  //         → 3) completar con respuestas
  // ──────────────────────────────────────────────
  guardarEvaluacion(): void {
    if (this.guardando) return;
    this.guardando = true;

    const p = this.infoPredio;

    this.prediosService.crear({
      nombre:       p.nombre,
      municipio:    p.municipio,
      departamento: p.departamento,
      direccion:    p.direccion,
      codigo_ica:   p.codigoPredio
    }).subscribe({
      next: (res) => this._crearEvaluacion(res.id),
      error: (err) => {
        console.error('Error al guardar predio:', err);
        this.guardando = false;
        this.snackBar.open('❌ Error al guardar el predio', 'Cerrar', { duration: 4000 });
      }
    });
  }

  private _crearEvaluacion(predioId: number): void {
    const sistemaId = this.sistemaProductivo === 'piso' ? 1 : 2;

    this.evaluacionesService.crear({
      predio_id:         predioId,
      sistema_id:        sistemaId,
      fecha_visita:      this.infoPredio.fechaVisita,
      total_aves_predio: this.totalAves,
      observaciones:     ''
    }).subscribe({
      next: (res) => {
        this.evaluacionId = res.id;
        this._completarEvaluacion(res.id);
      },
      error: (err) => {
        console.error('Error al crear evaluación:', err);
        this.guardando = false;
        this.snackBar.open('❌ Error al crear la evaluación', 'Cerrar', { duration: 4000 });
      }
    });
  }

  private _completarEvaluacion(evaluacionId: number): void {
    // Construir array de respuestas con el ID de BD de cada criterio
    const todosCriterios = [
      ...this.criteriosMBRActivos,
      ...this.criteriosMBAActivos,
      ...(this.masde200Aves ? this.criteriosMBG : [])
    ];

    // Criterios excluidos por sistema (los que no están activos)
    const excluidos = [
      ...this.criteriosMBR.filter(c => !this.criteriosMBRActivos.includes(c)),
      ...this.criteriosMBA.filter(c => !this.criteriosMBAActivos.includes(c)),
      ...(this.masde200Aves ? [] : this.criteriosMBG)
    ];

    const respuestas: RespuestaEvaluacion[] = [
      ...todosCriterios.map(c => ({
        criterio_id: CRITERIO_ID_MAP[c.id],
        puntaje:     c.puntos,
        comentario:  c.comentario || undefined,
        excluido:    false
      })),
      ...excluidos.map(c => ({
        criterio_id: CRITERIO_ID_MAP[c.id],
        puntaje:     0,
        excluido:    true
      }))
    ];

    this.evaluacionesService.completar(evaluacionId, respuestas).subscribe({
      next: (res) => {
        this.guardando          = false;
        this.evaluacionGuardada = true;
        this.snackBar.open(
          `✅ Evaluación guardada – Calificación: ${res.calificacion_global}% (${res.nivel_bienestar})`,
          'Cerrar',
          { duration: 6000, panelClass: 'snack-success' }
        );
        this._generarRecomendaciones(evaluacionId);
      },
      error: (err) => {
        console.error('Error al completar evaluación:', err);
        this.guardando = false;
        this.snackBar.open('❌ Error al guardar las respuestas', 'Cerrar', { duration: 4000 });
      }
    });
  }

  private _generarRecomendaciones(evaluacionId: number): void {
    this.recomendacionesIA = [];
    this.recomendacionesTexto = null;
    this.recomendacionesError = null;
    this.cargandoRecomendaciones = true;

    this.evaluacionesService.recomendaciones(evaluacionId).subscribe({
      next: (res) => {
        this.cargandoRecomendaciones = false;
        this.recomendacionesIA = Array.isArray(res.recommendations) ? res.recommendations : [];
        this.recomendacionesTexto = !this.recomendacionesIA.length ? (res.text ?? null) : null;
      },
      error: (err) => {
        console.error('Error al generar recomendaciones IA:', err);
        this.cargandoRecomendaciones = false;
        this.recomendacionesError = 'No fue posible generar las recomendaciones de IA.';
        this.snackBar.open('⚠️ No se pudieron obtener recomendaciones IA', 'Cerrar', { duration: 5000 });
      }
    });
  }

  // ──────────────────────────────────────────────
  // Modal
  // ──────────────────────────────────────────────
  modalActivo: Criterio | null = null;
  modalTipo: 'comentario' | 'imagen' | null = null;

  abrirModal(elemento: Criterio, tipo: 'comentario' | 'imagen'): void {
    this.modalActivo = elemento;
    this.modalTipo = tipo;
  }

  cerrarModal(): void {
    this.modalActivo = null;
    this.modalTipo = null;
  }

  onImagenSeleccionada(event: Event, elemento: Criterio): void {
    const input = event.target as HTMLInputElement;
    if (!input.files) return;
    Array.from(input.files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        if (e.target?.result) elemento.imagenes.push(e.target.result as string);
      };
      reader.readAsDataURL(file);
    });
  }

  eliminarImagen(elemento: Criterio, index: number): void {
    elemento.imagenes.splice(index, 1);
  }

  // ──────────────────────────────────────────────
  // PDF (sin cambios)
  // ──────────────────────────────────────────────
  generarPDF(): void {
    const p      = this.infoPredio;
    const estado = this.estadoFinal;
    const fecha  = new Date(p.fechaVisita).toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });

    const filasMBR = this.criteriosMBRActivos.map(c => this._filaCriterio(c)).join('');
    const filasMBA = this.criteriosMBAActivos.map(c => this._filaCriterio(c)).join('');
    const filasMBG = this.masde200Aves ? this.criteriosMBG.map(c => this._filaCriterio(c)).join('') : '';

    const colorBadge: Record<string, string> = {
      'bg-success': '#198754', 'bg-primary': '#0d6efd',
      'bg-warning text-dark': '#f59e0b', 'bg-danger': '#dc3545'
    };
    const bgColor = colorBadge[estado.color] ?? '#6c757d';

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Evaluación ICA – ${p.nombre}</title>
  <style>
    @page { size: A4; margin: 20mm 15mm; }
    body  { font-family: Arial, sans-serif; font-size: 11px; color: #1a1a1a; margin: 0; }
    h1    { font-size: 16px; margin: 0 0 2px; }
    h2    { font-size: 13px; margin: 14px 0 6px; border-bottom: 2px solid #1a6b3c; padding-bottom: 3px; color: #1a6b3c; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 10.5px; }
    th    { background: #f0f4f0; text-align: left; padding: 5px 7px; border: 1px solid #ccc; font-size: 10px; text-transform: uppercase; }
    td    { padding: 5px 7px; border: 1px solid #ccc; vertical-align: top; }
    .badge-global { display:inline-block; background:${bgColor}; color:#fff; padding:6px 18px; border-radius:6px; font-size:22px; font-weight:bold; }
    .nivel-txt    { font-size:14px; font-weight:bold; margin-top:4px; }
    .header-box   { display:flex; justify-content:space-between; align-items:flex-start; border:1px solid #ccc; border-radius:8px; padding:12px 16px; margin-bottom:14px; }
    .header-left  { flex:1; }
    .header-right { text-align:center; min-width:140px; }
    .meta         { display:grid; grid-template-columns:1fr 1fr; gap:2px 16px; margin-top:8px; font-size:10px; }
    .meta span    { color:#555; }
    .meta b       { color:#1a1a1a; }
    .muestreo-box { background:#f8f9fa; border:1px solid #dee2e6; border-radius:6px; padding:8px 12px; margin-bottom:14px; font-size:10.5px; }
    .muestreo-box .row { display:flex; gap:24px; flex-wrap:wrap; }
    .muestreo-box .item { display:flex; flex-direction:column; }
    .muestreo-box .item label { font-size:9px; text-transform:uppercase; color:#888; }
    .muestreo-box .item b { font-size:13px; color:#1a6b3c; }
    .puntaje-100 { color:#198754; font-weight:bold; }
    .puntaje-55  { color:#f59e0b; font-weight:bold; }
    .puntaje-50  { color:#fd7e14; font-weight:bold; }
    .puntaje-0   { color:#dc3545; font-weight:bold; }
    .resumen-pesos { display:flex; gap:12px; margin-bottom:14px; }
    .peso-card { flex:1; border:1px solid #ccc; border-radius:6px; padding:8px; text-align:center; }
    .peso-card .g { font-size:18px; font-weight:bold; }
    .peso-card .l { font-size:9px; text-transform:uppercase; color:#888; }
    .firma-box { margin-top:24px; display:flex; gap:40px; }
    .firma-item { flex:1; border-top:1px solid #333; padding-top:6px; font-size:10px; text-align:center; color:#555; }
    footer { margin-top:20px; font-size:9px; color:#888; text-align:center; border-top:1px solid #eee; padding-top:6px; }
  </style>
</head>
<body>
  <div class="header-box">
    <div class="header-left">
      <h1>Evaluación de Bienestar Animal</h1>
      <div style="font-size:10px;color:#555;">Protocolo Codornices de Postura – Metodología ICA 2024</div>
      <div class="meta">
        <div><span>Granja / Predio:</span><br><b>${p.nombre || '—'}</b></div>
        <div><span>Código predio:</span><br><b>${p.codigoPredio || '—'}</b></div>
        <div><span>Responsable evaluación:</span><br><b>${p.responsable || '—'}</b></div>
        <div><span>Fecha visita:</span><br><b>${fecha}</b></div>
        <div><span>Municipio:</span><br><b>${p.municipio || '—'}</b></div>
        <div><span>Departamento:</span><br><b>${p.departamento || '—'}</b></div>
        <div><span>Dirección:</span><br><b>${p.direccion || '—'}</b></div>
        <div><span>Sistema productivo:</span><br><b>${this.sistemaProductivo === 'piso' ? 'PISO' : 'JAULA'}</b></div>
      </div>
    </div>
    <div class="header-right">
      <div style="font-size:9px;text-transform:uppercase;color:#888;margin-bottom:4px;">Calificación Global</div>
      <div class="badge-global">${this.calificacionGlobal}%</div>
      <div class="nivel-txt">${estado.nivel}</div>
      <div style="font-size:9px;color:#555;">${estado.descripcion}</div>
    </div>
  </div>
  <div class="muestreo-box">
    <b style="font-size:10px;text-transform:uppercase;color:#1a6b3c;">Plan de Muestreo ICA 2024</b>
    <div class="row" style="margin-top:6px;">
      <div class="item"><label>Total aves predio</label><b>${this.totalAves.toLocaleString('es-CO')}</b></div>
      <div class="item"><label>Categoría</label><b>${this.masde200Aves ? '≥ 200 aves' : '< 200 aves'}</b></div>
      <div class="item"><label>Galpones a muestrear</label><b>${this.galponesAMuestrear}</b></div>
      <div class="item"><label>Puntos de muestreo</label><b>${this.puntosMuestreo}</b></div>
      <div class="item"><label>Aves por punto</label><b>${this.avesPorPunto}</b></div>
      <div class="item"><label>Total aves muestra</label><b>${this.totalAvesMuestra}</b></div>
    </div>
  </div>
  <h2>Resumen de Puntajes por Grupo</h2>
  <div class="resumen-pesos">
    <div class="peso-card">
      <div class="l">MBA – Animal (${(this.pesoMBA*100).toFixed(0)}%)</div>
      <div class="g" style="color:${this.promedioMBA>=75?'#198754':'#dc3545'}">${this.promedioMBA.toFixed(1)}%</div>
      <div style="font-size:9px;color:#888;">Aporte: ${(this.promedioMBA*this.pesoMBA).toFixed(1)}%</div>
    </div>
    <div class="peso-card">
      <div class="l">MBR – Recursos (${(this.pesoMBR*100).toFixed(0)}%)</div>
      <div class="g" style="color:${this.promedioMBR>=75?'#198754':'#dc3545'}">${this.promedioMBR.toFixed(1)}%</div>
      <div style="font-size:9px;color:#888;">Aporte: ${(this.promedioMBR*this.pesoMBR).toFixed(1)}%</div>
    </div>
    <div class="peso-card">
      <div class="l">MBG – Gestión (${(this.pesoMBG*100).toFixed(0)}%)</div>
      <div class="g" style="color:${this.masde200Aves?(this.promedioMBG>=75?'#198754':'#dc3545'):'#999'}">${this.masde200Aves ? this.promedioMBG.toFixed(1)+'%' : 'N/A'}</div>
      <div style="font-size:9px;color:#888;">${this.masde200Aves ? 'Aporte: '+(this.promedioMBG*this.pesoMBG).toFixed(1)+'%' : 'No aplica (<200 aves)'}</div>
    </div>
  </div>
  <h2>1. Medidas Basadas en los Recursos (MBR)</h2>
  <table>
    <thead><tr><th style="width:45px">ID</th><th>Criterio</th><th style="width:60px;text-align:center">Puntaje</th><th>Comentario</th></tr></thead>
    <tbody>${filasMBR}</tbody>
  </table>
  <h2>2. Medidas Basadas en el Animal (MBA)</h2>
  <table>
    <thead><tr><th style="width:45px">ID</th><th>Criterio</th><th style="width:60px;text-align:center">Puntaje</th><th>Comentario</th></tr></thead>
    <tbody>${filasMBA}</tbody>
  </table>
  ${this.masde200Aves ? `
  <h2>3. Medidas Basadas en la Gestión (MBG)</h2>
  <table>
    <thead><tr><th style="width:45px">ID</th><th>Criterio</th><th style="width:60px;text-align:center">Puntaje</th><th>Comentario</th></tr></thead>
    <tbody>${filasMBG}</tbody>
  </table>` : '<p style="font-size:10px;color:#888;font-style:italic;">MBG no aplica para predios con menos de 200 aves.</p>'}
  <div class="firma-box">
    <div class="firma-item">Firma del Evaluador<br><br><br>${p.responsable || '________________________'}</div>
    <div class="firma-item">Firma del Responsable del Predio<br><br><br>________________________</div>
    <div class="firma-item">Sello / Huella<br><br><br></div>
  </div>
  <footer>Documento generado el ${new Date().toLocaleDateString('es-CO')} – ICA Versión 1.0 (2024) – Bienestar Animal Codornices de Postura</footer>
</body>
</html>`;

    const ventana = window.open('', '_blank', 'width=900,height=700');
    if (!ventana) {
      alert('El navegador bloqueó la ventana emergente. Permita pop-ups para este sitio.');
      return;
    }
    ventana.document.write(html);
    ventana.document.close();
    ventana.focus();
    setTimeout(() => { ventana.print(); }, 600);
  }

  private _filaCriterio(c: Criterio): string {
    const claseColor =
      c.puntos === 100 ? 'puntaje-100' :
      c.puntos === 55  ? 'puntaje-55'  :
      c.puntos === 50  ? 'puntaje-50'  : 'puntaje-0';
    return `<tr>
      <td><b>${c.id}</b></td>
      <td>${c.desc}</td>
      <td class="${claseColor}" style="text-align:center">${c.puntos}</td>
      <td>${c.comentario || '<span style="color:#bbb">—</span>'}</td>
    </tr>`;
  }
}