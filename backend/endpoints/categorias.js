const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Misma carpeta de imágenes que los productos (se sirve en /uploads)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = './public/uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'categoria-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('image/')),
});

const limpiarNombre = (nombre) => String(nombre || '').trim().replace(/\s+/g, ' ');

module.exports = (db) => {
  const router = express.Router();

  // Listar categorías con cuántos productos tienen (activos y totales)
  router.get('/', (req, res) => {
    db.all(
      `
      SELECT
        c.id,
        c.nombre,
        c.imagen,
        COUNT(p.id) AS total_productos,
        COALESCE(SUM(CASE WHEN p.estado_id = 1 THEN 1 ELSE 0 END), 0) AS productos_activos
      FROM categorias c
      LEFT JOIN productos p ON p.categoria_id = c.id
      GROUP BY c.id
      ORDER BY c.nombre COLLATE NOCASE ASC
      `,
      (err, rows) => {
        if (err) {
          console.error('Error al obtener categorías:', err);
          return res.status(500).json({ error: 'Error al obtener categorías' });
        }
        res.json(rows);
      }
    );
  });

  // Crear categoría
  router.post('/', upload.single('imagen'), (req, res) => {
    const nombre = limpiarNombre(req.body.nombre);
    if (!nombre) return res.status(400).json({ error: 'El nombre de la categoría es obligatorio' });

    const imagen = req.file ? `/uploads/${req.file.filename}` : '';

    db.run('INSERT INTO categorias (nombre, imagen) VALUES (?, ?)', [nombre, imagen], function (err) {
      if (err) {
        if (String(err.message).includes('UNIQUE')) {
          return res.status(409).json({ error: 'Ya existe una categoría con ese nombre' });
        }
        console.error('Error al crear categoría:', err);
        return res.status(500).json({ error: 'Error al crear categoría' });
      }
      res.status(201).json({ success: true, id: this.lastID, nombre, imagen });
    });
  });

  // Editar categoría (los productos apuntan por id: el nombre nuevo se ve en todos)
  router.put('/:id', upload.single('imagen'), (req, res) => {
    const id = parseInt(req.params.id, 10);
    const nombre = limpiarNombre(req.body.nombre);
    if (!nombre) return res.status(400).json({ error: 'El nombre de la categoría es obligatorio' });

    db.get('SELECT imagen FROM categorias WHERE id = ?', [id], (err, actual) => {
      if (err) return res.status(500).json({ error: 'Error al buscar la categoría' });
      if (!actual) return res.status(404).json({ error: 'Categoría no encontrada' });

      const imagen = req.file ? `/uploads/${req.file.filename}` : (req.body.imagenExistente ?? actual.imagen ?? '');

      db.run('UPDATE categorias SET nombre = ?, imagen = ? WHERE id = ?', [nombre, imagen, id], (err) => {
        if (err) {
          if (String(err.message).includes('UNIQUE')) {
            return res.status(409).json({ error: 'Ya existe una categoría con ese nombre' });
          }
          console.error('Error al actualizar categoría:', err);
          return res.status(500).json({ error: 'Error al actualizar categoría' });
        }

        res.json({ success: true, id, nombre, imagen });
      });
    });
  });

  // Eliminar categoría (solo si ningún producto la usa)
  router.delete('/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);

    db.get(
      `SELECT COUNT(p.id) AS cantidad
       FROM categorias c
       LEFT JOIN productos p ON p.categoria_id = c.id
       WHERE c.id = ?`,
      [id],
      (err, row) => {
        if (err) return res.status(500).json({ error: 'Error al verificar la categoría' });
        if (row.cantidad > 0) {
          return res.status(409).json({
            error: `No se puede eliminar: tiene ${row.cantidad} producto(s). Cámbialos de categoría primero.`
          });
        }

        db.run('DELETE FROM categorias WHERE id = ?', [id], function (err) {
          if (err) return res.status(500).json({ error: 'Error al eliminar categoría' });
          if (this.changes === 0) return res.status(404).json({ error: 'Categoría no encontrada' });
          res.json({ success: true });
        });
      }
    );
  });

  return router;
};
