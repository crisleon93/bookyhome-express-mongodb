const mongoose = require('mongoose');

const ItemCarritoSchema = new mongoose.Schema({
  id_libro: { type: mongoose.Schema.Types.ObjectId, ref: 'Libro', required: true },
  titulo: String,
  autor_libro: String,
  precio_libro: Number,
  cantidad: { type: Number, min: 1, default: 1 },
  imagen: String,
  fecha_agregado: { type: Date, default: Date.now }
});

const CarritoSchema = new mongoose.Schema({
  id_usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true, unique: true },
  items: [ItemCarritoSchema],
  total_carrito: { type: Number, default: 0 },
  cantidad_items: { type: Number, default: 0 },
  fecha_actualizacion: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Carrito', CarritoSchema);