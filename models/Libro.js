const mongoose = require('mongoose');

const ReseñaSchema = new mongoose.Schema({
  id_usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  nombre_usuario: String,
  calificacion: { type: Number, min: 1, max: 5 },
  comentario: String,
  fecha_reseña: { type: Date, default: Date.now }
});

const LibroSchema = new mongoose.Schema({
  id_tienda: { type: mongoose.Schema.Types.ObjectId, ref: 'Tienda', required: true },
  id_categoria: { type: mongoose.Schema.Types.ObjectId, ref: 'Categoria', required: true },
  titulo: { type: String, required: true, trim: true },
  autor_libro: { type: String, required: true },
  descripcion_libro: { type: String, required: true },
  precio_libro: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  estado_libro: { type: String, enum: ['disponible', 'agotado', 'nuevo', 'usado_buen_estado', 'usado_regular'], required: true },
  oculto: { type: Boolean, default: false },
  fecha_publicacion: { type: Date, default: Date.now },
  fecha_listado: { type: Date, default: Date.now },
  imagenes: [{ url_imagen: String, orden: Number }],
  reseñas: [ReseñaSchema],
  ofertas: [{
    porcentaje_descuento: Number,
    precio_oferta: Number,
    fecha_inicio: Date,
    fecha_fin: Date,
    activa: Boolean
  }]
});

// Índice de texto para búsqueda avanzada
LibroSchema.index({ titulo: 'text', autor_libro: 'text', descripcion_libro: 'text' });

module.exports = mongoose.model('Libro', LibroSchema);