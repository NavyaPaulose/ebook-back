// import dotenv
require("dotenv").config();

// import express
const express = require("express");
// socket io
const { Server } = require("socket.io");
// import cors
const cors = require("cors");
const http = require("http");
// import route
const route = require("./routes");

// import connection file
require("./databaseConnectin");

const path = require("path");

// create a server using express()
const eBookServer = express();

// use
eBookServer.use(cors());
eBookServer.use(express.json());
eBookServer.use("/uploads", express.static(path.join(__dirname, "uploads")));

eBookServer.use(route);

// test route (define before listen)
eBookServer.get("/", (req, res) => {
  res.status(200).send("<h1>serverStarted</h1>");
});

// ✅ create HTTP server wrapper
const httpServer = http.createServer(eBookServer);

// ✅ attach Socket.IO to httpServer (not app)
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173", // your Vite frontend
    methods: ["GET", "POST"],
  },
});

// ✅ socket.io events
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("send_message", (data) => {
    io.emit("receive_message", data); // broadcast to all clients
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// port
const PORT = process.env.PORT || 4000;

// ✅ start HTTP + Socket.IO server
httpServer.listen(PORT, () => {
  console.log(`server running sucessfully at port ${PORT}`);
});
