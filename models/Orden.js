const mongoose = require('mongoose');

const ItemOrdenSchema = new mongoose.Schema({
  id_libro: { type: mongoose.Schema.Types.ObjectId, ref: 'Libro' },
  titulo_libro: String,
  cantidad: Number,
  precio_unitario: Number,
  subtotal_linea: Number
});

const OrdenSchema = new mongoose.Schema({
  id_usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  numero_orden: { type: String, unique: true },
  fecha_orden: { type: Date, default: Date.now },
  estado_orden: { type: String, enum: ['pendiente', 'pagada', 'enviada', 'entregada', 'cancelada'], default: 'pendiente' },
  items: [ItemOrdenSchema],
  subtotal: Number,
  descuento_total: { type: Number, default: 0 },
  costo_envio: { type: Number, default: 0 },
  total_orden: Number,
  direccion_envio: {
    alias: String,
    direccion_completa: String,
    ciudad: String,
    codigo_postal: String
  },
  pago: {
    metodo_pago: String,
    monto: Number,
    referencia: String,
    estado_pago: String,
    fecha_pago: Date
  }
});

module.exports = mongoose.model('Orden', OrdenSchema);