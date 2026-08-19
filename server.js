require('dotenv').config();
const express = require('express');
const cors = require('cors');
const conectarBD = require('./config/db');

const app = express();

// Conectar a MongoDB
conectarBD();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/usuarios', require('./routes/usuarios.routes'));
app.use('/api/libros', require('./routes/libros.routes'));
app.use('/api/tiendas', require('./routes/tiendas.routes'));
app.use('/api/carrito', require('./routes/carrito.routes'));
app.use('/api/catalogo', require('./routes/catalogo.routes'));

// Ruta raíz
app.get('/', (req, res) => {
  res.json({ mensaje: 'BookyHome API Express + MongoDB funcionando' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor BOOKYHOME corriendo en puerto ${PORT}`);
});