import { Component, OnInit } from '@angular/core';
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
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';

interface IndicadorUI {
  codigo?: string;
  indicadorId?: number;
  id: string;
  titulo: string;
  desc: string;
  tipo: string;
  puntos: number;
  comentario: string;
  imagenes: string[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Opciones de puntaje — Metodología ICA / PorkColombia 2024 v3.0
// ─────────────────────────────────────────────────────────────────────────────
const OPC_BINARIO = [
  { valor: 100, texto: 'Cumple (100)' },
  { valor: 0,   texto: 'No Cumple (0)' },
];
const OPC_3N = [
  { valor: 100, texto: 'Cumple (100)' },
  { valor: 55,  texto: 'Parcial (55)' },
  { valor: 0,   texto: 'No Cumple (0)' },
];
const OPC_4N = [
  { valor: 100, texto: 'Cumple (100)' },
  { valor: 55,  texto: 'Parcial (55)' },
  { valor: 20,  texto: 'Deficiente (20)' },
  { valor: 0,   texto: 'No Cumple (0)' },
];
const OPC_5N = [
  { valor: 100, texto: '≥50% animales interactuando (100)' },
  { valor: 80,  texto: '≥40% animales interactuando (80)'  },
  { valor: 55,  texto: '≥30% animales interactuando (55)'  },
  { valor: 20,  texto: '≥20% animales interactuando (20)'  },
  { valor: 0,   texto: '<20% animales interactuando (0)'   },
];
const OPC_BEBEDEROS = [
  { valor: 100, texto: '1 beb./10 animales + ≥2 puntos de agua (100)' },
  { valor: 80,  texto: '1 beb./10 animales, sin ≥2 puntos (80)'       },
  { valor: 55,  texto: 'Beb. insuficientes + ≥2 puntos de agua (55)'  },
  { valor: 20,  texto: 'Beb. insuficientes, sin ≥2 puntos (20)'       },
];
const OPC_MORT_LECHONES = [
  { valor: 100, texto: '0% – <10% (100)'  },
  { valor: 80,  texto: '10% – <11% (80)'  },
  { valor: 55,  texto: '11% – <12% (55)'  },
  { valor: 20,  texto: '12% – ≤13% (20)'  },
  { valor: 0,   texto: '>13% (0)'          },
];
const OPC_MORT_HEMBRAS = [
  { valor: 100, texto: '0% – <5% (100)'   },
  { valor: 80,  texto: '5% – <6% (80)'    },
  { valor: 55,  texto: '6% – <10% (55)'   },
  { valor: 20,  texto: '10% – ≤12% (20)'  },
  { valor: 0,   texto: '>12% (0)'          },
];
const OPC_MORT_PRECEBO = [
  { valor: 100, texto: 'Precebo ≤2% / Ceba ≤1% (100)'           },
  { valor: 55,  texto: 'Precebo 2.1–3.8% / Ceba 1.1–2.8% (55)' },
  { valor: 20,  texto: 'Precebo 3.8–5% / Ceba 2.8–4.5% (20)'   },
  { valor: 0,   texto: 'Precebo >5% / Ceba >4.5% (0)'           },
];
const OPC_SACRIFICIO = [
  { valor: 100, texto: 'Cumple los 3 descriptores (100)' },
  { valor: 55,  texto: 'Cumple 2 descriptores (55)'      },
  { valor: 20,  texto: 'Cumple 1 descriptor (20)'        },
  { valor: 0,   texto: 'No cumple ningún descriptor (0)' },
];
const OPC_ALIM = [
  { valor: 100, texto: 'Cumple los 5 aspectos (100)'          },
  { valor: 55,  texto: 'Cumple 4 aspectos (55)'               },
  { valor: 20,  texto: 'Cumple 3 aspectos (20)'               },
  { valor: 0,   texto: '<3 aspectos o alimentos vencidos (0)' },
];

@Component({
  selector: 'app-porcinos',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatTabsModule, MatTableModule, MatCardModule,
    MatToolbarModule, MatSidenavModule, MatButtonModule,
    MatIconModule, MatDialogModule,
  ],
  templateUrl: './porcinos.html',
  styleUrls: ['./porcinos.scss'],
})
export class Porcinos implements OnInit {

