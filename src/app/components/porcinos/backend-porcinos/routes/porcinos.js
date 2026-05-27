const pool = require('../config/db');
const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM porcinos');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los porcinos' });
    }
});

module.exports = router;

exports.regisrareva = async (req, res) => {
    try {
        const [rows] = await pool.query('INSERT INTO porcinos SET ?', req.body);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al registrar el porcino' });
    }
};

exports.obtenerporcino = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM porcinos WHERE id = ?', req.params.id);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener el porcino' });
    }
};
