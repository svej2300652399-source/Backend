const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken } = require('../utils/auth');


//Metodo get para registro unico
router.get('/:id', verifyToken, (req, res) => {
    const { id } = req.params;//Capturar el id desde los parametros de la URL
    const query = 'SELECT * FROM habitaciones WHERE id_habitacion = ?;';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al obtener el habitacion' })
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'habitacion no encontrado' })
        }
        res.json(results[0]);
    });
});

//Metodo Get para multiples registros con paginacion
router.get('/', verifyToken, (req, res) => {
    // obtener parámetros de la URL
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit; // el punto de inicio de la consulta
    const cadena = req.query.cadena;
    let whereClause = '';
    let queryParams = [];
    if (cadena) {
        whereClause = 'where numero_hab like ? or tipo_hab like ? or estado_hab like ?';
        const searchTerm = `%${cadena}%`;
        queryParams.push(searchTerm, searchTerm, searchTerm)
    }
    // consulta para obtener total de registros
    const countQuery = `SELECT COUNT(*) as total FROM habitaciones ${whereClause}`;
    db.query(countQuery, queryParams, (err, countResult) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al obtener total de habitacion' });
        }

        const totalnumerohabitacion = countResult[0].total;
        const totalPages = Math.ceil(totalnumerohabitacion / limit);

        // consulta para obtener los registros de la página
        const Query = `SELECT * FROM habitaciones ${whereClause} LIMIT ? OFFSET ?`;
        queryParams.push(limit, offset);
        db.query(Query, queryParams, (err, tecnicosResult) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Error al obtener habitacion' });
            }

            // enviar respuesta con los datos y paginación
            res.json({
                totalItems: totalnumerohabitacion,
                totalPages: totalPages,
                currentPage: page,
                limit: limit,
                data: tecnicosResult
            });
        });
    });
});

//Metodo Post 
router.post("/", verifyToken, async (req, res) => {

    const { numero_hab, tipo_hab, estado_hab } = req.body
    const query = ' insert into habitaciones values(null,?,?,?)';
    const values = [numero_hab, tipo_hab, estado_hab];
    db.query(query, values, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Error al insertar habitacion' });

        }

        res.status(201).json({
            message: 'Habitación insertada correctamente',

        })

    })
});

router.put("/:id", verifyToken, async (req, res) => {
    const { id } = req.params;
    const { numero_hab, tipo_hab, estado_hab } = req.body
    const query = 'update habitaciones set numero_hab = ?, tipo_hab = ?, estado_hab = ? where id_habitacion = ?';
    const values = [numero_hab, tipo_hab, estado_hab, id];
    db.query(query, values, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Error al editar habitacion' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Habitacion no encontrada' });
        }
        res.status(201).json({
            message: 'Habitación actualizada correctamente',
        })
    })
});


router.delete('/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    const query = 'delete from habitaciones where id_habitacion = ?';
    const values = [id];
    db.query(query, values, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Error al borrar habitación' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Habitacion no encontrada' });
        }
        res.status(201).json({
            message: 'Habitación eliminada correctamente',
        })
    })
});








module.exports = router;