  evaluacionId: string | number = ''; // ID requerido para guardar los resultados

  constructor(private api: ApiService) {}

  descargarPDFActiva = false;

  // ── MBR ─────────────────────────────────────────────────────────────────
  criteriosMBR: IndicadorUI[] = [
    {
      id: '1.1', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Estado de los comederos',
      desc: 'Se evalúa que el material, conservation y diseño del comedero no represente riesgo de contaminación para el alimento. Se considera limpio cuando no hay presencia de heces ni moho.',
    },
    {
      id: '1.2', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Acceso al agua — flujo',
      desc: 'Se verifica el caudal mínimo: lechones <20 kg → 0,3 L/min; cerdos 20-100 kg → 1,0-1,5 L/min; cerdas gestantes/lactantes y machos → 1,5-2 L/min. Se mide con cronómetro y recipiente de volumen conocido.',
    },
    {
      id: '1.3', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Estado de limpieza de los bebederos',
      desc: 'El bebedero se clasifica como "limpio" si no presenta heces ni moho en su interior. Un bebedero sucio representa riesgo sanitario para los animales.',
    },
    {
      id: '1.4', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Altura de los bebederos',
      desc: 'Para bebederos de chupo: lechones 40 cm, cerdos 20-100 kg y cerdas/verracos 70 cm. Bebederos lineales tipo tolva: 40-50 cm. Todos los animales del corral deben poder acceder sin dificultad.',
    },
    {
      id: '1.5', tipo: 'BEBE', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Número de bebederos por animal',
      desc: 'Se requiere mínimo 1 bebedero funcional por cada 10 cerdos (o 8 cm de bebedero lineal por animal), más al menos 2 puntos de agua disponibles por animal a partir de precebo.',
    },
    {
      id: '1.6', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Protección ante condiciones ambientales',
      desc: 'Las instalaciones deben proteger a los animales de lluvia, insolación, predadores y enfermedades. En sistemas extensivos debe existir refugio, zona arbolada o cubierto disponible.',
    },
    {
      id: '1.7', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Ventilación',
      desc: 'Se verifica que los niveles de amoniaco sean inferiores a 20 ppm y el CO₂ inferior a 2.500 ppm. Sin equipos de medición, se evalúa mediante percepción sensorial (irritación en ojos y mucosas).',
    },
    {
      id: '1.8', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Iluminación',
      desc: 'Se requieren mínimo 8 horas de luz al día (natural o artificial). Se considera adecuada cuando es posible leer un texto en Times New Roman tamaño 10 sin dificultad en el interior de la nave.',
    },
    {
      id: '1.9', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Superficie de descanso',
      desc: 'Los pisos de corrales y jaulas deben ser antideslizantes y no presentar acumulación de líquidos como agua de bebederos u orina, para evitar caídas y lesiones en los animales.',
    },
    {
      id: '1.10', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Resguardo para lechones',
      desc: 'Las instalaciones de maternidad deben contar con elementos para prevenir el aplastamiento de lechones por la cerda (barras laterales, zonas de escape o calefacción). Aplica en granjas de cría y ciclo completo.',
    },
    {
      id: '1.11', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Espacio disponible para cerdas',
      desc: 'Se verifica el área libre (m²) por animal en corrales y jaulas según etapa: gestación y lactancia. Para corrales con <6 cerdas adultas se requiere >3,97 m²/animal; en jaulas, largo >2,40 m y ancho >0,7 m.',
    },
    {
      id: '1.12', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Jaulas de libre acceso y/o muros de ocultación',
      desc: 'Obligatorio en corrales con más de 40 cerdas. Estos elementos protegen a las hembras subordinadas de las dominantes durante conflictos sociales. Su ausencia resta 2 puntos al criterio de facilidad de movimiento.',
    },
    {
      id: '1.13', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Jaulas adecuadas al tamaño de la cerda',
      desc: 'La jaula debe permitir que la cerda se levante, acueste y amamante sin tocar simultáneamente ambos lados ni la barra superior, y sin que la glándula mamaria quede comprimida contra la pared.',
    },
    {
      id: '1.14', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Espacio disponible para verracos',
      desc: 'En corral: área >7,2 m² y ancho >2,64 m para calificación máxima. En jaula: largo >2,88 m y ancho >0,84 m. En caso de discrepancia entre tipos de alojamiento se toma el puntaje más bajo.',
    },
    {
      id: '1.15', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Espacio disponible — precebo, ceba y reemplazos',
      desc: 'Se calcula la constante k = A / PV⁰·⁶⁶ donde A es el área por animal en m² y PV el peso vivo promedio. k ≥ 0,040 = 100 pts; k 0,034-0,039 = 55 pts; k ≤ 0,033 = 0 pts.',
    },
    {
      id: '1.16', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Inspección de los animales',
      desc: 'Todos los espacios y animales de los corrales deben poder inspeccionarse fácilmente. Se evalúa el número de zonas donde la inspección no es posible: ninguna = 100, una = 55, dos = 20, más de dos = 0.',
    },
    {
      id: '1.17', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Instalaciones y elementos para manejo',
      desc: 'Los pasillos de conducción deben estar en buen estado, sin encharcamientos ni obstáculos. Deben existir elementos de arreo adecuados que no causen lesiones ni sufrimiento a los cerdos.',
    },
    {
      id: '1.18', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Material de enriquecimiento ambiental',
      desc: 'Los animales en corrales deben tener acceso permanente a materiales destructibles, masticables e inocuos (paja, cuerdas, cascarilla, etc.) para prevenir comportamientos anormales como caudofagia.',
    },
  ];

