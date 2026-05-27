// src/routes/indicador.routes.js
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { verificarToken } = require('../middleware/auth.middleware');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/indicadores  — todos agrupados por tipo
router.get('/', verificarToken, async (_req, res) => {
  try {
    const indicadores = await prisma.indicador.findMany({
      where: { activo: true },
      orderBy: { codigo: 'asc' },
    });

    const agrupados = {
      MBR: indicadores.filter((i) => i.tipo === 'MBR'),
      MBA: indicadores.filter((i) => i.tipo === 'MBA'),
      MBG: indicadores.filter((i) => i.tipo === 'MBG'),
    };
    res.json(agrupados);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/indicadores/:codigo
router.get('/:codigo', verificarToken, async (req, res) => {
  try {
    const ind = await prisma.indicador.findUnique({ where: { codigo: req.params.codigo } });
    if (!ind) return res.status(404).json({ error: 'Indicador no encontrado' });
    res.json(ind);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
