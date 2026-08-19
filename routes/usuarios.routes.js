const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const { verificarToken, verificarRol } = require('../middleware/auth.middleware');

// ═══════════════════════════════════════════
// ENDPOINT 3: GET /api/usuarios
// ═══════════════════════════════════════════
router.get('/', verificarToken, verificarRol(['admin']), async (req, res) => {
  try {
    const usuarios = await Usuario.find()
      .select('-contrasena_usuario')
      .sort({ fecha_registro: -1 });
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/usuarios/:id/bloquear
router.patch('/:id/bloquear', verificarToken, verificarRol(['admin']), async (req, res) => {
  try {
    const { bloqueado } = req.body;
    const estado = bloqueado ? 'Bloqueado' : 'Activo';
    await Usuario.findByIdAndUpdate(req.params.id, { estado_usuario: estado });
    res.json({ mensaje: 'Estado del usuario actualizado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;