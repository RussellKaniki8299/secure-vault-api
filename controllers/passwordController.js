const db = require("../config/db");



const addPassword = (req, res) => {
  const userId = req.user.id;
  const { site, username, password } = req.body;

  const sql = `
    INSERT INTO passwords (user_id, site, username, password)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [userId, site, username, password], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({
      message: "Mot de passe ajouté avec succès",
      id: result.insertId,
      success: true,
    });
  });
};



const getPasswords = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT id, site, username, password, created_at
    FROM passwords
    WHERE user_id = ?
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result);
  });
};



const getPasswordById = (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;

  const sql = `
    SELECT id, site, username, password
    FROM passwords
    WHERE id = ? AND user_id = ?
  `;

  db.query(sql, [id, userId], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(result[0]);
  });
};


const deletePassword = (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;

  const sql = `
    DELETE FROM passwords
    WHERE id = ? AND user_id = ?
  `;

  db.query(sql, [id, userId], (err) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Password deleted" });
  });
};


// EXPORT
module.exports = {
  addPassword,
  getPasswords,
  getPasswordById,
  deletePassword
};