const express = require('express');
const router = express.Router();
const Libro = require('../models/Libro');
const Tienda = require('../models/Tienda');
const { verificarToken, verificarRol } = require('../middleware/auth.middleware');

// Helper para obtener tienda del usuario autenticado
const obtenerTiendaUsuario = async (id_usuario) => {
  return await Tienda.findOne({ id_usuario });
};

// ═══════════════════════════════════════════
// ENDPOINT 4: GET /api/libros
// Catálogo público de libros (con paginación)
// ═══════════════════════════════════════════
router.get('/', async (req, res) => {
  try {
    const { pagina = 1, limite = 20, q, categoria } = req.query;
    const filtro = { oculto: false, stock: { $gt: 0 } };

    if (q) {
      filtro.$text = { $search: q };
    }
    if (categoria) {
      const cat = await require('../models/Categoria').findOne({ nombre_categoria: categoria });
      if (cat) filtro.id_categoria = cat._id;
    }

    const libros = await Libro.find(filtro)
      .populate('id_tienda', 'nombre_tienda')
      .populate('id_categoria', 'nombre_categoria')
      .limit(limite * 1)
      .skip((pagina - 1) * limite)
      .sort({ fecha_listado: -1 });

    const total = await Libro.countDocuments(filtro);

    res.json({
      total,
      pagina: parseInt(pagina),
      limite: parseInt(limite),
      total_paginas: Math.ceil(total / limite),
      libros
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ═══════════════════════════════════════════
// ENDPOINT 5: GET /api/libros/:id
// Detalle de un libro específico
// ═══════════════════════════════════════════
router.get('/:id', async (req, res) => {
  try {
    const libro = await Libro.findById(req.params.id)
      .populate('id_tienda', 'nombre_tienda direccion telefono')
      .populate('id_categoria', 'nombre_categoria');

    if (!libro) {
      return res.status(404).json({ error: 'Libro no encontrado' });
    }
    res.json(libro);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ═══════════════════════════════════════════
// ENDPOINT 6: POST /api/libros
// Crear un nuevo libro (vendedor)
// ═══════════════════════════════════════════
router.post('/', verificarToken, verificarRol(['vendedor', 'admin']), async (req, res) => {
  try {
    const id_usuario = req.usuario.sub;
    const tienda = await obtenerTiendaUsuario(id_usuario);

    if (!tienda) {
      return res.status(404).json({ error: 'No tienes una tienda registrada' });
    }
    if (tienda.estado_tienda === 'suspendida') {
      return res.status(403).json({ error: 'Tu tienda ha sido suspendida' });
    }

    const { id_categoria, titulo, autor_libro, descripcion_libro, precio_libro, stock, estado_libro, imagenes } = req.body;

    const libro = new Libro({
      id_tienda: tienda._id,
      id_categoria,
      titulo,
      autor_libro,
      descripcion_libro,
      precio_libro,
      stock,
      estado_libro,
      imagenes: imagenes || []
    });

    await libro.save();
    res.status(201).json({ mensaje: 'Libro publicado exitosamente', id_libro: libro._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ═══════════════════════════════════════════
// ENDPOINT 7: PUT /api/libros/:id
// Actualizar libro completo
// ═══════════════════════════════════════════
router.put('/:id', verificarToken, verificarRol(['vendedor', 'admin']), async (req, res) => {
  try {
    const id_usuario = req.usuario.sub;
    const tienda = await obtenerTiendaUsuario(id_usuario);
    const libro = await Libro.findById(req.params.id);

    if (!libro) return res.status(404).json({ error: 'Libro no encontrado' });
    if (libro.id_tienda.toString() !== tienda._id.toString() && req.usuario.rol !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }

    const campos = ['titulo', 'autor_libro', 'descripcion_libro', 'precio_libro', 'stock', 'estado_libro', 'id_categoria'];
    campos.forEach(campo => {
      if (req.body[campo] !== undefined) libro[campo] = req.body[campo];
    });

    await libro.save();
    res.json({ mensaje: 'Libro actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ═══════════════════════════════════════════
// ENDPOINT 8: DELETE /api/libros/:id
// Eliminar libro
// ═══════════════════════════════════════════
router.delete('/:id', verificarToken, async (req, res) => {
  try {
    const libro = await Libro.findById(req.params.id);
    if (!libro) return res.status(404).json({ error: 'Libro no encontrado' });

    // Admin puede eliminar cualquiera
    if (req.usuario.rol === 'admin') {
      await Libro.findByIdAndDelete(req.params.id);
      return res.json({ mensaje: 'Libro eliminado por el Administrador' });
    }

    // Vendedor solo los suyos
    const tienda = await obtenerTiendaUsuario(req.usuario.sub);
    if (!tienda || libro.id_tienda.toString() !== tienda._id.toString()) {
      return res.status(403).json({ error: 'No autorizado' });
    }

    await Libro.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Libro eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/libros/:id/stock
router.patch('/:id/stock', verificarToken, verificarRol(['vendedor']), async (req, res) => {
  try {
    const { stock } = req.body;
    if (stock < 0) return res.status(400).json({ error: 'El stock no puede ser negativo' });

    const tienda = await obtenerTiendaUsuario(req.usuario.sub);
    const libro = await Libro.findOne({ _id: req.params.id, id_tienda: tienda._id });
    if (!libro) return res.status(403).json({ error: 'No autorizado o libro no encontrado' });

    libro.stock = stock;
    await libro.save();
    res.json({ mensaje: 'Stock actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;