  // ── MBA ─────────────────────────────────────────────────────────────────
  criteriosMBA: IndicadorUI[] = [
    {
      id: '2.1', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Condición corporal — gestantes, lactantes, reemplazo y verracos',
      desc: 'Se evalúa la prominencia de columna vertebral, cadera y tuberosidad isquiática. Puntuación 0 = normal; 1 = delgada u obesa; 2 = caquéctica. Se califica sobre la proporción de animales en cada categoría.',
    },
    {
      id: '2.2', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Condición corporal — precebo y ceba',
      desc: 'Se evalúa la visibilidad de columna, cadera y tuberosidad isquiática en pie. Menos del 3% con puntuación 2 = 100 pts; 3-8,4% = 55 pts; 8,5-32% = 20 pts; más del 32% = 0 pts.',
    },
    {
      id: '2.3', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Heces sobre el cuerpo — cerdas y verracos',
      desc: 'Se evalúa un lado del animal de forma aleatoria y consistente. Se considera "sucio" cuando más del 30% del lado evaluado está cubierto de heces. Hasta 2,5% sucios = 100 pts.',
    },
    {
      id: '2.4', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Heces sobre el cuerpo — lechones lactantes',
      desc: 'Un lechón se clasifica sucio cuando >10% de su lado evaluado tiene heces. La camada se clasifica sucia cuando >50% de sus lechones están sucios. Hasta 10% de camadas sucias = 100 pts.',
    },
    {
      id: '2.5', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Heces sobre el cuerpo — precebo y ceba',
      desc: 'Se considera "sucio" cuando más del 50% del lado evaluado está cubierto de heces. Hasta 6% de animales sucios = 100 pts; 6-16% = 55 pts; 16-60% = 20 pts; más del 60% = 0 pts.',
    },
    {
      id: '2.6', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Jadeo y/o temblores',
      desc: 'El jadeo se evalúa en reposo: >28 RPM en adultos o >55 RPM en lechones indica estrés por calor. Los temblores indican estrés por frío. Se toma la menor puntuación entre jadeo y temblores. 0% = 100 pts; ≤8% = 55 pts.',
    },
    {
      id: '2.7', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Amontonamiento',
      desc: 'Indicador de estrés térmico por frío. Se considera amontonamiento cuando un cerdo está tumbado con más de la mitad del cuerpo sobre otro cerdo. Se evalúa entrando silenciosamente a la nave. 0% = 100 pts; ≤20% = 55 pts.',
    },
    {
      id: '2.8', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Heridas graves en el cuerpo',
      desc: 'Se considera lesión grave una herida abierta de más de 5 cm en cualquier parte del cuerpo. Se evalúa un solo lado del animal elegido aleatoriamente. Hasta 5% de animales afectados = 100 pts.',
    },
    {
      id: '2.9', tipo: '5N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Uso de material de enriquecimiento',
      desc: 'Se observa la proporción de animales interactuando activamente con el material de enriquecimiento disponible. La evaluación se realiza en horas de actividad, al menos 1 hora después de la alimentación.',
    },
    {
      id: '2.10', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Relación humano-animal — cerdas gestantes',
      desc: 'Test de 3 fases (cada una ≥10 seg): Fase 1 posición inicial a 0,5 m; Fase 2 paso diagonal agachado; Fase 3 intento de toque entre orejas. Según la reacción se asigna 0, 1 o 2. ≤10% con puntuación 2 = 100 pts.',
    },
    {
      id: '2.11', tipo: '4N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Relación humano-animal — precebo y ceba',
      desc: 'Se evalúa la respuesta de pánico del grupo (huida, amontonamiento en rincón) al caminar por el perímetro del corral dos veces. Si >60% muestran pánico en la segunda vuelta, el corral puntúa 2 (negativo).',
    },
  ];

