const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth");

const {
  sendMessage,
  getMessagesWithUser,
} = require("../controllers/chatController");

// envoyer message
router.post("/send", authMiddleware, sendMessage);

// récupérer messages avec un user
router.get("/messages/:userId", authMiddleware, getMessagesWithUser);

module.exports = router;