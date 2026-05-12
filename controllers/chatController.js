const db = require("../config/db");


const sendMessage = (req, res) => {

  const sender_id = req.user.id;

  const {
    receiver_id,
    message_sender,
    message_receiver
  } = req.body;

  if (
    !receiver_id ||
    !message_sender ||
    !message_receiver
  ) {
    return res.status(400).json({
      message: "Données manquantes",
    });
  }

  const sql = `
    INSERT INTO messages (
      sender_id,
      receiver_id,
      message_sender,
      message_receiver
    )
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      sender_id,
      receiver_id,
      message_sender,
      message_receiver
    ],
    (err, result) => {

      if (err) {
        console.log(err);
        return res.status(500).json({
          message: "Erreur serveur",
        });
      }


      const io = req.app.get("io");
      const onlineUsers = req.app.get("onlineUsers");

      const receiverSocket =
        onlineUsers[receiver_id];

      const messageData = {
        id: result.insertId,
        sender_id,
        receiver_id,
        message: message_receiver,
        created_at: new Date(),
      };

      // envoyer seulement si user est en ligne
      if (receiverSocket) {
        io.to(receiverSocket).emit(
          "receive_message",
          messageData
        );
      }

      res.status(201).json({
        message: "Message envoyé",
        data: messageData,
      });

    }
  );
};



const getMessagesWithUser = (req, res) => {

  const myId = req.user.id;
  const otherUserId = req.params.userId;

  const sql = `
    SELECT
      id,
      sender_id,
      receiver_id,
      created_at,

      CASE
        WHEN sender_id = ?
        THEN message_sender
        ELSE message_receiver
      END AS message

    FROM messages

    WHERE
      (sender_id = ? AND receiver_id = ?)
      OR
      (sender_id = ? AND receiver_id = ?)

    ORDER BY created_at ASC
  `;

  db.query(
    sql,
    [
      myId,
      myId,
      otherUserId,
      otherUserId,
      myId
    ],
    (err, result) => {

      if (err) {
        console.log(err);
        return res.status(500).json({
          message: "Erreur serveur",
        });
      }

      res.json(result);

    }
  );
};


module.exports = {
  sendMessage,
  getMessagesWithUser,
};