  // ── MBG ─────────────────────────────────────────────────────────────────
  criteriosMBG: IndicadorUI[] = [
    {
      id: '3.1', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Identificación de animales',
      desc: 'Los métodos aceptados son chapetas auriculares, tatuajes, marcado en frío y dispositivos de radiofrecuencia. No se permiten muescas en orejas ni marcaje con hierro en caliente (mutilación).',
    },
    {
      id: '3.2', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Dietas balanceadas con registro ICA',
      desc: 'Todo alimento comercial debe tener registro ICA vigente. Las dietas no comerciales requieren documento firmado por nutricionista, zootecnista o MVZ con matrícula profesional vigente que avale su inocuidad.',
    },
    {
      id: '3.3', tipo: 'ALIM', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Alimentación adaptada a necesidades fisiológicas',
      desc: 'Se verifican 5 aspectos: documentación por etapa, registros de suministro, procedimientos de manejo, bodegas o silos adecuados y correcta localización del alimento (sobre estibas, separado de paredes).',
    },
    {
      id: '3.4', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Ayuno antes del transporte',
      desc: 'Se verifica que exista registro de horas de ayuno para animales destinados a planta de beneficio. El período mínimo es de 8 horas. En ningún caso se suspende el suministro de agua en la granja.',
    },
    {
      id: '3.5', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Plan de contingencia — falta de agua y alimento',
      desc: 'La granja debe contar con un protocolo documentado que establezca las acciones a seguir ante interrupciones en el abastecimiento de agua o alimento para los animales.',
    },
    {
      id: '3.6', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Plan para desastres naturales',
      desc: 'Debe existir conocimiento del plan de contingencia oficial para desastres (terremotos, inundaciones, incendios). Incluye procedures de evacuación, conservación de reservas y sacrificio humanitario si es necesario.',
    },
    {
      id: '3.7', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Plan sanitario documentado',
      desc: 'Debe ser elaborado por un MV o MVZ con matrícula vigente. Incluye enfermedades de control oficial, endémicas de la zona, plan de vacunación y desparasitación, diagnóstico y tratamientos. Se actualiza mínimo una vez al año.',
    },
    {
      id: '3.8', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Programas oficiales del ICA',
      desc: 'Se verifica el Registro Único de Vacunación (RUV) y la chapeta de campaña vigente. En zonas libres de PPC solo se exige chapeta y RUV. Granjas de ceba deben presentar guía de ingreso de animales.',
    },
    {
      id: '3.9', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Enfermedades de declaración obligatoria',
      desc: 'Debe existir un instructivo visible con la sintomatología de enfermedades de control oficial, nombres y teléfonos de contacto del ICA. Todo el personal debe conocer el procedimiento de notificación.',
    },
    {
      id: '3.10', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Tratamiento de animales enfermos',
      desc: 'Los animales enfermos deben identificarse, aislarse y recibir atención inmediata según indicaciones del MV/MVZ. Se requiere área de enfermería señalizada y registro de medicamentos aplicados. Si no hay recuperación posible, se aplica sacrificio humanitario.',
    },
    {
      id: '3.11', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Buenas prácticas de uso de medicamentos (BPUMV)',
      desc: 'Se verifica registro ICA de medicamentos, ausencia de sustancias prohibidas (cloranfenicol, nitrofuranos, etc.), respeto de tiempos de retiro, registros de aplicación, prescripción por MV/MVZ y almacenamiento adecuado.',
    },
    {
      id: '3.12', tipo: 'MORT_L', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Registro de mortalidad — lechones lactantes',
      desc: 'Se calcula: (animales muertos / total animales) × 100. El registro debe incluir fecha, identificación, etapa, causa probable y responsable. Referencia: mortalidad 0-10% = 100 pts; >13% = 0 pts.',
    },
    {
      id: '3.13', tipo: 'MORT_H', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Registro de mortalidad — hembras de cría',
      desc: 'Se calcula el porcentaje de mortalidad en el último año. Referencia: 0-5% = 100 pts; 5-6% = 80 pts; 6-10% = 55 pts; 10-12% = 20 pts; >12% = 0 pts.',
    },
    {
      id: '3.14', tipo: 'MORT_P', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Registro de mortalidad — precebo y ceba',
      desc: 'Se evalúan precebo y ceba por separado. Precebo: ≤2% = 100 pts; ceba: ≤1% = 100 pts. Se toma el menor resultado entre las dos etapas como puntuación final del indicador.',
    },
    {
      id: '3.15', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Procedimiento de manejo de animales',
      desc: 'Debe existir documento que describa métodos de movilización y arreo (sin movimientos bruscos ni ruidos), técnicas de sujeción por etapa productiva, y la prohibición de elementos contundentes, cortopunzantes o eléctricos.',
    },
    {
      id: '3.16', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Prácticas dolorosas — descolmille y/o limado de colmillos',
      desc: 'Solo se permite cuando hay evidencia de lesiones en ubre, área facial u orejas. Debe realizarlo personal capacitado y avalado por MV/MVZ. El limado selectivo puntúa 100; corte rutinario puntúa 0.',
    },
    {
      id: '3.17', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Prácticas dolorosas — descole (caudectomía)',
      desc: 'El descole con analgesia y anestesia por personal capacitado y con documento de justificación = 100 pts. Sin anestesia antes de 7 días = 55 pts. Después de 7 días sin anestesia o sin documento = 0 pts.',
    },
    {
      id: '3.18', tipo: '3N', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Castración inmunológica y/o castración quirúrgica',
      desc: 'La inmunocastración siguiendo el rotulado del producto o la castración quirúrgica con anestesia y analgesia = 100 pts. Sin anestesia antes de 7 días = 55 pts. Después de 7 días sin anestesia = 0 pts.',
    },
    {
      id: '3.19', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Intervenciones quirúrgicas por personal adecuado',
      desc: 'Procedimientos menores (castraciones adultos, prolapsos) pueden realizarlos personal entrenado con competencias demostrables. Los procedimientos mayores son exclusivos del MV/MVZ. Todos bajo protocolo de analgesia.',
    },
    {
      id: '3.20', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Capacitación en sacrificio humanitario y eutanasia',
      desc: 'Todo el personal que realice sacrificio humanitario o eutanasia debe estar capacitado y autorizado por un MV/MVZ con matrícula vigente. Se verifica mediante registro o certificado de capacitación.',
    },
    {
      id: '3.21', tipo: 'SACRIFICIO', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Procedimiento para el sacrificio humanitario',
      desc: 'Se verifican 3 descriptores: (1) procedimiento documentado con métodos OMSA, (2) elementos adecuados en buen estado, (3) registro de cada evento con identificación, causa, método y responsable.',
    },
    {
      id: '3.22', tipo: 'BIN', puntos: 0, comentario: '', imagenes: [] as string[],
      titulo: 'Capacitación del personal en manejo, salud y bienestar',
      desc: 'Se verifica registro o certificado de formación de todo el personal en uso de medicamentos, reproducción, manejo y bienestar animal. El personal debe demostrar conocimientos al ser entrevistado.',
    },
  ];

