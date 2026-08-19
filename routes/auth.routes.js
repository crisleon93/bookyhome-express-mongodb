const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Usuario = require('../models/Usuario');
const Tienda = require('../models/Tienda');

// Helper para generar token
const generarToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'tu_clave_secreta', { expiresIn: '24h' });
};

// ═══════════════════════════════════════════
// ENDPOINT 1: POST /api/auth/register
// ═══════════════════════════════════════════
router.post('/register', [
  body('nombre').trim().isLength({ min: 3 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('telefono').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errores: errors.array() });
  }

  try {
    const { nombre, email, password, telefono, rol } = req.body;

    const existe = await Usuario.findOne({ correo_usuario: email });
    if (existe) {
      return res.status(400).json({ error: 'Ya existe una cuenta con ese email' });
    }

    const usuario = new Usuario({
      nombre_usuario: nombre,
      correo_usuario: email,
      contrasena_usuario: password,
      telefono,
      rol: rol || 'comprador'
    });
    await usuario.save();

    res.status(201).json({ mensaje: 'Cuenta creada exitosamente', id_usuario: usuario._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ═══════════════════════════════════════════
// ENDPOINT 2: POST /api/auth/login
// ═══════════════════════════════════════════
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const usuario = await Usuario.findOne({ correo_usuario: email });
    if (!usuario) {
      return res.status(401).json({ error: 'Email o contraseña incorrectos' });
    }

    const valido = await usuario.compararPassword(password);
    if (!valido) {
      return res.status(401).json({ error: 'Email o contraseña incorrectos' });
    }

    if (usuario.estado_usuario === 'Bloqueado') {
      return res.status(403).json({ error: 'Tu cuenta ha sido suspendida' });
    }

    // Si es vendedor, verificar que la tienda no esté suspendida
    if (usuario.rol === 'vendedor') {
      const tienda = await Tienda.findOne({ id_usuario: usuario._id });
      if (tienda && tienda.estado_tienda === 'suspendida') {
        return res.status(403).json({ error: 'Tu librería ha sido suspendida' });
      }
    }

    const token = generarToken({
      sub: usuario._id.toString(),
      nombre: usuario.nombre_usuario,
      rol: usuario.rol
    });

    res.json({ access_token: token, token_type: 'bearer' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;