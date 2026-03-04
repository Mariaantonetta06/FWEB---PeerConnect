const express = require("express");
const mongoose = require("mongoose");
const Peer = require("../models/Peer");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// GET /api/peers?q=...
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();

    let peers = [];
    if (!q) {
      peers = await Peer.find({}).sort({ rating: -1, name: 1 });
    } else {
      const rx = new RegExp(q, "i");
      peers = await Peer.find({
        $or: [
          { name: rx },
          { topic: rx },
          { module: rx },
          { track: rx },
          { year: rx },
          { skills: rx },
        ],
      }).sort({ rating: -1, name: 1 });
    }

    return res.json({ ok: true, peers });
  } catch (e) {
    next(e);
  }
});

// GET /api/peers/:id
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, message: "Invalid peer id" });
    }

    const peer = await Peer.findById(id);
    if (!peer) return res.status(404).json({ ok: false, message: "Peer not found" });

    return res.json({ ok: true, peer });
  } catch (e) {
    next(e);
  }
});

// POST /api/peers/seed
router.post("/seed", requireAuth, async (req, res, next) => {
  try {
    const arr = Array.isArray(req.body) ? req.body : [];
    if (!arr.length) return res.status(400).json({ ok: false, message: "No peers to seed" });

    await Peer.deleteMany({});
    const inserted = await Peer.insertMany(arr);

    return res.json({ ok: true, count: inserted.length });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
