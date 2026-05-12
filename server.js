const express = require("express");
const cors = require("cors");
const exphbs = require("express-handlebars");
const path = require("path");

const http = require("http");
const { Server } = require("socket.io");

require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 3000;


// =====================================================
// MIDDLEWARES
// =====================================================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "DELETE", "PUT"],
  })
);

app.use("/avatars", express.static("public/avatars"));


// =====================================================
// HANDLEBARS
// =====================================================

app.engine(
  "handlebars",
  exphbs.engine({ defaultLayout: false })
);

app.set("view engine", "handlebars");

app.set("views", path.join(__dirname, "views"));


// =====================================================
// ROUTES
// =====================================================

app.use("/api/users", require("./routes/userRoutes"));

app.use("/api/passwords", require("./routes/passwordRoutes"));

app.use("/api/users", require("./routes/passwordResetRoutes"));

app.use("/api/chat", require("./routes/chatRoutes"));


// =====================================================
// SOCKET SERVER
// =====================================================

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});


// =====================================================
// USERS CONNECTÉS
// =====================================================

const onlineUsers = {};



app.set("io", io);
app.set("onlineUsers", onlineUsers);


// =====================================================
// SOCKET LOGIC
// =====================================================

io.on("connection", (socket) => {

  console.log("User connected :", socket.id);


  // REGISTER USER
  socket.on("register", (userId) => {

    onlineUsers[String(userId)] = socket.id;

    console.log("onlineUsers :", onlineUsers);

  });


  // DISCONNECT
  socket.on("disconnect", () => {

    console.log("User disconnected");

    for (const userId in onlineUsers) {

      if (onlineUsers[userId] === socket.id) {

        delete onlineUsers[userId];

      }

    }

  });

});


// =====================================================
// START SERVER
// =====================================================

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});