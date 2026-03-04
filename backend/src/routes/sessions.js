const express = require("express");
const mongoose = require("mongoose");
const Session = require("../models/Session");
const Peer = require("../models/Peer");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// list sessions for logged-in user
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const sessions = await Session.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    return res.json({ ok: true, sessions });
  } catch (e) {
    next(e);
  }
});

// create session request
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { peerId, topic, when } = req.body || {};
    if (!peerId || !topic || !when) return res.status(400).json({ ok: false, message: "Missing fields" });

    if (!mongoose.Types.ObjectId.isValid(peerId)) {
      return res.status(400).json({ ok: false, message: "Invalid peerId" });
    }

    const peer = await Peer.findById(peerId);
    if (!peer) return res.status(404).json({ ok: false, message: "Peer not found" });

    const session = await Session.create({
      userId: req.user.userId,
      peerId,
      peerName: peer.name,
      topic: topic.trim(),
      when: when.trim(),
      status: "upcoming",
    });

    return res.status(201).json({ ok: true, session });
  } catch (e) {
    next(e);
  }
});

// update status ONLY (existing behavior)
router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!status) return res.status(400).json({ ok: false, message: "Missing status" });

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ ok: false, message: "Invalid session id" });
    }

    const updated = await Session.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { status },
      { new: true }
    );

    if (!updated) return res.status(404).json({ ok: false, message: "Session not found" });

    return res.json({ ok: true, session: updated });
  } catch (e) {
    next(e);
  }
});

// ✅ NEW: update editable session details (topic/when)
router.patch("/:id/details", requireAuth, async (req, res, next) => {
  try {
    const { topic, when } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ ok: false, message: "Invalid session id" });
    }

    const updates = {};
    if (typeof topic === "string") updates.topic = topic.trim();
    if (typeof when === "string") updates.when = when.trim();

    if (!updates.topic && !updates.when) {
      return res.status(400).json({ ok: false, message: "Nothing to update" });
    }

    const updated = await Session.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      updates,
      { new: true }
    );

    if (!updated) return res.status(404).json({ ok: false, message: "Session not found" });

    return res.json({ ok: true, session: updated });
  } catch (e) {
    next(e);
  }
});

// ✅ NEW: delete a session
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ ok: false, message: "Invalid session id" });
    }

    const deleted = await Session.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    if (!deleted) return res.status(404).json({ ok: false, message: "Session not found" });

    return res.json({ ok: true, message: "Session deleted" });
  } catch (e) {
    next(e);
  }
});

// ✅ demo reset (support BOTH POST and DELETE so your frontend won’t break)
router.post("/reset", requireAuth, async (req, res, next) => {
  try {
    await Session.deleteMany({ userId: req.user.userId });
    return res.json({ ok: true, message: "Sessions reset" });
  } catch (e) {
    next(e);
  }
});

router.delete("/reset", requireAuth, async (req, res, next) => {
  try {
    await Session.deleteMany({ userId: req.user.userId });
    return res.json({ ok: true, message: "Sessions reset" });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