  // Ejemplo: cargar indicadores desde la BD al iniciar
  ngOnInit() {
    this.api.getIndicadores().subscribe(data => {
      this.criteriosMBR = data.MBR.map((ind: any) => ({
        codigo: ind.codigo,
        indicadorId: ind.id,
        id: ind.codigo,
        titulo: ind.titulo,
        desc: ind.descripcion,
        tipo: ind.tipoOpciones,
        puntos: 0,
        comentario: '',
        imagenes: []
      }));
      // igual para MBA y MBG
      if (data.MBA) {
        this.criteriosMBA = data.MBA.map((ind: any) => ({
          codigo: ind.codigo,
          indicadorId: ind.id,
          id: ind.codigo,
          titulo: ind.titulo,
          desc: ind.descripcion,
          tipo: ind.tipoOpciones,
          puntos: 0,
          comentario: '',
          imagenes: []
        }));
      }
      if (data.MBG) {
        this.criteriosMBG = data.MBG.map((ind: any) => ({
          codigo: ind.codigo,
          indicadorId: ind.id,
          id: ind.codigo,
          titulo: ind.titulo,
          desc: ind.descripcion,
          tipo: ind.tipoOpciones,
          puntos: 0,
          comentario: '',
          imagenes: []
        }));
      }
    });
  }

