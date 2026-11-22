// Tabla de etiquetas de producto ("Fresco", "Nuevo", "Oferta", "-15%"...).
// Los productos se relacionan con ella por productos.etiqueta_id → etiquetas.id,
// por eso se crea ANTES que la tabla productos (ver orden en server.js).
//
// Significado del nombre (lo interpreta frontend/src/utils/ofertas.js):
// - "-15%"   → oferta con 15% de descuento (el precio guardado ya es el precio final)
// - "Oferta" → oferta sin porcentaje
// - Otro     → etiqueta normal
//
// Los id son fijos porque los productos semilla (db/crearProductos.js) los usan como etiqueta_id.
//
// [id, nombre]
const etiquetasSemilla = [
  [1, 'Fresco'],
  [2, 'Nuevo'],
  [3, 'Premium'],
  [4, 'Oferta'],
  [5, '-10%'],
  [6, '-15%'],
  [7, '-20%'],
  [8, '-25%'],
];

function crearEtiquetas(db, callback) {
  db.run(`
    CREATE TABLE IF NOT EXISTS etiquetas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL UNIQUE COLLATE NOCASE
    )
  `, (err) => {
    if (err) return console.error('Error creando tabla etiquetas:', err);

    const stmt = db.prepare('INSERT OR IGNORE INTO etiquetas (id, nombre) VALUES (?, ?)');
    etiquetasSemilla.forEach((e) => stmt.run(e));
    stmt.finalize((err) => {
      if (err) console.error('Error insertando etiquetas semilla:', err);
      else console.log('Etiquetas iniciales cargadas.');
      if (callback) callback();
    });
  });
}

module.exports = crearEtiquetas;
