const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UsuarioSchema = new mongoose.Schema({
  nombre_usuario: { type: String, required: true, trim: true, minlength: 3 },
  correo_usuario: { type: String, required: true, unique: true, lowercase: true },
  contrasena_usuario: { type: String, required: true, minlength: 6 },
  telefono: { type: String, default: '' },
  rol: { type: String, enum: ['comprador', 'vendedor', 'admin'], default: 'comprador' },
  estado_usuario: { type: String, enum: ['Activo', 'Bloqueado'], default: 'Activo' },
  fecha_registro: { type: Date, default: Date.now },
  direcciones: [{
    alias: String,
    direccion_completa: String,
    ciudad: String,
    codigo_postal: String,
    es_principal: Boolean
  }],
  metodos_cobro: [{
    metodo: String,
    numero_cuenta: String,
    banco: String,
    titular: String
  }]
});

// Hash antes de guardar
UsuarioSchema.pre('save', async function() {
  if (!this.isModified('contrasena_usuario')) return;
  this.contrasena_usuario = await bcrypt.hash(this.contrasena_usuario, 10);
});

UsuarioSchema.methods.compararPassword = async function(password) {
  return await bcrypt.compare(password, this.contrasena_usuario);
};

module.exports = mongoose.model('Usuario', UsuarioSchema);