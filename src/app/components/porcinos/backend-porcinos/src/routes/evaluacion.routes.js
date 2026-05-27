// src/routes/evaluacion.routes.js
const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const { PrismaClient } = require('@prisma/client');
const { verificarToken } = require('../middleware/auth.middleware');

const router = express.Router();
const prisma = new PrismaClient();

// ── Configuración Multer (subida de imágenes) ─────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads', `evaluacion_${req.params.id}`, req.params.indicadorCodigo);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB máx
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Solo se permiten imágenes'));
  },
});

// ── Helper: calcular puntajes y nivel ────────────────────────
function calcularNivel(global) {
  if (global >= 90) return 'EXCELENTE';
  if (global >= 75) return 'ALTO';
  if (global >= 50) return 'MEDIO';
  return 'BAJO';
}

function calcularPromedios(resultados) {
  const grupos = { MBR: [], MBA: [], MBG: [] };
  for (const r of resultados) {
    grupos[r.indicador.tipo].push(r.puntos);
  }
  const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const promedioMBR = avg(grupos.MBR);
  const promedioMBA = avg(grupos.MBA);
  const promedioMBG = avg(grupos.MBG);
  const calificacionGlobal = Math.round(
    (promedioMBA * 0.60) + (promedioMBR * 0.25) + (promedioMBG * 0.15)
  );
  return { promedioMBR, promedioMBA, promedioMBG, calificacionGlobal, nivelBienestar: calcularNivel(calificacionGlobal) };
}

// ── GET /api/evaluaciones ─────────────────────────────────────
router.get('/', verificarToken, async (req, res) => {
  try {
    const { predioId, estado } = req.query;
    const where = {};
    if (predioId) where.predioId = Number(predioId);
    if (estado)   where.estado   = estado;

    const evaluaciones = await prisma.evaluacion.findMany({
      where,
      orderBy: { fechaEvaluacion: 'desc' },
      include: {
        predio:    { select: { nombre: true, municipio: true, departamento: true } },
        evaluador: { select: { nombre: true, email: true } },
      },
    });
    res.json(evaluaciones);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GET /api/evaluaciones/:id ─────────────────────────────────
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const evaluacion = await prisma.evaluacion.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        predio:    true,
        evaluador: { select: { id: true, nombre: true, email: true } },
        resultados: {
          include: {
            indicador: true,
            imagenes:  true,
          },
          orderBy: { indicador: { codigo: 'asc' } },
        },
      },
    });
    if (!evaluacion) return res.status(404).json({ error: 'Evaluación no encontrada' });
    res.json(evaluacion);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── POST /api/evaluaciones ────────────────────────────────────
// Crea la evaluación y pre-carga todos los indicadores en 0
router.post('/', verificarToken, async (req, res) => {
  try {
    const { predioId, observacionGeneral } = req.body;

    // Traer todos los indicadores activos
    const indicadores = await prisma.indicador.findMany({ where: { activo: true } });

    const evaluacion = await prisma.evaluacion.create({
      data: {
        predioId,
        evaluadorId: req.usuario.id,
        observacionGeneral,
        resultados: {
          create: indicadores.map((ind) => ({
            indicadorId: ind.id,
            puntos: 0,
          })),
        },
      },
      include: {
        resultados: { include: { indicador: true } },
        predio:     true,
      },
    });
    res.status(201).json(evaluacion);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── PUT /api/evaluaciones/:id/resultados ──────────────────────
// Guarda todos los puntajes y recalcula promedios
router.put('/:id/resultados', verificarToken, async (req, res) => {
  try {
    const evalId = Number(req.params.id);
    const { resultados, observacionGeneral } = req.body;
    // resultados = [{ indicadorId, puntos, comentario }, ...]

    // Actualizar cada resultado en paralelo
    await Promise.all(
      resultados.map((r) =>
        prisma.resultadoIndicador.updateMany({
          where: { evaluacionId: evalId, indicadorId: r.indicadorId },
          data:  { puntos: r.puntos, comentario: r.comentario || null },
        })
      )
    );

    // Recalcular promedios
    const todosResultados = await prisma.resultadoIndicador.findMany({
      where: { evaluacionId: evalId },
      include: { indicador: { select: { tipo: true } } },
    });
    const { promedioMBR, promedioMBA, promedioMBG, calificacionGlobal, nivelBienestar } =
      calcularPromedios(todosResultados);

    const evaluacion = await prisma.evaluacion.update({
      where: { id: evalId },
      data:  { promedioMBR, promedioMBA, promedioMBG, calificacionGlobal, nivelBienestar, observacionGeneral },
    });
    res.json(evaluacion);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── PATCH /api/evaluaciones/:id/estado ───────────────────────
router.patch('/:id/estado', verificarToken, async (req, res) => {
  try {
    const evaluacion = await prisma.evaluacion.update({
      where: { id: Number(req.params.id) },
      data:  { estado: req.body.estado },
    });
    res.json(evaluacion);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── POST /api/evaluaciones/:id/imagenes/:indicadorCodigo ──────
router.post(
  '/:id/imagenes/:indicadorCodigo',
  verificarToken,
  upload.array('imagenes', 10),
  async (req, res) => {
    try {
      const evalId = Number(req.params.id);
      const { indicadorCodigo } = req.params;

      // Buscar el resultado correspondiente
      const indicador = await prisma.indicador.findUnique({ where: { codigo: indicadorCodigo } });
      if (!indicador) return res.status(404).json({ error: 'Indicador no encontrado' });

      const resultado = await prisma.resultadoIndicador.findFirst({
        where: { evaluacionId: evalId, indicadorId: indicador.id },
      });
      if (!resultado) return res.status(404).json({ error: 'Resultado no encontrado' });

      // Guardar registros en BD
      const imagenes = await Promise.all(
        req.files.map((file) =>
          prisma.imagen.create({
            data: {
              resultadoId:   resultado.id,
              nombreArchivo: file.originalname,
              rutaArchivo:   file.path.replace(/\\/g, '/'),
              mimeType:      file.mimetype,
              tamanoBytes:   file.size,
            },
          })
        )
      );
      res.status(201).json(imagenes);
    } catch (e) { res.status(500).json({ error: e.message }); }
  }
);

// ── DELETE /api/evaluaciones/imagenes/:imagenId ───────────────
router.delete('/imagenes/:imagenId', verificarToken, async (req, res) => {
  try {
    const imagen = await prisma.imagen.findUnique({ where: { id: Number(req.params.imagenId) } });
    if (!imagen) return res.status(404).json({ error: 'Imagen no encontrada' });

    // Eliminar archivo físico
    if (fs.existsSync(imagen.rutaArchivo)) fs.unlinkSync(imagen.rutaArchivo);

    await prisma.imagen.delete({ where: { id: imagen.id } });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
