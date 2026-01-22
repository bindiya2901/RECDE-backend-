const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

// ✅ Express CORS
app.use(cors({
  origin: "https://recde-frontend.vercel.app",
  credentials: true
}));
app.use(express.json());

// ✅ Health route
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

// ✅ Socket.IO (Render-safe)
const io = new Server(server, {
  cors: {
    origin: "https://recde-frontend.vercel.app",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ["websocket", "polling"]
});

io.on("connection", socket => {
  console.log("🟢 User connected:", socket.id);

  socket.on("join-document", docId => {
    socket.join(docId);
  });

  socket.on("send-changes", ({ docId, content }) => {
    socket.to(docId).emit("receive-changes", content);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