  // Ejemplo: guardar evaluación
  guardar() {
    if (!this.evaluacionId) {
      alert('Por favor ingresa el ID de la evaluación antes de guardar.');
      return;
    }

    const evaluacionIdNum = Number(this.evaluacionId);
    if (!Number.isInteger(evaluacionIdNum) || evaluacionIdNum <= 0) {
      alert('Por favor ingresa un ID de evaluación válido (número entero mayor que 0).');
      return;
    }

    const resultados = [
      ...this.criteriosMBR,
      ...this.criteriosMBA,
      ...this.criteriosMBG,
    ].map(c => ({ indicadorId: c.indicadorId ?? c.id, puntos: c.puntos, comentario: c.comentario }));

    this.api.guardarResultados(evaluacionIdNum, resultados).subscribe({
      next: (res) => {
        console.log('Guardado:', res);
        this.descargarPDFActiva = true;
        alert('Resultados guardados con éxito. Ahora puedes generar recomendaciones.');
      },
      error: (err: any) => {
        console.error('Error al guardar resultados:', err);
        if (err?.status === 401 || err?.status === 403) {
          alert('Tu sesión no es válida o expiró. Por favor inicia sesión nuevamente antes de guardar.');
          return;
        }
        const backendMessage = err?.error?.error || err?.message || 'Verifica el ID de evaluación y vuelve a intentar.';
        alert(`No se pudieron guardar los resultados. ${backendMessage}`);
      }
    });
  }

