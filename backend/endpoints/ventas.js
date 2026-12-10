const express = require('express');
const router = express.Router();

const TRANSICIONES_POR_ROL = {
  3: { // productor
    1: [2, 6], // Pendiente -> Confirmada | Rechazada
    2: [3],    // Confirmada -> En preparación
    3: [4],    // En preparación -> Enviada
    4: [5],    // Enviada -> Entregada
    5: [],     // Entregada (final)
    6: [],     // Rechazada (final)
    7: [],     // Cancelada (final)
  },
  2: { // cliente
    1: [7],    // Pendiente -> Cancelada
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
    7: [],
  },
};

module.exports = (db) => {

  router.get('/', (req, res) => {

    const sql = `
      SELECT
        id,
        cliente_documento,
        cliente_nombre,
        cliente_email,
        cliente_telefono,
        reference_code,
        numbering_range_id,
        bill_number,
        cufe,
        qr_url,
        total,
        estado_id,
        fecha_creacion
      FROM ventas
      ORDER BY id DESC
    `;

    db.all(sql, [], (err, rows) => {

      if (err) {
        console.error('Error obteniendo ventas:', err);

        return res.status(500).json({
          error: 'Error al obtener las ventas'
        });
      }

      res.json(rows);
    });
  });

  router.get('/productor/:usuario_id', (req, res) => {

    const { usuario_id } = req.params;

    const sqlVentasProductor = `
      SELECT DISTINCT
        v.id,
        v.cliente_documento,
        v.cliente_nombre,
        v.cliente_email,
        v.cliente_telefono,
        v.reference_code,
        v.cufe,
        v.total,
        v.estado_id,
        v.fecha_creacion
      FROM ventas v
      JOIN detalle_ventas dv ON v.id = dv.venta_id
      JOIN productos p ON dv.producto_id = p.id
      WHERE p.usuario_id = ?
      ORDER BY v.id DESC
    `;

    db.all(sqlVentasProductor, [usuario_id], (err, ventas) => {

      if (err) {
        console.error('Error obteniendo ventas del productor:', err);

        return res.status(500).json({
          error: 'Error al obtener las ventas del productor'
        });
      }

      if (ventas.length === 0) {
        return res.json([]);
      }

      const ventasIds = ventas.map(v => v.id);

      const placeholders = ventasIds.map(() => '?').join(',');

      const sqlDetalles = `
        SELECT
          dv.id AS detalle_id,
          dv.venta_id,
          dv.producto_id,
          p.nombre AS producto,
          dv.cantidad,
          dv.precio_unitario,
          dv.subtotal,
          dv.estado_id,
          ev.estado AS estado_pedido
        FROM detalle_ventas dv
        JOIN productos p ON p.id = dv.producto_id
        LEFT JOIN estado_venta ev ON dv.estado_id = ev.id
        WHERE dv.venta_id IN (${placeholders}) AND p.usuario_id = ?
      `;

      const params = [...ventasIds, usuario_id];

      db.all(sqlDetalles, params, (err, detalles) => {

        if (err) {
          console.error('Error obteniendo detalles del productor:', err);

          return res.status(500).json({
            error: 'Error al obtener los detalles'
          });
        }

        const ventasCompletas = ventas.map(venta => {
          return {
            ...venta,
            detalles_productor: detalles.filter(d => d.venta_id === venta.id)
          };
        });

        res.json(ventasCompletas);
      });
    });
  });

  router.put('/detalle/:detalle_id/estado', (req, res) => {

    const { detalle_id } = req.params;
    const nuevoEstadoId = Number(req.body.estado_venta_id);
    const rol = Number(req.user?.rol_id || req.body.rol);

    if (!Number.isInteger(nuevoEstadoId)) {
      return res.status(400).json({
        error: 'Se requiere un estado_venta_id válido'
      });
    }

    if (!TRANSICIONES_POR_ROL[rol]) {
      return res.status(400).json({
        error: 'Se requiere un rol válido (productor o cliente)'
      });
    }

    // verificar en la tabla estado_venta que el estado destino exista
    db.get('SELECT id, estado FROM estado_venta WHERE id = ?', [nuevoEstadoId], (err, estadoDestino) => {

      if (err) {
        return res.status(500).json({
          error: 'Error al consultar el estado de venta'
        });
      }

      if (!estadoDestino) {
        return res.status(400).json({
          error: 'El estado de venta indicado no existe'
        });
      }

      // consultar el detalle junto con el nombre de su estado actual desde estado_venta
      const sqlDetalleActual = `
        SELECT
          dv.venta_id,
          COALESCE(dv.estado_id, 1) AS estado_id,
          ev.estado AS estado_actual
        FROM detalle_ventas dv
        LEFT JOIN estado_venta ev ON COALESCE(dv.estado_id, 1) = ev.id
        WHERE dv.id = ?
      `;

      db.get(sqlDetalleActual, [detalle_id], (err, row) => {

        if (err) {
          return res.status(500).json({
            error: 'Error al consultar el detalle'
          });
        }

        if (!row) {
          return res.status(404).json({
            error: 'Detalle de venta no encontrado'
          });
        }

        const ventaId = row.venta_id;
        const estadoActualId = row.estado_id;
        const estadoActualNombre = row.estado_actual;

        if (estadoActualId === estadoDestino.id) {
          return res.status(400).json({
            error: `El pedido ya se encuentra en estado "${estadoActualNombre}"`
          });
        }

        const transicionesPermitidas = TRANSICIONES_POR_ROL[rol][estadoActualId] || [];

        if (transicionesPermitidas.length === 0) {
          return res.status(403).json({
            error: `Con tu rol, no puedes modificar un pedido en estado "${estadoActualNombre}"`
          });
        }

        if (!transicionesPermitidas.includes(estadoDestino.id)) {
          return res.status(403).json({
            error: `Transición no permitida para tu rol: no se puede pasar de "${estadoActualNombre}" a "${estadoDestino.estado}"`
          });
        }

        // actualizar detalle y sincronizar venta general si aplica
        db.run('UPDATE detalle_ventas SET estado_id = ? WHERE id = ?', [estadoDestino.id, detalle_id], function (err) {

          if (err) {
            return res.status(500).json({
              error: 'Error al actualizar el detalle'
            });
          }

          db.all('SELECT DISTINCT estado_id FROM detalle_ventas WHERE venta_id = ?', [ventaId], (err, estadosDistintos) => {

            if (err) {
              return res.status(500).json({
                error: 'Error al verificar estados generales'
              });
            }

            if (estadosDistintos.length === 1 && estadosDistintos[0].estado_id !== null) {

              db.run('UPDATE ventas SET estado_id = ? WHERE id = ?', [estadoDestino.id, ventaId], (err) => {

                if (err) {
                  console.error('Error al actualizar venta general');
                }

                return res.json({
                  success: true,
                  message: `Detalle actualizado a "${estadoDestino.estado}". Venta general sincronizada.`
                });
              });

            } else {
              return res.json({
                success: true,
                message: `Estado del producto actualizado a "${estadoDestino.estado}". Venta general sin cambios.`
              });
            }
          });
        });
      });
    });
  });

  router.get('/:id', (req, res) => {

    const { id } = req.params;

    const sqlVenta = `
      SELECT
        id,
        cliente_documento,
        cliente_nombre,
        cliente_email,
        cliente_telefono,
        reference_code,
        numbering_range_id,
        bill_number,
        cufe,
        qr_url,
        total,
        estado_id,
        fecha_creacion
      FROM ventas
      WHERE id = ?
    `;

    db.get(sqlVenta, [id], (err, venta) => {

      if (err) {
        console.error('Error obteniendo venta:', err);

        return res.status(500).json({
          error: 'Error al obtener la venta'
        });
      }

      if (!venta) {
        return res.status(404).json({
          error: 'Venta no encontrada'
        });
      }

      const sqlDetalle = `
        SELECT
          dv.id,
          dv.producto_id,
          p.nombre AS producto,
          dv.cantidad,
          dv.precio_unitario,
          dv.subtotal
        FROM detalle_ventas dv
        LEFT JOIN productos p
          ON p.id = dv.producto_id
        WHERE dv.venta_id = ?
      `;

      db.all(sqlDetalle, [id], (err, detalle) => {

        if (err) {
          console.error('Error obteniendo detalle de venta:', err);

          return res.status(500).json({
            error: 'Error al obtener el detalle de la venta'
          });
        }

        res.json({
          ...venta,
          detalle
        });

      });

    });
  });

  return router;
};