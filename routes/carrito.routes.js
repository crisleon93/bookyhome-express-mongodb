const express = require('express');
const router = express.Router();
const Carrito = require('../models/Carrito');
const Libro = require('../models/Libro');
const { verificarToken } = require('../middleware/auth.middleware');

// ═══════════════════════════════════════════
// ENDPOINT 10: GET /api/carrito
// Obtener carrito del usuario
// ═══════════════════════════════════════════
router.get('/', verificarToken, async (req, res) => {
  try {
    const carrito = await Carrito.findOne({ id_usuario: req.usuario.sub })
      .populate('items.id_libro', 'titulo autor_libro precio_libro imagenes stock');

    if (!carrito) {
      return res.json({ items: [], total_carrito: 0, cantidad_items: 0 });
    }
    res.json(carrito);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ═══════════════════════════════════════════
// ENDPOINT 11: POST /api/carrito
// Agregar item al carrito
// ═══════════════════════════════════════════
router.post('/', verificarToken, async (req, res) => {
  try {
    const id_usuario = req.usuario.sub;
    const { id_libro, cantidad = 1, titulo, autor_libro, precio_libro, imagen } = req.body;

    // Validar stock
    const libro = await Libro.findById(id_libro);
    if (!libro) return res.status(404).json({ error: 'Libro no encontrado' });
    if (libro.stock < cantidad) return res.status(409).json({ error: 'Stock insuficiente' });

    let carrito = await Carrito.findOne({ id_usuario });

    if (!carrito) {
      carrito = new Carrito({ id_usuario, items: [] });
    }

    const itemExistente = carrito.items.find(item => item.id_libro.toString() === id_libro);
    if (itemExistente) {
      itemExistente.cantidad += cantidad;
    } else {
      carrito.items.push({ id_libro, titulo, autor_libro, precio_libro, cantidad, imagen });
    }

    // Recalcular totales
    carrito.cantidad_items = carrito.items.reduce((sum, item) => sum + item.cantidad, 0);
    carrito.total_carrito = carrito.items.reduce((sum, item) => sum + (item.precio_libro * item.cantidad), 0);
    carrito.fecha_actualizacion = new Date();

    await carrito.save();
    res.json(carrito);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/carrito/:id_libro
router.delete('/:id_libro', verificarToken, async (req, res) => {
  try {
    const carrito = await Carrito.findOne({ id_usuario: req.usuario.sub });
    if (!carrito) return res.status(404).json({ error: 'Carrito no encontrado' });

    carrito.items = carrito.items.filter(item => item.id_libro.toString() !== req.params.id_libro);
    carrito.cantidad_items = carrito.items.reduce((sum, item) => sum + item.cantidad, 0);
    carrito.total_carrito = carrito.items.reduce((sum, item) => sum + (item.precio_libro * item.cantidad), 0);

    await carrito.save();
    res.json(carrito);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/carrito/checkout
router.post('/checkout', verificarToken, async (req, res) => {
  try {
    const id_usuario = req.usuario.sub;
    const carrito = await Carrito.findOne({ id_usuario });

    if (!carrito || carrito.items.length === 0) {
      return res.status(400).json({ error: 'El carrito está vacío' });
    }

    // Crear orden
    const Orden = require('../models/Orden');
    const orden = new Orden({
      id_usuario,
      numero_orden: `ORD-${Date.now()}`,
      items: carrito.items.map(item => ({
        id_libro: item.id_libro,
        titulo_libro: item.titulo,
        cantidad: item.cantidad,
        precio_unitario: item.precio_libro,
        subtotal_linea: item.precio_libro * item.cantidad
      })),
      total_orden: carrito.total_carrito,
      estado_orden: 'pendiente'
    });

    await orden.save();

    // Vaciar carrito
    carrito.items = [];
    carrito.total_carrito = 0;
    carrito.cantidad_items = 0;
    await carrito.save();

    res.json({ ok: true, mensaje: 'Compra realizada', orden });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;