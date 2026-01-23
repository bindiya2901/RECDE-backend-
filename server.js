const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

// ✅ Express CORS
app.use(cors({
  origin: "https://recde-frontend.vercel.app"
}));
app.use(express.json());

// ✅ Health check
app.get("/health", (req, res) => {
  res.json({ status: "Backend working ✅" });
});

// ✅ MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => {
    console.error("❌ MongoDB Error:", err.message);
    process.exit(1);
  });

// 🔥 SOCKET.IO — RENDER SAFE (NO POLLING AT ALL)
const io = new Server(server, {
  path: "/socket.io",
  cors: {
    origin: "https://recde-frontend.vercel.app"
  },
  transports: ["websocket"],   // 🔥 only websocket
  allowUpgrades: false         // 🔥 prevent polling fallback
});

io.on("connection", socket => {
  console.log("🟢 User connected:", socket.id);

  socket.on("join-document", docId => {
    socket.join(docId);
  });

  socket.on("send-changes", ({ docId, content }) => {
    // forward received changes to other clients in the same document room
    socket.to(docId).emit("receive-changes", content);
  });

  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server listening on port ${PORT}`);
});
