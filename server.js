const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

// middleware
app.use(cors());
app.use(express.json());

// ✅ health check (VERY IMPORTANT)
app.get("/health", (req, res) => {
  res.json({ status: "Backend working ✅" });
});

// ✅ socket.io (production-safe)
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// ✅ MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => {
    console.error("❌ MongoDB Error:", err.message);
    process.exit(1); // this is why app exits early
  });

// ✅ socket logic
io.on("connection", socket => {
  console.log("🟢 User connected:", socket.id);

  socket.on("join-document", docId => {
    socket.join(docId);
  });

  socket.on("send-changes", ({ docId, content }) => {
    socket.to(docId).emit("receive-changes", content);
  });
});

// ✅ Render-compatible port
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
