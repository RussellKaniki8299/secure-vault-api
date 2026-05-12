const db = require("../config/db");
const bcrypt = require("bcryptjs");
const { sendResetCode } = require("../utils/mailer");

const generateCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const forgotPassword = (req, res) => {
  const { email } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(400).json({ message: "Email introuvable" });
    }

    const user = result[0];

    const code = generateCode();
    const expire = Date.now() + 5 * 60 * 1000; // 5 minutes

    db.query(
      "INSERT INTO password_resets (user_id, code, expire_at) VALUES (?, ?, ?)",
      [user.id, code, expire],
      async (err) => {
        if (err) return res.status(500).json(err);

        try {
          
          const fullName = `${user.prenom} ${user.nom}`;

          await sendResetCode(user.email, code, fullName, user.email);

          res.json({ message: "Code envoyé par email" });
        } catch (error) {
          console.log(error);
          res.status(500).json({ message: "Erreur envoi email" });
        }
      }
    );
  });
};



const verifyResetCode = (req, res) => {
  const { email, code } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(400).json({ message: "Utilisateur introuvable" });
    }

    const user = result[0];

    db.query(
      "SELECT * FROM password_resets WHERE user_id = ? AND code = ? AND status = 1 ORDER BY id DESC LIMIT 1",
      [user.id, code],
      (err, rows) => {
        if (err) return res.status(500).json(err);

        const record = rows[0];

        if (!record) {
          return res.status(400).json({ message: "Code invalide" });
        }

        if (Date.now() > record.expire_at) {
          return res.status(400).json({ message: "Code expiré" });
        }

        res.json({ message: "Code valide" });
      }
    );
  });
};


const resetPassword = async (req, res) => {
  const { email, code, newPassword } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(400).json({ message: "Utilisateur introuvable" });
    }

    const user = result[0];

    db.query(
      "SELECT * FROM password_resets WHERE user_id = ? AND code = ? AND status = 1 ORDER BY id DESC LIMIT 1",
      [user.id, code],
      async (err, rows) => {
        if (err) return res.status(500).json(err);

        const record = rows[0];

        if (!record) {
          return res.status(400).json({ message: "Code invalide" });
        }

        if (Date.now() > record.expire_at) {
          return res.status(400).json({ message: "Code expiré" });
        }

        try {
          const hashedPassword = await bcrypt.hash(newPassword, 10);

          db.query(
            "UPDATE users SET password = ? WHERE id = ?",
            [hashedPassword, user.id]
          );

          db.query(
            "UPDATE password_resets SET status = 0 WHERE id = ?",
            [record.id]
          );

          res.json({ message: "Mot de passe réinitialisé avec succès" });

        } catch (error) {
          res.status(500).json({ message: "Erreur serveur" });
        }
      }
    );
  });
};


module.exports = {
  forgotPassword,
  verifyResetCode,
  resetPassword
};