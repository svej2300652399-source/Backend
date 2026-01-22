const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const { generateToken } = require("../utils/auth");
const db = require("../db");

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.query(
    'select * from medicos where cedula_med = ?',[username],async (err, result) => {
      if (err) throw err;
      if (result.length == 0) {
        return res.status(401).json({ message: "Credenciales incorrectas" });
      }
      const user = result[0];
      const isPasswordValid = await bcrypt.compare(password,user.clave_med);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Credenciales incorrectas" });
      }
      console.log(user.id_medico + " - " + user.cedula_med)
      const token = generateToken({id: user.id_medico ,username: user.cedula_med});
      res.json({ message: "Logeo exitoso", token });
    }
  );
});

module.exports = router;
