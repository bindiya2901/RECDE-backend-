const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
const Document = require("./models/Document");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

mongoose.connect("mongodb://127.0.0.1:27017/recde")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log(err));

io.on("connection", socket => {

  socket.on("join-document", async docId => {
    socket.join(docId);

    let document = await Document.findById(docId);
    if (!document) {
      document = await Document.create({ _id: docId });
    }

    socket.emit("load-document", document.content);
  });

  socket.on("send-changes", async ({ docId, content }) => {
    socket.to(docId).emit("receive-changes", content);
    await Document.findByIdAndUpdate(docId, { content });
  });

});