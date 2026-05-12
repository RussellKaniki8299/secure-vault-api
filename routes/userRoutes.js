const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth");
const upload = require("../middleware/upload");


const {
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
} = require("../controllers/userController");





// AUTH
router.post("/create", createUser);
router.post("/login", login);
router.post("/verify-otp", verifyOTP);

// USERS
router.get("/", getUsers); // tous les users

router.get("/profile", authMiddleware, getProfile); // JWT

router.get("/:id", getUser);

router.put("/avatar", authMiddleware, upload.single("avatar"), updateAvatar);

router.put("/:id", updateUser);

router.delete("/:id", deleteUser);

router.post(
  "/save-public-key",
  authMiddleware,
  savePublicKey
);


module.exports = router;