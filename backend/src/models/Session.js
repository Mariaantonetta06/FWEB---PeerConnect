const mongoose = require("mongoose");

const SessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    peerId: { type: mongoose.Schema.Types.ObjectId, ref: "Peer", required: true },
    peerName: { type: String, required: true },
    topic: { type: String, required: true },
    when: { type: String, required: true },
    status: { type: String, enum: ["upcoming", "completed", "cancelled"], default: "upcoming" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Session", SessionSchema);
