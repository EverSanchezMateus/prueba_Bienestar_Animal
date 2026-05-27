// src/routes/predio.routes.js
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { verificarToken } = require('../middleware/auth.middleware');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/predios
router.get('/', verificarToken, async (_req, res) => {
  try {
    const predios = await prisma.predio.findMany({
      where: { activo: true },
      orderBy: { nombre: 'asc' },
    });
    res.json(predios);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/predios/:id
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const predio = await prisma.predio.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        evaluaciones: {
          orderBy: { fechaEvaluacion: 'desc' },
          take: 5,
          select: { id: true, fechaEvaluacion: true, calificacionGlobal: true, nivelBienestar: true, estado: true }
        }
      }
    });
    if (!predio) return res.status(404).json({ error: 'Predio no encontrado' });
    res.json(predio);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/predios
router.post('/', verificarToken, async (req, res) => {
  try {
    const predio = await prisma.predio.create({ data: req.body });
    res.status(201).json(predio);
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'NIT ya registrado' });
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/predios/:id
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const predio = await prisma.predio.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    res.json(predio);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/predios/:id  (soft delete)
router.delete('/:id', verificarToken, async (req, res) => {
  try {
    await prisma.predio.update({
      where: { id: Number(req.params.id) },
      data: { activo: false },
    });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
