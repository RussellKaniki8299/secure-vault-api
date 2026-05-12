const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const { sendOTP } = require("../utils/mailer");



const createUser = async (req, res) => {

  try {

    const {
      nom,
      prenom,
      email,
      password,
      publicKey
    } = req.body;

    console.log(req.body);
    console.log(publicKey);

    // vérifier email
    const checkSql =
      "SELECT * FROM users WHERE email = ?";

    db.query(
      checkSql,
      [email],

      async (checkErr, checkResult) => {

        if (checkErr) {
          return res.status(500).json(checkErr);
        }

        if (checkResult.length > 0) {

          return res.status(400).json({
            message: "Email déjà utilisé"
          });

        }

        // hash password
        const hashedPassword =
          await bcrypt.hash(password, 10);

        // insertion
        const sql = `
          INSERT INTO users
          (
            nom,
            prenom,
            email,
            password,
            public_key
          )
          VALUES (?, ?, ?, ?, ?)
        `;

        db.query(
          sql,
          [
            nom,
            prenom,
            email,
            hashedPassword,
            publicKey
          ],

          (err, result) => {

            if (err) {

              console.log(err);

              return res.status(500).json(err);

            }

            res.json({
              message: "Compte créé",
              userId: result.insertId
            });

          }
        );

      }
    );

  } catch (error) {

    console.log(error);

    res.status(500).json(error);

  }

}; 


const login = (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(400).json({ message: "Utilisateur introuvable" });
    }

    const user = result[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Mot de passe incorrect" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const expire = Date.now() + 5 * 60 * 1000; // 5 minutes

    // sauvegarder OTP
    db.query(
      "UPDATE users SET otp_code = ?, otp_expire = ? WHERE id = ?",
      [otp, expire, user.id]
    );

    const fullName = `${user.prenom} ${user.nom}`;
    // envoyer email   
    await sendOTP(user.email, otp, fullName);

    res.json({
      message: "OTP envoyé",
      userId: user.id
    });
  });
};


const getUsers = (req, res) => {
  const sql = "SELECT * FROM users";

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result);
  });
};


const getUser = (req, res) => {

  const sql = `
    SELECT
      id,
      nom,
      prenom,
      email,
      avatar,
      public_key
    FROM users
    WHERE id = ?
  `;

  db.query(
    sql,
    [req.params.id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(result[0]);

    }
  );

};


const updateUser = (req, res) => {
  const { nom, prenom, email } = req.body;

  const sql = "UPDATE users SET nom = ?, prenom = ?, email = ? WHERE id = ?";

  db.query(sql, [nom, prenom, email, req.params.id], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "User updated" });
  });
};


const deleteUser = (req, res) => {
  const sql = "DELETE FROM users WHERE id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "User deleted" });
  });
};


// GET PROFILE (JWT)
const getProfile = (req, res) => {
  const userId = req.user.id;

  const sql = "SELECT * FROM users WHERE id = ?";

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result[0]);
  });
};

const verifyOTP = (req, res) => {
  const { userId, code } = req.body;

  const sql = "SELECT * FROM users WHERE id = ?";

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json(err);

    const user = result[0];

    if (!user) return res.status(400).json({ message: "User introuvable" });

    if (user.otp_code !== code.trim()) {
      return res.status(400).json({ message: "Code incorrect" });
      console.log('Probleme ici')
    }

    if (Date.now() > user.otp_expire) {
      return res.status(400).json({ message: "Code expiré" });
    }

 
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token });
  });
};

const updateAvatar = (req, res) => {
  const userId = req.user.id; 

  if (!req.file) {
    return res.status(400).json({ message: "Aucune image envoyée" });
  }

  const avatar = req.file.filename;

  const sql = "UPDATE users SET avatar = ? WHERE id = ?";

  db.query(sql, [avatar, userId], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({
      message: "Avatar mis à jour",
      avatar: avatar
    });
  });
};

const savePublicKey = (req, res) => {

  const userId = req.user.id;

  const { publicKey } = req.body;

  const sql = `
    UPDATE users
    SET public_key = ?
    WHERE id = ?
  `;

  db.query(sql, [publicKey, userId], (err) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json({
      message: "Clé publique sauvegardée"
    });

  });

};

// EXPORT
module.exports = {
  createUser,
  login,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getProfile,
  verifyOTP,
  updateAvatar,
  savePublicKey
};