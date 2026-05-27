// src/index.js
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const authRoutes       = require('./routes/auth.routes');
const predioRoutes     = require('./routes/predio.routes');
const evaluacionRoutes = require('./routes/evaluacion.routes');
const indicadorRoutes  = require('./routes/indicador.routes');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:4200' }));   // Angular dev server
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true }));

// Servir imágenes subidas de forma estática
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ── Rutas ─────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/predios',     predioRoutes);
app.use('/api/evaluaciones', evaluacionRoutes);
app.use('/api/indicadores', indicadorRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ ok: true, msg: 'API Porcinos ICA activa' }));

// ── Error handler global ──────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor' });
});

app.listen(PORT, () => console.log(`🚀 Backend corriendo en http://localhost:${PORT}`));
