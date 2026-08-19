const express = require('express');
const router = express.Router();
const Libro = require('../models/Libro');
const Categoria = require('../models/Categoria');

// ═══════════════════════════════════════════
// ENDPOINT 12: GET /api/catalogo/busqueda-avanzada
// Búsqueda con filtros (reemplaza el catálogo complejo de MySQL)
// ═══════════════════════════════════════════
router.get('/busqueda-avanzada', async (req, res) => {
  try {
    const { q, categoria_id, precio_min, precio_max, disponible, ordenar_por = 'recientes', pagina = 1, limite = 20 } = req.query;

    const filtro = { oculto: false };
    if (disponible === 'true') filtro.stock = { $gt: 0 };

    if (precio_min !== undefined || precio_max !== undefined) {
      filtro.precio_libro = {};
      if (precio_min !== undefined) filtro.precio_libro.$gte = parseFloat(precio_min);
      if (precio_max !== undefined) filtro.precio_libro.$lte = parseFloat(precio_max);
    }

    if (categoria_id) {
      filtro.id_categoria = categoria_id;
    }

    let sort = {};
    switch (ordenar_por) {
      case 'precio_asc': sort = { precio_libro: 1 }; break;
      case 'precio_desc': sort = { precio_libro: -1 }; break;
      case 'recientes': sort = { fecha_listado: -1 }; break;
      default: sort = { fecha_listado: -1 };
    }

    // Búsqueda por texto
    let query = Libro.find(filtro);
    if (q) {
      query = Libro.find({ ...filtro, $text: { $search: q } }, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } });
    } else {
      query = query.sort(sort);
    }

    const total = await Libro.countDocuments(filtro);
    const libros = await query
      .populate('id_tienda', 'nombre_tienda')
      .populate('id_categoria', 'nombre_categoria')
      .limit(parseInt(limite))
      .skip((parseInt(pagina) - 1) * parseInt(limite));

    res.json({
      total,
      pagina: parseInt(pagina),
      limite: parseInt(limite),
      total_paginas: Math.ceil(total / parseInt(limite)),
      libros
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/catalogo/categorias
router.get('/categorias', async (req, res) => {
  try {
    const categorias = await Categoria.find().sort({ nombre_categoria: 1 });
    res.json(categorias);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;