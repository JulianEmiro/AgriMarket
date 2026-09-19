const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
require('dotenv').config();
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./carrito.db');

const crearUsuarios = require('./db/crearUsuarios');
const crearProductos = require('./db/crearProductos');
const crearEstado = require('./db/crearEstado');
const crearVentas = require('./db/crearVentas');

// Migración: Inicialización de la base de datos
db.serialize(() => {
  db.run("PRAGMA foreign_keys = ON");
  crearEstado(db, () => {
    crearUsuarios(db, () => {
      crearProductos(db, () => {
        crearVentas(db);
      });
    });
  });
});

// =====================================================
// ENDPOINTS DE PRODUCTOS
// =====================================================

app.use((req, res, next) => {
  const inicio = Date.now();
  res.on('finish', () => {
    const duracion = Date.now() - inicio;
    console.log(`➡️ ${req.method} ${req.originalUrl} | ${res.statusCode} | ${duracion}ms`);
    if (['POST', 'PUT'].includes(req.method)) {
      console.log('📦 Body:', req.body);
    }
  });
  next();
});

// Obtener todos los productos
app.get('/api/productos', (req, res) => {
  db.all(
    'SELECT id, nombre, usuario_id, estado_id, precio, imagen, stock, etiqueta, categoria FROM productos',
    (err, rows) => {
      if (err) {
        console.error('Error:', err);
        return res.status(500).json({ error: 'Error al obtener productos' });
      }

      res.json(rows);
    }
  );
});

// Obtener productos paginados con filtros
app.get('/api/productos/paginados', (req, res) => {
  const { page = 1, pageSize = 10, search = '', categoria = '' } = req.query;

  const pageInt = Math.max(1, parseInt(page));
  const pageSizeInt = Math.min(50, Math.max(1, parseInt(pageSize)));
  const offset = (pageInt - 1) * pageSizeInt;

  let sql = `
    SELECT 
      p.id,
      p.nombre,
      p.precio,
      p.imagen,
      p.stock,
      p.etiqueta,
      p.categoria,
      e.nombre AS estado,
      u.nombres AS vendedor_nombres,
      u.apellidos AS vendedor_apellidos
    FROM productos p
    JOIN estado e ON p.estado_id = e.id
    JOIN usuarios u ON p.usuario_id = u.id
    WHERE p.estado_id = 1
  `;

  const params = [];

  if (search) {
    sql += ' AND p.nombre LIKE ?';
    params.push(`%${search}%`);
  }

  if (categoria) {
    sql += ' AND p.categoria = ?';
    params.push(categoria);
  }

  const sqlPaginada = `${sql} ORDER BY p.nombre LIMIT ? OFFSET ?`;
  const sqlCount = `SELECT COUNT(*) AS total FROM (${sql})`;

  db.serialize(() => {
    db.get(sqlCount, params, (err, countRow) => {
      if (err) {
        console.error('Error en conteo:', err);
        return res.status(500).json({ error: 'Error al contar productos' });
      }

      const total = countRow.total;

      db.all(
        sqlPaginada,
        [...params, pageSizeInt, offset],
        (err, rows) => {
          if (err) {
            console.error('Error en consulta paginada:', err);
            return res.status(500).json({
              error: 'Error al obtener productos'
            });
          }

          res.json({
            productos: rows,
            total: total,
            page: pageInt,
            pageSize: pageSizeInt,
            totalPages: Math.ceil(total / pageSizeInt)
          });
        }
      );
    });
  });
});


// Actualizar stock al comprar
app.put('/api/productos/:id/stock', (req, res) => {
  const { cantidad } = req.body;

  db.run(
    'UPDATE productos SET stock = stock - ? WHERE id = ? AND stock >= ?',
    [cantidad, req.params.id, cantidad],
    function (err) {
      if (err) {
        return res.status(500).json({
          error: 'Error al actualizar stock'
        });
      }

      if (this.changes === 0) {
        return res.status(400).json({
          error: 'Stock insuficiente'
        });
      }

      res.json({ success: true });
    }
  );
});

// Actualizar estado de un producto
app.put('/api/productos/:id/estado', (req, res) => {
  const { estado_id } = req.body;
  const productoId = req.params.id;

  if (!estado_id) {
    return res.status(400).json({
      error: 'Se requiere estado_id'
    });
  }

  // Verificar que el estado exista
  db.get(
    'SELECT id FROM estado WHERE id = ?',
    [estado_id],
    (err, row) => {
      if (err) {
        console.error('Error al consultar estado:', err);
        return res.status(500).json({
          error: 'Error al verificar estado'
        });
      }

      if (!row) {
        return res.status(400).json({
          error: 'El estado_id no existe'
        });
      }

      // Actualizar estado
      db.run(
        'UPDATE productos SET estado_id = ? WHERE id = ?',
        [estado_id, productoId],
        function (err) {
          if (err) {
            console.error('Error al actualizar estado:', err);
            return res.status(500).json({
              error: 'Error al actualizar estado'
            });
          }

          if (this.changes === 0) {
            return res.status(404).json({
              error: 'Producto no encontrado'
            });
          }

          res.json({ success: true });
        }
      );
    }
  );
});


