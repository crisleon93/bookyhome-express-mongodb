const mongoose = require('mongoose');

const conectarBD = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/bookyhome_db';
    await mongoose.connect(mongoURI);
    console.log('✅ Conexión exitosa a MongoDB — BOOKYHOME');
  } catch (error) {
    console.error('❌ Error al conectar a MongoDB:', error.message);
    process.exit(1);
  }
};

module.exports = conectarBD;