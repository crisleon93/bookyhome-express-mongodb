const express = require('express');
const router = express.Router();
const Tienda = require('../models/Tienda');
const Usuario = require('../models/Usuario');
const { verificarToken, verificarRol } = require('../middleware/auth.middleware');

// ═══════════════════════════════════════════
// ENDPOINT 9: GET /api/tiendas
// Listar todas las tiendas
// ═══════════════════════════════════════════
router.get('/', async (req, res) => {
  try {
    const tiendas = await Tienda.find()
      .populate('id_usuario', 'nombre_usuario correo_usuario')
      .sort({ fecha_creacion: -1 });
    res.json(tiendas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/tiendas — Registrar librería (crea usuario vendedor + tienda)
router.post('/', async (req, res) => {
  try {
    const { nombre, libreria, direccion, telefono, email, password } = req.body;

    // Crear usuario vendedor
    const usuario = new Usuario({
      nombre_usuario: nombre,
      correo_usuario: email,
      contrasena_usuario: password,
      rol: 'vendedor'
    });
    await usuario.save();

    // Crear tienda
    const tienda = new Tienda({
      id_usuario: usuario._id,
      nombre_tienda: libreria,
      direccion,
      telefono
    });
    await tienda.save();

    res.status(201).json({ mensaje: 'Librería registrada exitosamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tiendas/mi-tienda
router.get('/mi-tienda', verificarToken, verificarRol(['vendedor']), async (req, res) => {
  try {
    const tienda = await Tienda.findOne({ id_usuario: req.usuario.sub });
    if (!tienda) return res.status(404).json({ error: 'No tienes una tienda registrada' });
    res.json(tienda);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;