const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./src/routes/auth");
const peerRoutes = require("./src/routes/peers");
const sessionRoutes = require("./src/routes/sessions");
const analyticsRoutes = require("./src/routes/analytics");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ ok: true, message: "PeerConnect backend running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/peers", peerRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/analytics", analyticsRoutes);

// error handler (keeps server from crashing)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ ok: false, message: "Server error" });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
    });
  })
  .catch((e) => {
    console.error("MongoDB connection failed:", e.message);
    process.exit(1);
  });
