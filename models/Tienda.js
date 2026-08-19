const mongoose = require('mongoose');

const TiendaSchema = new mongoose.Schema({
  id_usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  nombre_tienda: { type: String, required: true, trim: true },
  direccion: { type: String, required: true },
  telefono: { type: String, required: true },
  estado_tienda: { type: String, enum: ['activa', 'suspendida'], default: 'activa' },
  fecha_creacion: { type: Date, default: Date.now },
  configuracion: {
    logo_url: String,
    banner_url: String,
    politica_envio: String,
    email_pedidos: String
  },
  metricas: {
    total_ventas: { type: Number, default: 0 },
    calificacion_promedio: { type: Number, default: 0 },
    total_reseñas: { type: Number, default: 0 }
  }
});

module.exports = mongoose.model('Tienda', TiendaSchema);