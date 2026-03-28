import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Grupo01 as Grupo01Service } from '../../services/grupo01';

@Component({
  selector: 'app-grupo01',
  imports: [CommonModule],
  templateUrl: './grupo01.html',
  styleUrl: './grupo01.scss',
  providers: [Grupo01Service],
})
export class Grupo01 implements OnInit {
    datos: any[] = [];

  constructor(private grupo01Service: Grupo01Service) {}
  ngOnInit(): void {
     this.grupo01Service.obtenerDatos().subscribe((resp: any[]) => {
      this.datos = resp;
    });
  }

}
