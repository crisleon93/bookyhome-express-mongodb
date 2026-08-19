require('dotenv').config();
const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;

// Modelos
const Usuario = require('./models/Usuario');
const Tienda = require('./models/Tienda');
const Categoria = require('./models/Categoria');
const Libro = require('./models/Libro');
const Orden = require('./models/Orden');
const Carrito = require('./models/Carrito');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ MongoDB conectado para seed');

  // Limpiar todo
  await Usuario.deleteMany({});
  await Tienda.deleteMany({});
  await Categoria.deleteMany({});
  await Libro.deleteMany({});
  await Orden.deleteMany({});
  await Carrito.deleteMany({});
  console.log('🧹 Colecciones limpiadas');

  // Mapas ID
  const userMap = {};
  const tiendaMap = {};
  const catMap = {};
  const libroMap = {};

  // ═══════════════════════════════════════
  // 1. USUARIOS
  // ═══════════════════════════════════════
  const usuariosData = [
    { id: 1, nombre: 'Carlos Gomez', email: 'carlos@gmail.com', pass: 'hash_pass_01', rol: 'comprador', fecha: '2024-01-10', tel: '3011111111' },
    { id: 2, nombre: 'Ana Martinez', email: 'ana@gmail.com', pass: 'hash_pass_02', rol: 'vendedor', fecha: '2024-02-14', tel: '3022222222' },
    { id: 3, nombre: 'Luis Perez', email: 'luis@gmail.com', pass: 'hash_pass_03', rol: 'comprador', fecha: '2024-03-02', tel: '3033333333' },
    { id: 4, nombre: 'Maria Lopez', email: 'maria@gmail.com', pass: 'hash_pass_04', rol: 'vendedor', fecha: '2024-04-20', tel: '3044444444' },
    { id: 5, nombre: 'Juan Torres', email: 'juan@gmail.com', pass: 'hash_pass_05', rol: 'comprador', fecha: '2024-05-11', tel: '3055555555' },
    { id: 6, nombre: 'Paula Castro', email: 'paula@gmail.com', pass: 'hash_pass_06', rol: 'vendedor', fecha: '2024-06-04', tel: '3066666666' },
    { id: 7, nombre: 'Pedro Diaz', email: 'pedro@gmail.com', pass: 'hash_pass_07', rol: 'comprador', fecha: '2024-07-18', tel: '3077777777' },
    { id: 8, nombre: 'Laura Rios', email: 'laura@gmail.com', pass: 'hash_pass_08', rol: 'vendedor', fecha: '2024-08-09', tel: '3088888888' },
    { id: 9, nombre: 'Daniel Mora', email: 'daniel@gmail.com', pass: 'hash_pass_09', rol: 'comprador', fecha: '2024-09-12', tel: '3099999999' },
    { id: 10, nombre: 'Sara Pena', email: 'sara@gmail.com', pass: 'hash_pass_10', rol: 'vendedor', fecha: '2024-10-07', tel: '3101010101' },
    { id: 11, nombre: 'Julian Ortiz', email: 'julian@gmail.com', pass: 'hash_pass_11', rol: 'comprador', fecha: '2024-11-28', tel: '3111111111' },
    { id: 12, nombre: 'Sofia Ramirez', email: 'sofia@gmail.com', pass: 'hash_pass_12', rol: 'vendedor', fecha: '2024-12-03', tel: '3121212121' },
    { id: 13, nombre: 'Camilo Vega', email: 'camilo@gmail.com', pass: 'hash_pass_13', rol: 'comprador', fecha: '2025-01-15', tel: '3131313131' },
    { id: 14, nombre: 'Valentina Cruz', email: 'valentina@gmail.com', pass: 'hash_pass_14', rol: 'vendedor', fecha: '2025-02-08', tel: '3141414141' },
    { id: 15, nombre: 'Miguel Hernandez', email: 'miguel@gmail.com', pass: 'hash_pass_15', rol: 'comprador', fecha: '2025-03-01', tel: '3151515151' },
  ];

  for (const u of usuariosData) {
    const doc = await Usuario.create({
      nombre_usuario: u.nombre,
      correo_usuario: u.email,
      contrasena_usuario: '123456',
      telefono: u.tel,
      rol: u.rol,
      estado_usuario: 'Activo',
      fecha_registro: new Date(u.fecha),
      direcciones: [],
      metodos_cobro: []
    });
    userMap[u.id] = doc._id;
  }
  console.log(`👤 ${usuariosData.length} usuarios creados`);

  // ═══════════════════════════════════════
  // 2. CATEGORÍAS
  // ═══════════════════════════════════════
  const cats = ['Fantasia','Romance','Terror','Ficcion','Ciencia','Tecnologia','Ingenieria','Infantil','Juvenil','Aventura','Historia','Educacion','Arte','Comedia','Biografia'];
  for (let i = 0; i < cats.length; i++) {
    const doc = await Categoria.create({ nombre_categoria: cats[i] });
    catMap[i + 1] = doc._id;
  }
  console.log(`🏷️ ${cats.length} categorías creadas`);

  // ═══════════════════════════════════════
  // 3. TIENDAS
  // ═══════════════════════════════════════
  const tiendasData = [
    { id: 1, userId: 2, nombre: 'Libros Ana', dir: 'Carrera 5 #20-14', tel: '3022222222', fecha: '2024-02-20' },
    { id: 2, userId: 4, nombre: 'Lectura Viva', dir: 'Calle 8 #45-21', tel: '3044444444', fecha: '2024-04-22' },
    { id: 3, userId: 6, nombre: 'Tienda Paula Books', dir: 'Calle 3 #11-9', tel: '3066666666', fecha: '2024-06-10' },
    { id: 4, userId: 8, nombre: 'Historias Bellas', dir: 'Cra 40 #9-6', tel: '3088888888', fecha: '2024-08-14' },
    { id: 5, userId: 10, nombre: 'Sara Books', dir: 'Calle 7 #15-3', tel: '3101010101', fecha: '2024-10-09' },
    { id: 6, userId: 12, nombre: 'Sofia Reads', dir: 'Calle 18 #21-2', tel: '3121212121', fecha: '2024-12-10' },
    { id: 7, userId: 14, nombre: 'Tienda Valentina', dir: 'Cra 11 #22-5', tel: '3141414141', fecha: '2025-02-12' },
  ];

  for (const t of tiendasData) {
    const doc = await Tienda.create({
      id_usuario: userMap[t.userId],
      nombre_tienda: t.nombre,
      direccion: t.dir,
      telefono: t.tel,
      estado_tienda: 'activa',
      fecha_creacion: new Date(t.fecha),
      configuracion: {},
      metricas: { total_ventas: 0, calificacion_promedio: 0, total_reseñas: 0 }
    });
    tiendaMap[t.id] = doc._id;
  }
  console.log(`🏪 ${tiendasData.length} tiendas creadas`);

  // ═══════════════════════════════════════
  // 4. LIBROS
  // ═══════════════════════════════════════
  const librosData = [
    { id: 1, tienda: 1, cat: 1, titulo: 'El Castillo Magico', autor: 'A. Torres', desc: 'Libro de fantasia epica', precio: 35000, stock: 10, estado: 'Disponible', fecha: '2023-01-01', listado: '2024-02-01' },
    { id: 2, tienda: 1, cat: 2, titulo: 'Amor en Invierno', autor: 'L. Moreno', desc: 'Novela romantica juvenil', precio: 28000, stock: 5, estado: 'Disponible', fecha: '2023-03-01', listado: '2024-03-10' },
    { id: 3, tienda: 2, cat: 3, titulo: 'La Sombra Oscura', autor: 'D. Salazar', desc: 'Historia de terror psicologico', precio: 40000, stock: 7, estado: 'Disponible', fecha: '2023-04-01', listado: '2024-04-12' },
    { id: 4, tienda: 2, cat: 4, titulo: 'Viaje a Orion', autor: 'M. Rojas', desc: 'Ficcion espacial futurista', precio: 45000, stock: 12, estado: 'Disponible', fecha: '2023-05-01', listado: '2024-05-05' },
    { id: 5, tienda: 3, cat: 5, titulo: 'El Universo y Tu', autor: 'J. Diaz', desc: 'Divulgacion cientifica', precio: 50000, stock: 8, estado: 'Disponible', fecha: '2023-06-01', listado: '2024-06-01' },
    { id: 6, tienda: 3, cat: 6, titulo: 'Codigo Maquinado', autor: 'P. Castro', desc: 'Libro sobre IA y desarrollo', precio: 60000, stock: 6, estado: 'Disponible', fecha: '2023-07-01', listado: '2024-06-20' },
    { id: 7, tienda: 4, cat: 7, titulo: 'Principios de Ingenieria', autor: 'C. Lopez', desc: 'Conceptos avanzados', precio: 70000, stock: 9, estado: 'Disponible', fecha: '2023-08-01', listado: '2024-07-10' },
    { id: 8, tienda: 4, cat: 8, titulo: 'Cuentos para Dormir', autor: 'S. Nino', desc: 'Relatos infantiles', precio: 25000, stock: 20, estado: 'Disponible', fecha: '2023-09-01', listado: '2024-08-02' },
    { id: 9, tienda: 5, cat: 9, titulo: 'Juventud en Fuga', autor: 'R. Perez', desc: 'Libro juvenil contemporaneo', precio: 30000, stock: 11, estado: 'Disponible', fecha: '2023-10-01', listado: '2024-09-09' },
    { id: 10, tienda: 5, cat: 10, titulo: 'Aventura en la Selva', autor: 'M. Castro', desc: 'Historia llena de aventuras', precio: 27000, stock: 13, estado: 'Disponible', fecha: '2023-11-01', listado: '2024-10-01' },
    { id: 11, tienda: 6, cat: 11, titulo: 'Civilizaciones Antiguas', autor: 'L. Rios', desc: 'Libro historico educativo', precio: 65000, stock: 4, estado: 'Disponible', fecha: '2023-12-01', listado: '2024-11-04' },
    { id: 12, tienda: 6, cat: 12, titulo: 'Aprende Matematicas', autor: 'A. Vargas', desc: 'Libro educativo basico', precio: 35000, stock: 15, estado: 'Disponible', fecha: '2024-01-01', listado: '2024-12-01' },
    { id: 13, tienda: 7, cat: 13, titulo: 'Arte Moderno', autor: 'S. Diaz', desc: 'Analisis artistico moderno', precio: 55000, stock: 7, estado: 'Disponible', fecha: '2024-02-01', listado: '2025-01-15' },
    { id: 14, tienda: 7, cat: 14, titulo: 'Humor y Vida', autor: 'T. Gomez', desc: 'Libro comico ligero', precio: 20000, stock: 10, estado: 'Disponible', fecha: '2024-03-01', listado: '2025-02-10' },
    { id: 15, tienda: 7, cat: 15, titulo: 'Biografia de un Genio', autor: 'F. Ruiz', desc: 'Historia de vida real', precio: 80000, stock: 3, estado: 'Disponible', fecha: '2024-04-01', listado: '2025-03-01' },
  ];

  const imagenesData = {
    1: 'https://bookyhome.com/images/castillo.jpg',
    2: 'https://bookyhome.com/images/amor_invierno.jpg',
    3: 'https://bookyhome.com/images/sombra.jpg',
    4: 'https://bookyhome.com/images/orion.jpg',
    5: 'https://bookyhome.com/images/universo.jpg',
    6: 'https://bookyhome.com/images/codigo.jpg',
    7: 'https://bookyhome.com/images/ingenieria.jpg',
    8: 'https://bookyhome.com/images/cuentos.jpg',
    9: 'https://bookyhome.com/images/juventud.jpg',
    10: 'https://bookyhome.com/images/aventura.jpg',
    11: 'https://bookyhome.com/images/civilizaciones.jpg',
    12: 'https://bookyhome.com/images/matematicas.jpg',
    13: 'https://bookyhome.com/images/arte.jpg',
    14: 'https://bookyhome.com/images/humor.jpg',
    15: 'https://bookyhome.com/images/biografia.jpg',
  };

  for (const l of librosData) {
    const doc = await Libro.create({
      id_tienda: tiendaMap[l.tienda],
      id_categoria: catMap[l.cat],
      titulo: l.titulo,
      autor_libro: l.autor,
      descripcion_libro: l.desc,
      precio_libro: l.precio,
      stock: l.stock,
      estado_libro: l.estado.toLowerCase(),
      oculto: false,
      fecha_publicacion: new Date(l.fecha),
      fecha_listado: new Date(l.listado),
      imagenes: imagenesData[l.id] ? [{ url_imagen: imagenesData[l.id], orden: 1 }] : [],
      reseñas: [],
      ofertas: []
    });
    libroMap[l.id] = doc._id;
  }
  console.log(`📚 ${librosData.length} libros creados`);

  // ═══════════════════════════════════════
  // 5. RESEÑAS (embebidas en libros)
  // ═══════════════════════════════════════
  const resenasData = [
    { libro: 1, user: 1, calif: 5, comentario: 'Excelente inicio de saga, muy recomendado.', fecha: '2024-06-01' },
    { libro: 3, user: 3, calif: 4, comentario: 'Buena trama, aunque esperaba un poco mas de terror.', fecha: '2024-08-01' },
    { libro: 5, user: 5, calif: 5, comentario: 'Perfecto para entender conceptos de ciencia basicos.', fecha: '2024-11-10' },
    { libro: 7, user: 7, calif: 5, comentario: 'Material de estudio avanzado muy util.', fecha: '2024-12-15' },
    { libro: 8, user: 9, calif: 5, comentario: 'A mi hijo le encanto, ilustraciones bellisimas.', fecha: '2025-01-20' },
    { libro: 11, user: 11, calif: 4, comentario: 'Datos historicos muy precisos.', fecha: '2025-03-01' },
    { libro: 4, user: 1, calif: 3, comentario: 'La ficcion es interesante, pero la edicion es fragil.', fecha: '2024-07-01' },
    { libro: 6, user: 3, calif: 5, comentario: 'Imprescindible para desarrolladores de IA.', fecha: '2024-09-01' },
    { libro: 9, user: 5, calif: 4, comentario: 'Una lectura juvenil fresca y emocionante.', fecha: '2024-12-01' },
    { libro: 12, user: 7, calif: 5, comentario: 'Ideal para principiantes, muy didactico.', fecha: '2025-01-05' },
    { libro: 14, user: 9, calif: 5, comentario: 'El libro mas divertido que he leido este ano.', fecha: '2025-02-20' },
    { libro: 2, user: 11, calif: 4, comentario: 'Romance tierno y bien escrito.', fecha: '2024-04-01' },
    { libro: 13, user: 13, calif: 3, comentario: 'Analisis profundo, aunque un poco denso.', fecha: '2025-02-25' },
    { libro: 15, user: 15, calif: 5, comentario: 'Una biografia inspiradora y bien documentada.', fecha: '2025-04-01' },
    { libro: 10, user: 1, calif: 4, comentario: 'Excelente aventura, buen ritmo narrativo.', fecha: '2024-11-01' },
  ];

  for (const r of resenasData) {
    await Libro.findByIdAndUpdate(libroMap[r.libro], {
      $push: {
        reseñas: {
          id_usuario: userMap[r.user],
          nombre_usuario: usuariosData.find(u => u.id === r.user).nombre,
          calificacion: r.calif,
          comentario: r.comentario,
          fecha_reseña: new Date(r.fecha)
        }
      }
    });
  }
  console.log(`⭐ ${resenasData.length} reseñas agregadas`);

  // ═══════════════════════════════════════
  // 6. ÓRDENES
  // ═══════════════════════════════════════
  const ordenesData = [
    { id: 1, user: 1, total: 63000, estado: 'entregada', fecha: '2024-05-15T10:30:00' },
    { id: 2, user: 3, total: 45000, estado: 'entregada', fecha: '2024-07-20T14:45:00' },
    { id: 3, user: 5, total: 85000, estado: 'enviada', fecha: '2024-10-01T09:00:00' },
    { id: 4, user: 7, total: 75000, estado: 'pagada', fecha: '2024-11-10T12:00:00' },
    { id: 5, user: 9, total: 32000, estado: 'entregada', fecha: '2024-12-05T18:30:00' },
    { id: 6, user: 11, total: 100000, estado: 'pagada', fecha: '2025-01-01T07:00:00' },
    { id: 7, user: 13, total: 60000, estado: 'pendiente', fecha: '2025-02-14T20:15:00' },
    { id: 8, user: 1, total: 75000, estado: 'entregada', fecha: '2024-06-01T11:00:00' },
    { id: 9, user: 3, total: 40000, estado: 'entregada', fecha: '2024-08-25T09:30:00' },
    { id: 10, user: 5, total: 55000, estado: 'enviada', fecha: '2024-11-15T16:00:00' },
    { id: 11, user: 7, total: 25000, estado: 'pagada', fecha: '2024-12-20T19:40:00' },
    { id: 12, user: 9, total: 95000, estado: 'entregada', fecha: '2025-01-10T13:20:00' },
    { id: 13, user: 11, total: 35000, estado: 'pagada', fecha: '2025-02-01T15:00:00' },
    { id: 14, user: 13, total: 105000, estado: 'pendiente', fecha: '2025-03-05T08:10:00' },
    { id: 15, user: 1, total: 120000, estado: 'cancelada', fecha: '2024-07-10T17:00:00' },
  ];

  for (const o of ordenesData) {
    await Orden.create({
      id_usuario: userMap[o.user],
      numero_orden: `ORD-2024-${String(o.id).padStart(3, '0')}`,
      fecha_orden: new Date(o.fecha),
      estado_orden: o.estado,
      items: [],
      subtotal: o.total,
      descuento_total: 0,
      costo_envio: 0,
      total_orden: o.total,
      direccion_envio: {},
      pago: {}
    });
  }
  console.log(`📦 ${ordenesData.length} órdenes creadas`);

  // ═══════════════════════════════════════
  // 7. CARRITOS
  // ═══════════════════════════════════════
  const carritosData = [
    { user: 1, items: [{ libro: 6, titulo: 'Codigo Maquinado', autor: 'P. Castro', precio: 60000, cant: 1 }, { libro: 7, titulo: 'Principios de Ingenieria', autor: 'C. Lopez', precio: 70000, cant: 1 }] },
    { user: 3, items: [{ libro: 1, titulo: 'El Castillo Magico', autor: 'A. Torres', precio: 35000, cant: 2 }] },
    { user: 5, items: [{ libro: 3, titulo: 'La Sombra Oscura', autor: 'D. Salazar', precio: 40000, cant: 1 }, { libro: 11, titulo: 'Civilizaciones Antiguas', autor: 'L. Rios', precio: 65000, cant: 1 }] },
    { user: 7, items: [{ libro: 2, titulo: 'Amor en Invierno', autor: 'L. Moreno', precio: 28000, cant: 1 }] },
    { user: 9, items: [{ libro: 4, titulo: 'Viaje a Orion', autor: 'M. Rojas', precio: 45000, cant: 1 }] },
    { user: 11, items: [{ libro: 15, titulo: 'Biografia de un Genio', autor: 'F. Ruiz', precio: 80000, cant: 1 }] },
    { user: 13, items: [{ libro: 5, titulo: 'El Universo y Tu', autor: 'J. Diaz', precio: 50000, cant: 2 }] },
    { user: 15, items: [{ libro: 8, titulo: 'Cuentos para Dormir', autor: 'S. Nino', precio: 25000, cant: 3 }] },
  ];

  for (const c of carritosData) {
    const items = c.items.map(i => ({
      id_libro: libroMap[i.libro],
      titulo: i.titulo,
      autor_libro: i.autor,
      precio_libro: i.precio,
      cantidad: i.cant,
      imagen: imagenesData[i.libro] || ''
    }));
    const total = items.reduce((sum, i) => sum + (i.precio_libro * i.cantidad), 0);
    const cantidad = items.reduce((sum, i) => sum + i.cantidad, 0);

    await Carrito.create({
      id_usuario: userMap[c.user],
      items: items,
      total_carrito: total,
      cantidad_items: cantidad,
      fecha_actualizacion: new Date()
    });
  }
  console.log(`🛒 ${carritosData.length} carritos creados`);

  await mongoose.disconnect();
  console.log('\n🎉 ¡BASE DE DATOS POBLADA EXITOSAMENTE!');
  console.log('Ahora puedes probar tus endpoints con datos reales.');
}

seed().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});