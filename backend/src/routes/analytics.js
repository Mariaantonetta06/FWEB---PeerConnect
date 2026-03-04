const express = require("express");
const requireAuth = require("../middleware/auth");
const Session = require("../models/Session");

const router = express.Router();

function csvEscape(v) {
  const s = String(v ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

// GET /api/analytics/summary
router.get("/summary", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const sessions = await Session.find({ userId });

    const total = sessions.length;
    const upcoming = sessions.filter((s) => s.status === "upcoming").length;
    const completed = sessions.filter((s) => s.status === "completed").length;

    const topicCount = new Map();
    const peerCount = new Map();

    for (const s of sessions) {
      const t = (s.topic || "").trim() || "Unknown";
      const p = (s.peerName || "").trim() || "Unknown";
      topicCount.set(t, (topicCount.get(t) || 0) + 1);
      peerCount.set(p, (peerCount.get(p) || 0) + 1);
    }

    const topTopics = [...topicCount.entries()]
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topPeers = [...peerCount.entries()]
      .map(([peerName, count]) => ({ peerName, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return res.json({
      ok: true,
      summary: { total, upcoming, completed, topTopics, topPeers },
    });
  } catch (e) {
    next(e);
  }
});

// ✅ GET /api/analytics/insights
router.get("/insights", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const sessions = await Session.find({ userId }).sort({ createdAt: -1 });

    const total = sessions.length;
    const upcoming = sessions.filter((s) => s.status === "upcoming").length;
    const completed = sessions.filter((s) => s.status === "completed").length;

    const topicCount = new Map();
    const peerCount = new Map();

    for (const s of sessions) {
      const t = (s.topic || "").trim();
      const p = (s.peerName || "").trim();
      if (t) topicCount.set(t, (topicCount.get(t) || 0) + 1);
      if (p) peerCount.set(p, (peerCount.get(p) || 0) + 1);
    }

    const topTopic = [...topicCount.entries()].sort((a, b) => b[1] - a[1])[0];
    const topPeer = [...peerCount.entries()].sort((a, b) => b[1] - a[1])[0];

    const insights = [];

    if (total === 0) {
      insights.push("Book your first session to generate insights and track progress.");
      insights.push("Tip: try searching by module/topic in Dashboard to find peers faster.");
      return res.json({ ok: true, insights });
    }

    if (upcoming > 0) {
      insights.push(`You have ${upcoming} upcoming session(s). Consider completing them to increase your progress stats.`);
    } else {
      insights.push("No upcoming sessions — book one to keep your learning streak going.");
    }

    if (topTopic) {
      insights.push(`Your most requested topic is "${topTopic[0]}" (${topTopic[1]} time(s)). Consider scheduling advanced help on it.`);
    }

    if (topPeer) {
      insights.push(`You learn most with ${topPeer[0]} (${topPeer[1]} session(s)). Consider booking a follow-up session.`);
    }

    if (completed >= 3) {
      insights.push("Nice! You have 3+ completed sessions — export CSV for your reflection/logbook.");
    }

    return res.json({ ok: true, insights: insights.slice(0, 4) });
  } catch (e) {
    next(e);
  }
});

// GET /api/analytics/export.csv
router.get("/export.csv", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const sessions = await Session.find({ userId }).sort({ createdAt: -1 });

    const lines = [];
    lines.push(["peerName", "topic", "when", "status", "createdAt"].join(","));

    for (const s of sessions) {
      lines.push(
        [
          csvEscape(s.peerName),
          csvEscape(s.topic),
          csvEscape(s.when),
          csvEscape(s.status),
          csvEscape(s.createdAt ? new Date(s.createdAt).toISOString() : ""),
        ].join(",")
      );
    }

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="peerconnect_analytics.csv"');
    return res.send(lines.join("\n"));
  } catch (e) {
    next(e);
  }
});

module.exports = router;
