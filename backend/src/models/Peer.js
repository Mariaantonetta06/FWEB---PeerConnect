const mongoose = require("mongoose");

const PeerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    year: { type: String, required: true },
    module: { type: String, required: true },
    track: { type: String, required: true },
    topic: { type: String, required: true },
    skills: { type: [String], default: [] },
    rating: { type: Number, default: 0 },
    about: { type: String, default: "" },
    availability: { type: Object, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Peer", PeerSchema);
