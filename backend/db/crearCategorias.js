// Tabla de categorías con su imagen.
// Los productos se relacionan con ella por productos.categoria_id → categorias.id,
// por eso se crea ANTES que la tabla productos (ver orden en server.js).
//
// Los id son fijos porque los productos semilla (db/crearProductos.js) los usan como categoria_id.
//
// [id, nombre, imagen]  (imágenes en frontend/public/images)
const categoriasSemilla = [
  [1, 'Frutas', '/images/Mango-Azucar.png'],
  [2, 'Hortalizas', '/images/Tomate-Chonto.png'],
  [3, 'Tubérculos', '/images/Papa-Criolla.png'],
  [4, 'Granos', '/images/Maiz-Amarillo.png'],
  [5, 'Lácteos y huevos', '/images/Huevos-de-Campo-(docena).png'],
  [6, 'Despensa', '/images/Miel-Artesanal.png'],
];

function crearCategorias(db, callback) {
  db.run(`
    CREATE TABLE IF NOT EXISTS categorias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL UNIQUE COLLATE NOCASE,
      imagen TEXT
    )
  `, (err) => {
    if (err) return console.error('Error creando tabla categorias:', err);

    const stmt = db.prepare('INSERT OR IGNORE INTO categorias (id, nombre, imagen) VALUES (?, ?, ?)');
    categoriasSemilla.forEach((c) => stmt.run(c));
    stmt.finalize((err) => {
      if (err) console.error('Error insertando categorías semilla:', err);
      else console.log('Categorías iniciales cargadas.');
      if (callback) callback();
    });
  });
}

module.exports = crearCategorias;
