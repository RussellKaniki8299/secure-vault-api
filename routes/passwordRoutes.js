const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");

const {
  addPassword,
  getPasswords,
  getPasswordById,
  deletePassword
} = require("../controllers/passwordController");

// CREATE
router.post("/", auth, addPassword);

// READ ALL USER PASSWORDS
router.get("/", auth, getPasswords);

// READ ONE
router.get("/:id", auth, getPasswordById);

// DELETE
router.delete("/:id", auth, deletePassword);

module.exports = router;