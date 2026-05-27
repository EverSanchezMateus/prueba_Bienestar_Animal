// prisma/seed.js
// Puebla la tabla "indicadores" con todos los indicadores del ICA

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

const indicadores = [
  // ── MBR — Medidas Basadas en los Recursos ──────────────────
  { codigo: '1.1',  tipo: 'MBR', tipoOpciones: '3N',    titulo: 'Estado de los comederos',                           descripcion: 'Se evalúa que el material, conservación y diseño del comedero no represente riesgo de contaminación. Limpio = sin heces ni moho.' },
  { codigo: '1.2',  tipo: 'MBR', tipoOpciones: '4N',    titulo: 'Acceso al agua — flujo',                            descripcion: 'Aforo mínimo: lechones <20 kg → 0,3 L/min; 20-100 kg → 1,0-1,5 L/min; gestantes/lactantes/machos → 1,5-2 L/min.' },
  { codigo: '1.3',  tipo: 'MBR', tipoOpciones: '4N',    titulo: 'Estado de limpieza de los bebederos',               descripcion: 'Limpio = sin heces ni moho. Sucio = presencia de heces y/o moho en el interior del bebedero.' },
  { codigo: '1.4',  tipo: 'MBR', tipoOpciones: '4N',    titulo: 'Altura de los bebederos',                           descripcion: 'Chupo: lechones 40 cm, cerdos 20-100 kg y cerdas/verracos 70 cm. Tolva: 40-50 cm. Todos los animales deben acceder sin dificultad.' },
  { codigo: '1.5',  tipo: 'MBR', tipoOpciones: 'BEBE',  titulo: 'Número de bebederos por animal',                    descripcion: 'Mínimo 1 bebedero funcional/10 cerdos (o 8 cm lineal/animal) + al menos 2 puntos de agua por animal desde precebo.' },
  { codigo: '1.6',  tipo: 'MBR', tipoOpciones: 'BIN',   titulo: 'Protección ante condiciones ambientales',           descripcion: 'Las instalaciones deben proteger de lluvia, insolación y predadores. En extensivo debe existir refugio o zona arbolada.' },
  { codigo: '1.7',  tipo: 'MBR', tipoOpciones: '4N',    titulo: 'Ventilación',                                       descripcion: 'NH₃ < 20 ppm y CO₂ < 2.500 ppm. Sin equipos se evalúa por percepción sensorial (irritación ocular/mucosas).' },
  { codigo: '1.8',  tipo: 'MBR', tipoOpciones: '4N',    titulo: 'Iluminación',                                       descripcion: 'Mínimo 8 horas/día natural o artificial. Adecuada cuando se puede leer Times New Roman tamaño 10 sin dificultad.' },
  { codigo: '1.9',  tipo: 'MBR', tipoOpciones: 'BIN',   titulo: 'Superficie de descanso',                            descripcion: 'Pisos antideslizantes sin acumulación de líquidos (agua de bebederos, orina) para evitar caídas y lesiones.' },
  { codigo: '1.10', tipo: 'MBR', tipoOpciones: 'BIN',   titulo: 'Resguardo para lechones',                           descripcion: 'Maternidad con barras anti-aplastamiento, zonas de escape o calefacción. Aplica granjas de cría y ciclo completo.' },
  { codigo: '1.11', tipo: 'MBR', tipoOpciones: '3N',    titulo: 'Espacio disponible para cerdas',                    descripcion: 'Área libre por animal en corrales y jaulas según etapa (gestación/lactancia). <6 cerdas adultas: >3,97 m²; jaula: largo >2,40 m y ancho >0,7 m.' },
  { codigo: '1.12', tipo: 'MBR', tipoOpciones: 'BIN',   titulo: 'Jaulas de libre acceso y/o muros de ocultación',   descripcion: 'Obligatorio con más de 40 cerdas. Protegen hembras subordinadas de dominantes. Ausencia resta 2 pts al criterio de facilidad de movimiento.' },
  { codigo: '1.13', tipo: 'MBR', tipoOpciones: 'BIN',   titulo: 'Jaulas adecuadas al tamaño de la cerda',           descripcion: 'La cerda debe levantarse, acostarse y amamantar sin tocar ambos lados ni la barra superior ni comprimir la glándula mamaria.' },
  { codigo: '1.14', tipo: 'MBR', tipoOpciones: '3N',    titulo: 'Espacio disponible para verracos',                  descripcion: 'Corral: área >7,2 m² y ancho >2,64 m. Jaula: largo >2,88 m y ancho >0,84 m. Se toma el puntaje más bajo entre tipos de alojamiento.' },
  { codigo: '1.15', tipo: 'MBR', tipoOpciones: '3N',    titulo: 'Espacio disponible — precebo, ceba y reemplazos',  descripcion: 'k = A / PV⁰·⁶⁶. k ≥ 0,040 = 100 pts; k 0,034-0,039 = 55 pts; k ≤ 0,033 = 0 pts.' },
  { codigo: '1.16', tipo: 'MBR', tipoOpciones: '4N',    titulo: 'Inspección de los animales',                        descripcion: 'Todos los espacios y animales deben inspeccionarse fácilmente. Ninguna zona sin acceso = 100; una = 55; dos = 20; más de dos = 0.' },
  { codigo: '1.17', tipo: 'MBR', tipoOpciones: 'BIN',   titulo: 'Instalaciones y elementos para manejo',            descripcion: 'Pasillos en buen estado, sin encharcamientos ni obstáculos. Elementos de arreo que no causen lesiones ni sufrimiento.' },
  { codigo: '1.18', tipo: 'MBR', tipoOpciones: 'BIN',   titulo: 'Material de enriquecimiento ambiental disponible', descripcion: 'Acceso permanente a materiales destructibles, masticables e inocuos (paja, cuerdas, cascarilla) para prevenir caudofagia.' },

  // ── MBA — Medidas Basadas en el Animal ─────────────────────
  { codigo: '2.1',  tipo: 'MBA', tipoOpciones: '4N',    titulo: 'Condición corporal — gestantes, lactantes, reemplazo y verracos', descripcion: 'Puntuación 0 = normal; 1 = delgada u obesa; 2 = caquéctica. <10% con puntaje 2 y <10% con puntaje 1 = 100 pts.' },
  { codigo: '2.2',  tipo: 'MBA', tipoOpciones: '4N',    titulo: 'Condición corporal — precebo y ceba',                descripcion: 'Visibilidad columna, cadera y tuberosidad isquiática. <3% con puntuación 2 = 100 pts; 3-8,4% = 55 pts; 8,5-32% = 20 pts; >32% = 0 pts.' },
  { codigo: '2.3',  tipo: 'MBA', tipoOpciones: '4N',    titulo: 'Heces sobre el cuerpo — cerdas y verracos',          descripcion: 'Sucio = >30% del lado evaluado con heces. Hasta 2,5% de animales sucios = 100 pts; 2,5-10% = 55 pts; 10-15% = 20 pts; >15% = 0 pts.' },
  { codigo: '2.4',  tipo: 'MBA', tipoOpciones: '4N',    titulo: 'Heces sobre el cuerpo — lechones lactantes',         descripcion: 'Lechón sucio = >10% del lado con heces. Camada sucia = >50% lechones sucios. ≤10% camadas sucias = 100 pts.' },
  { codigo: '2.5',  tipo: 'MBA', tipoOpciones: '4N',    titulo: 'Heces sobre el cuerpo — precebo y ceba',             descripcion: 'Sucio = >50% del lado con heces. ≤6% animales sucios = 100 pts; 6-16% = 55 pts; 16-60% = 20 pts; >60% = 0 pts.' },
  { codigo: '2.6',  tipo: 'MBA', tipoOpciones: '3N',    titulo: 'Jadeo y/o temblores',                                descripcion: 'Jadeo en reposo: >28 RPM adultos o >55 RPM lechones. Temblores = estrés por frío. Se toma la menor puntuación. 0% = 100; ≤8% = 55.' },
  { codigo: '2.7',  tipo: 'MBA', tipoOpciones: '3N',    titulo: 'Amontonamiento',                                     descripcion: 'Estrés térmico por frío. Cerdo tumbado con >mitad del cuerpo sobre otro. Evaluación silenciosa al entrar. 0% = 100; ≤20% = 55.' },
  { codigo: '2.8',  tipo: 'MBA', tipoOpciones: '4N',    titulo: 'Heridas graves en el cuerpo',                        descripcion: 'Herida abierta >5 cm. ≤5% animales afectados = 100 pts; 5-15% = 55 pts; 15-20% = 20 pts; >20% = 0 pts.' },
  { codigo: '2.9',  tipo: 'MBA', tipoOpciones: '5N',    titulo: 'Uso de material de enriquecimiento',                 descripcion: 'Proporción de animales interactuando activamente con enriquecimiento. Evaluar en horas de actividad, 1h después de la alimentación.' },
  { codigo: '2.10', tipo: 'MBA', tipoOpciones: '3N',    titulo: 'Relación humano-animal — cerdas gestantes',          descripcion: 'Test 3 fases (≥10 seg c/u): posición inicial 0,5 m, paso diagonal agachado, intento de toque entre orejas. ≤10% con puntuación 2 = 100 pts.' },
  { codigo: '2.11', tipo: 'MBA', tipoOpciones: '4N',    titulo: 'Relación humano-animal — precebo y ceba',            descripcion: 'Respuesta de pánico del grupo (huida, amontonamiento en rincón) en segunda vuelta perimetral. >60% en pánico = corral puntuación 2.' },

  // ── MBG — Medidas Basadas en la Gestión ────────────────────
  { codigo: '3.1',  tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Identificación de animales',                              descripcion: 'Métodos aceptados: chapetas auriculares, tatuajes, marcado en frío, radiofrecuencia. Prohibido: muescas en orejas, hierro en caliente.' },
  { codigo: '3.2',  tipo: 'MBG', tipoOpciones: '3N',         titulo: 'Dietas balanceadas con registro ICA',                     descripcion: 'Alimentos comerciales con registro ICA vigente. Dietas no comerciales requieren documento de nutricionista, zootecnista o MVZ.' },
  { codigo: '3.3',  tipo: 'MBG', tipoOpciones: 'ALIM',       titulo: 'Alimentación adaptada a necesidades fisiológicas',        descripcion: '5 aspectos: documentación por etapa, registros de suministro, procedimientos de manejo, bodegas adecuadas, localización correcta (estibas).' },
  { codigo: '3.4',  tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Ayuno antes del transporte',                              descripcion: 'Registro de horas de ayuno para animales a planta de beneficio. Mínimo 8 horas. No suspender agua en la granja.' },
  { codigo: '3.5',  tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Plan de contingencia — falta de agua y alimento',         descripcion: 'Protocolo documentado con acciones ante interrupción del abastecimiento de agua o alimento.' },
  { codigo: '3.6',  tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Plan para desastres naturales',                           descripcion: 'Conocimiento del plan oficial para desastres (evacuación, reservas, sacrificio humanitario si es necesario).' },
  { codigo: '3.7',  tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Plan sanitario documentado',                              descripcion: 'Elaborado por MV/MVZ con matrícula vigente. Incluye enfermedades de control oficial, vacunación, desparasitación y diagnóstico. Actualización anual.' },
  { codigo: '3.8',  tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Programas oficiales del ICA',                             descripcion: 'Registro Único de Vacunación (RUV) y chapeta vigente. En zonas libres de PPC: chapeta + RUV. Granjas de ceba: guía de ingreso de animales.' },
  { codigo: '3.9',  tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Enfermedades de declaración obligatoria',                 descripcion: 'Instructivo visible con sintomatología de enfermedades de control oficial, contactos del ICA y del personal de la granja.' },
  { codigo: '3.10', tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Tratamiento de animales enfermos',                        descripcion: 'Identificación, aislamiento y atención inmediata según MV/MVZ. Área de enfermería señalizada. Registro de medicamentos. Sacrificio humanitario si no hay recuperación posible.' },
  { codigo: '3.11', tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Buenas prácticas de uso de medicamentos (BPUMV)',         descripcion: 'Registro ICA de medicamentos, sin sustancias prohibidas (cloranfenicol, nitrofuranos), tiempos de retiro, registros de aplicación, prescripción MV/MVZ.' },
  { codigo: '3.12', tipo: 'MBG', tipoOpciones: 'MORT_L',     titulo: 'Registro de mortalidad — lechones lactantes',             descripcion: '(Muertos / Total) × 100. 0-10% = 100 pts; 10-11% = 80 pts; 11-12% = 55 pts; 12-13% = 20 pts; >13% = 0 pts.' },
  { codigo: '3.13', tipo: 'MBG', tipoOpciones: 'MORT_H',     titulo: 'Registro de mortalidad — hembras de cría',               descripcion: '0-5% = 100 pts; 5-6% = 80 pts; 6-10% = 55 pts; 10-12% = 20 pts; >12% = 0 pts.' },
  { codigo: '3.14', tipo: 'MBG', tipoOpciones: 'MORT_P',     titulo: 'Registro de mortalidad — precebo y ceba',                descripcion: 'Precebo ≤2% / Ceba ≤1% = 100 pts. Se toma el menor resultado entre las dos etapas como puntuación final.' },
  { codigo: '3.15', tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Procedimiento de manejo de animales',                     descripcion: 'Documento con métodos de movilización y arreo (sin movimientos bruscos), técnicas de sujeción por etapa. Prohíbe elementos contundentes o eléctricos.' },
  { codigo: '3.16', tipo: 'MBG', tipoOpciones: '3N',         titulo: 'Prácticas dolorosas — descolmille y/o limado de colmillos', descripcion: 'Solo si hay evidencia de lesiones. Por personal capacitado y avalado por MV/MVZ. Limado selectivo = 100; corte rutinario = 0.' },
  { codigo: '3.17', tipo: 'MBG', tipoOpciones: '3N',         titulo: 'Prácticas dolorosas — descole (caudectomía)',             descripcion: 'Con analgesia y anestesia + documento = 100 pts. Sin anestesia antes de 7 días = 55 pts. Después de 7 días sin anestesia = 0 pts.' },
  { codigo: '3.18', tipo: 'MBG', tipoOpciones: '3N',         titulo: 'Castración inmunológica y/o quirúrgica',                  descripcion: 'Inmunocastración siguiendo rotulado = 100. Quirúrgica con anestesia/analgesia = 100. Sin anestesia antes de 7 días = 55. >7 días sin anestesia = 0.' },
  { codigo: '3.19', tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Intervenciones quirúrgicas por personal adecuado',        descripcion: 'Procedimientos menores: personal entrenado con competencias demostrables. Procedimientos mayores: exclusivo MV/MVZ. Todos bajo protocolo de analgesia.' },
  { codigo: '3.20', tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Capacitación en sacrificio humanitario y eutanasia',      descripcion: 'Personal capacitado y autorizado por MV/MVZ con matrícula vigente. Se verifica con registro o certificado de capacitación.' },
  { codigo: '3.21', tipo: 'MBG', tipoOpciones: 'SACRIFICIO', titulo: 'Procedimiento para el sacrificio humanitario',            descripcion: '3 descriptores: (1) procedimiento con métodos OMSA, (2) elementos adecuados en buen estado, (3) registro con identificación, causa, método y responsable.' },
  { codigo: '3.22', tipo: 'MBG', tipoOpciones: 'BIN',        titulo: 'Capacitación del personal en manejo, salud y bienestar',  descripcion: 'Registro o certificado de formación. Personal demuestra conocimientos al ser entrevistado en uso de medicamentos, reproducción y bienestar.' },
];

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // 1. Usuario administrador por defecto
  const passHash = await bcrypt.hash('admin1234', 10);
  await prisma.usuario.upsert({
    where: { email: 'admin@ica.gov.co' },
    update: {},
    create: {
      nombre: 'Administrador ICA',
      email: 'admin@ica.gov.co',
      password: passHash,
      rol: 'ADMIN',
    },
  });
  console.log('✅ Usuario admin creado: admin@ica.gov.co / admin1234');

  // 2. Indicadores ICA
  for (const ind of indicadores) {
    await prisma.indicador.upsert({
      where: { codigo: ind.codigo },
      update: { titulo: ind.titulo, descripcion: ind.descripcion },
      create: ind,
    });
  }
  console.log(`✅ ${indicadores.length} indicadores ICA cargados`);

  // 3. Predio de ejemplo
  await prisma.predio.upsert({
    where: { nit: '900123456-1' },
    update: {},
    create: {
      nombre: 'Granja El Progreso',
      nit: '900123456-1',
      departamento: 'Cundinamarca',
      municipio: 'Zipaquirá',
      direccion: 'Vereda La Paz km 5',
      propietario: 'Juan Pérez',
      telefonoProp: '3001234567',
      tipoProduccion: 'CICLO_COMPLETO',
      estratoProductivo: 'COMERCIAL_INDUSTRIAL',
      numHembras: 45,
      numGordos: 250,
    },
  });
  console.log('✅ Predio de ejemplo creado');

  console.log('\n🎉 Seed completado exitosamente');
}

main()
  .catch((e) => { console.error('❌ Error en seed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
