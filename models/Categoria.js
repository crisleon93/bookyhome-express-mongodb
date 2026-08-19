const mongoose = require('mongoose');

const CategoriaSchema = new mongoose.Schema({
  nombre_categoria: { type: String, required: true, unique: true, trim: true }
});

module.exports = mongoose.model('Categoria', CategoriaSchema);