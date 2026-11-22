const express = require('express');

const limpiarNombre = (nombre) => String(nombre || '').trim().replace(/\s+/g, ' ');

module.exports = (db) => {
  const router = express.Router();

  // Listar etiquetas con cuántos productos las usan
  router.get('/', (req, res) => {
    db.all(
      `
      SELECT
        t.id,
        t.nombre,
        COUNT(p.id) AS total_productos
      FROM etiquetas t
      LEFT JOIN productos p ON p.etiqueta_id = t.id
      GROUP BY t.id
      ORDER BY t.nombre COLLATE NOCASE ASC
      `,
      (err, rows) => {
        if (err) {
          console.error('Error al obtener etiquetas:', err);
          return res.status(500).json({ error: 'Error al obtener etiquetas' });
        }
        res.json(rows);
      }
    );
  });

  // Crear etiqueta
  router.post('/', (req, res) => {
    const nombre = limpiarNombre(req.body.nombre);
    if (!nombre) return res.status(400).json({ error: 'El nombre de la etiqueta es obligatorio' });
    if (nombre.length > 30) return res.status(400).json({ error: 'La etiqueta puede tener máximo 30 caracteres' });

    db.run('INSERT INTO etiquetas (nombre) VALUES (?)', [nombre], function (err) {
      if (err) {
        if (String(err.message).includes('UNIQUE')) {
          return res.status(409).json({ error: 'Ya existe una etiqueta con ese nombre' });
        }
        console.error('Error al crear etiqueta:', err);
        return res.status(500).json({ error: 'Error al crear etiqueta' });
      }
      res.status(201).json({ success: true, id: this.lastID, nombre });
    });
  });

  // Editar etiqueta (los productos apuntan por id: el nombre nuevo se ve en todos)
  router.put('/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const nombre = limpiarNombre(req.body.nombre);
    if (!nombre) return res.status(400).json({ error: 'El nombre de la etiqueta es obligatorio' });
    if (nombre.length > 30) return res.status(400).json({ error: 'La etiqueta puede tener máximo 30 caracteres' });

    db.run('UPDATE etiquetas SET nombre = ? WHERE id = ?', [nombre, id], function (err) {
      if (err) {
        if (String(err.message).includes('UNIQUE')) {
          return res.status(409).json({ error: 'Ya existe una etiqueta con ese nombre' });
        }
        console.error('Error al actualizar etiqueta:', err);
        return res.status(500).json({ error: 'Error al actualizar etiqueta' });
      }
      if (this.changes === 0) return res.status(404).json({ error: 'Etiqueta no encontrada' });
      res.json({ success: true, id, nombre });
    });
  });

  // Eliminar etiqueta (solo si ningún producto la usa)
  router.delete('/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);

    db.get('SELECT COUNT(*) AS cantidad FROM productos WHERE etiqueta_id = ?', [id], (err, row) => {
      if (err) return res.status(500).json({ error: 'Error al verificar la etiqueta' });
      if (row.cantidad > 0) {
        return res.status(409).json({
          error: `No se puede eliminar: la usan ${row.cantidad} producto(s). Cámbialos de etiqueta primero.`
        });
      }

      db.run('DELETE FROM etiquetas WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: 'Error al eliminar etiqueta' });
        if (this.changes === 0) return res.status(404).json({ error: 'Etiqueta no encontrada' });
        res.json({ success: true });
      });
    });
  });

  return router;
};