// =====================================================
// ENDPOINTS DE ESTADOS
// =====================================================

// Obtener todos los estados
app.get('/api/estados', (req, res) => {
  db.all(
    'SELECT id, nombre FROM estado',
    (err, rows) => {
      if (err) {
        console.error('Error al obtener estados:', err);
        return res.status(500).json({
          error: 'Error al obtener estados'
        });
      }

      res.json(rows);
    }
  );
});


// =====================================================
// ENDPOINTS DE AUTENTICACIÓN
// =====================================================

// Login

const bcrypt = require('bcryptjs');

app.post('/api/login', (req, res) => {
  const { correo, password } = req.body;

  console.log('Intentando login con:', correo, password);

  // Buscar usuario solo por correo
  db.get('SELECT * FROM usuarios WHERE correo = ?', [correo], (err, user) => {
    if (err) {
      console.error('Error en la consulta:', err);
      return res.status(500).json({ error: 'Error en el servidor' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    // Comparar contraseña ingresada con el hash almacenado
    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) {
        console.error('Error comparando password:', err);
        return res.status(500).json({ error: 'Error en el servidor' });
      }

      if (!isMatch) {
        return res.status(401).json({ error: 'Credenciales incorrectas' });
      }

      console.log(`Login exitoso: ${user.nombres} ${user.apellidos}`);

      res.json({
        success: true,
        usuario: {
          id: user.id,
          nombres: user.nombres,
          apellidos: user.apellidos,
          num_documento: user.num_documento,
          correo: user.correo,
          rol: user.rol,
          fecha_creacion: user.fecha_creacion
        }
      });
    });
  });
});


// =====================================================
// ENDPOINTS DE USUARIOS
// =====================================================

// Obtener todos los usuarios
app.get('/api/usuarios', (req, res) => {
  db.all(
    `SELECT 
      id,
      nombres,
      apellidos,
      num_documento,
      correo,
      password,
      rol,
      fecha_creacion
    FROM usuarios`,
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          error: 'Error al obtener usuarios'
        });
      }

      res.json({
        success: true,
        usuarios: rows
      });
    }
  );
});

// Obtener usuarios paginados y con búsqueda
app.get('/api/usuarios/paginados', (req, res) => {
  const {
    page = 1,
    pageSize = 10,
    search = ''
  } = req.query;

  const pageInt = Math.max(1, parseInt(page));
  const pageSizeInt = Math.min(50, Math.max(1, parseInt(pageSize)));
  const offset = (pageInt - 1) * pageSizeInt;

  let sqlBase = `FROM usuarios WHERE 1=1`;
  const params = [];

  if (search) {
    sqlBase += `
      AND (
        nombres LIKE ?
        OR apellidos LIKE ?
        OR correo LIKE ?
      )
    `;

    params.push(
      `%${search}%`,
      `%${search}%`,
      `%${search}%`
    );
  }

  const sqlCount = `
    SELECT COUNT(*) AS total
    ${sqlBase}
  `;

  const sqlData = `
    SELECT 
      id,
      nombres,
      apellidos,
      correo,
      rol,
      fecha_creacion
    ${sqlBase}
    ORDER BY nombres ASC
    LIMIT ? OFFSET ?
  `;

  db.get(sqlCount, params, (err, countRow) => {
    if (err) {
      return res.status(500).json({
        error: err.message
      });
    }

    const total = countRow.total;

    db.all(
      sqlData,
      [...params, pageSizeInt, offset],
      (err, rows) => {
        if (err) {
          return res.status(500).json({
            error: err.message
          });
        }

        res.json({
          usuarios: rows,
          total: total,
          page: pageInt,
          pageSize: pageSizeInt
        });
      }
    );
  });
});

// Eliminar usuario
app.delete('/api/usuarios/:id', (req, res) => {
  const { id } = req.params;

  db.run(
    'DELETE FROM usuarios WHERE id = ? AND rol != "admin"',
    [id],
    function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({
          error: 'Error al eliminar usuario'
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          error: 'Usuario no encontrado o es un Administrador protegido'
        });
      }

      res.json({
        success: true,
        message: 'Usuario eliminado correctamente'
      });
    }
  );
});

// Actualizar rol de usuario
app.put('/api/usuarios/:id/rol', (req, res) => {
  const { id } = req.params;
  const { rol } = req.body;

  if (!['admin', 'user'].includes(rol)) {
    return res.status(400).json({
      error: 'Rol no válido'
    });
  }

  db.run(
    'UPDATE usuarios SET rol = ? WHERE id = ?',
    [rol, id],
    function (err) {
      if (err) {
        return res.status(500).json({
          error: 'Error al actualizar rol'
        });
      }

      res.json({ success: true });
    }
  );
});


// =====================================================
// INICIAR SERVIDOR
// =====================================================

app.listen(PORT, () => {
  console.log(`Servidor listo en http://localhost:${PORT}`);
});