  generarRecomendaciones() {
    if (!this.evaluacionId) {
      alert('Por favor ingresa el ID de la evaluación antes de generar recomendaciones.');
      return;
    }

    this.api.generarRecomendaciones(+(this.evaluacionId)).subscribe({
      next: (res) => {
        console.log('Recomendaciones generadas:', res);
        this.descargarPDFActiva = true;
        alert('Recomendaciones generadas correctamente. Ahora puedes descargar el PDF.');
      },
      error: (err) => {
        console.error('Error al generar recomendaciones:', err);
        alert('No se pudieron generar las recomendaciones. Verifica que la evaluación exista.');
      }
    });
  }

  descargarRecomendacionesPDF() {
    if (!this.evaluacionId) {
      alert('Por favor ingresa el ID de la evaluación para descargar el PDF.');
      return;
    }

    this.api.getRecomendacionesPDF(+(this.evaluacionId)).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `recomendaciones_evaluacion_${this.evaluacionId}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error al descargar PDF:', err);
        alert('No se pudo descargar el PDF. Verifica que la evaluación exista y que las recomendaciones estén generadas.');
      }
    });
  }

  // ── Opciones por tipo ────────────────────────────────────────────────────
  opciones(element: any) { return this._opc(element.tipo); }

  private _opc(tipo: string) {
    switch (tipo) {
      case 'BIN':        return OPC_BINARIO;
      case '3N':         return OPC_3N;
      case '4N':         return OPC_4N;
      case '5N':         return OPC_5N;
      case 'BEBE':       return OPC_BEBEDEROS;
      case 'MORT_L':     return OPC_MORT_LECHONES;
      case 'MORT_H':     return OPC_MORT_HEMBRAS;
      case 'MORT_P':     return OPC_MORT_PRECEBO;
      case 'SACRIFICIO': return OPC_SACRIFICIO;
      case 'ALIM':       return OPC_ALIM;
      default:           return OPC_3N;
    }
  }

  // ── Modal ────────────────────────────────────────────────────────────────
  modalActivo: any = null;
  modalTipo: 'comentario' | 'imagen' | null = null;

  abrirModal(elemento: any, tipo: 'comentario' | 'imagen') {
    this.modalActivo = elemento;
    this.modalTipo = tipo;
  }

  cerrarModal() {
    this.modalActivo = null;
    this.modalTipo = null;
  }

  onImagenSeleccionada(event: any, elemento: any) {
    const files: FileList = event.target.files;
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (e: any) => elemento.imagenes.push(e.target.result);
      reader.readAsDataURL(file);
    });
  }

  eliminarImagen(elemento: any, index: number) {
    elemento.imagenes.splice(index, 1);
  }

  // ── Promedios ────────────────────────────────────────────────────────────
  get promedioMBR(): number {
    const suma = this.criteriosMBR.reduce((a, i) => a + Number(i.puntos), 0);
    return (suma / (this.criteriosMBR.length * 100)) * 100 || 0;
  }
  get promedioMBA(): number {
    const suma = this.criteriosMBA.reduce((a, i) => a + Number(i.puntos), 0);
    return (suma / (this.criteriosMBA.length * 100)) * 100 || 0;
  }
  get promedioMBG(): number {
    const suma = this.criteriosMBG.reduce((a, i) => a + Number(i.puntos), 0);
    return (suma / (this.criteriosMBG.length * 100)) * 100 || 0;
  }

  /** MBA×60% + MBR×25% + MBG×15% — Tabla 3, p.20 */
  get calificacionGlobal(): number {
    return Math.round(
      (this.promedioMBA * 0.60) +
      (this.promedioMBR * 0.25) +
      (this.promedioMBG * 0.15)
    );
  }

  get estadoFinal() {
    const p = this.calificacionGlobal;
    if (p >= 90) return { nivel: 'Excelente', cardClass: 'global-excelente' };
    if (p >= 75) return { nivel: 'Alto',      cardClass: 'global-alto'      };
    if (p >= 50) return { nivel: 'Medio',     cardClass: 'global-medio'     };
    return               { nivel: 'Bajo',      cardClass: 'global-bajo'      };
  }
}