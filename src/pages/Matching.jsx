import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav.jsx";
import { api } from "../utils/api";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIME_SLOTS = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"
];

function splitWhen(whenStr) {
  // expects "Monday, 2:00 PM"
  const raw = String(whenStr || "");
  if (!raw.includes(",")) return { day: "", time: "" };

  const [d, ...rest] = raw.split(",");
  const day = (d || "").trim();
  const time = rest.join(",").trim(); // handles extra commas safely (rare)
  return { day, time };
}

export default function Matching() {
  const nav = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("upcoming");

  // edit state (inline edit inside the same card)
  const [editingId, setEditingId] = useState(null);
  const [editTopic, setEditTopic] = useState("");

  // ✅ replace manual editWhen with chosen day+time
  const [editDay, setEditDay] = useState("");
  const [editTime, setEditTime] = useState("");

  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await api.get("/api/sessions");
      setSessions(res.sessions || []);
    } catch (e) {
      setErr(e.message || "Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (filter === "all") return sessions;
    return sessions.filter((s) => s.status === filter);
  }, [sessions, filter]);

  const markCompleted = async (id) => {
    if (!confirm("Mark this session as completed?")) return;

    try {
      await api.patch(`/api/sessions/${id}`, { status: "completed" });
      await load();
      alert("✅ Session marked as completed!");
    } catch (e) {
      alert(e.message || "Failed to update session");
    }
  };

  const startEdit = (s) => {
    setEditingId(s._id);
    setEditTopic(s.topic || "");

    const { day, time } = splitWhen(s.when);
    // only set if it matches our options; otherwise leave blank so user picks
    setEditDay(DAYS_OF_WEEK.includes(day) ? day : "");
    setEditTime(TIME_SLOTS.includes(time) ? time : "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTopic("");
    setEditDay("");
    setEditTime("");
    setSavingEdit(false);
  };

  const saveEdit = async (id) => {
    if (!editTopic.trim()) {
      alert("Please fill in Topic.");
      return;
    }
    if (!editDay || !editTime) {
      alert("Please select both Day and Time.");
      return;
    }

    const when = `${editDay}, ${editTime}`;

    setSavingEdit(true);
    try {
      // keep your existing backend route
      await api.patch(`/api/sessions/${id}/details`, {
        topic: editTopic.trim(),
        when,
      });
      await load();
      cancelEdit();
      alert("✅ Session updated!");
    } catch (e) {
      alert(e.message || "Failed to update session details");
    } finally {
      setSavingEdit(false);
    }
  };

  const deleteSession = async (id) => {
    if (!confirm("Delete this session?")) return;

    setDeletingId(id);
    try {
      await api.del(`/api/sessions/${id}`);
      await load();
      alert("🗑️ Session deleted!");
    } catch (e) {
      alert(e.message || "Failed to delete session");
    } finally {
      setDeletingId(null);
    }
  };

  const resetDemo = async () => {
    if (!confirm("⚠️ Reset demo? This will delete all your sessions.")) return;

    try {
      await api.post("/api/sessions/reset", {});
      await load();
      alert("✅ Demo reset successfully!");
    } catch (e) {
      alert(e.message || "Reset failed");
    }
  };

  const stats = useMemo(() => {
    const upcoming = sessions.filter((s) => s.status === "upcoming").length;
    const completed = sessions.filter((s) => s.status === "completed").length;
    const cancelled = sessions.filter((s) => s.status === "cancelled").length;
    return { total: sessions.length, upcoming, completed, cancelled };
  }, [sessions]);

  return (
    <div className="page">
      <div className="phone">
        <div className="headerPurple">
          <div className="dashTopRow">
            <button className="hamburger" onClick={() => nav("/dashboard")}>
              ←
            </button>
            <div className="brandTitle">My Sessions</div>
            <button
              className="pillBtn ghost"
              onClick={resetDemo}
              style={{ fontSize: "12px", padding: "8px 12px" }}
            >
              Reset
            </button>
          </div>

          <div style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
            <button
              className={`pillBtn ${filter === "upcoming" ? "" : "ghost"}`}
              style={{
                fontWeight: "800",
                opacity: filter === "upcoming" ? 1 : 0.85,
                background: filter === "upcoming" ? "white" : "rgba(255, 255, 255, 0.2)",
                color: filter === "upcoming" ? "var(--primary)" : "white",
                border: filter === "upcoming" ? "none" : "1px solid rgba(255, 255, 255, 0.3)",
                boxShadow: filter === "upcoming" ? "0 2px 8px rgba(0,0,0,0.15)" : "none",
              }}
              onClick={() => setFilter("upcoming")}
            >
              Upcoming ({stats.upcoming})
            </button>

            <button
              className={`pillBtn ${filter === "completed" ? "" : "ghost"}`}
              style={{
                fontWeight: "800",
                opacity: filter === "completed" ? 1 : 0.85,
                background: filter === "completed" ? "white" : "rgba(255, 255, 255, 0.2)",
                color: filter === "completed" ? "var(--primary)" : "white",
                border: filter === "completed" ? "none" : "1px solid rgba(255, 255, 255, 0.3)",
                boxShadow: filter === "completed" ? "0 2px 8px rgba(0,0,0,0.15)" : "none",
              }}
              onClick={() => setFilter("completed")}
            >
              Completed ({stats.completed})
            </button>

            <button
              className={`pillBtn ${filter === "all" ? "" : "ghost"}`}
              style={{
                fontWeight: "800",
                opacity: filter === "all" ? 1 : 0.85,
                background: filter === "all" ? "white" : "rgba(255, 255, 255, 0.2)",
                color: filter === "all" ? "var(--primary)" : "white",
                border: filter === "all" ? "none" : "1px solid rgba(255, 255, 255, 0.3)",
                boxShadow: filter === "all" ? "0 2px 8px rgba(0,0,0,0.15)" : "none",
              }}
              onClick={() => setFilter("all")}
            >
              All ({stats.total})
            </button>
          </div>
        </div>

        <div className="content">
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div className="h2" style={{ margin: 0 }}>
                📅 {filter.charAt(0).toUpperCase() + filter.slice(1)} Sessions
              </div>
              <button className="pillBtn ghost" onClick={load}>
                🔄 Refresh
              </button>
            </div>

            <div className="sessionList" style={{ marginBottom: "24px" }}>
              <div className="sessionRow">
                <div>
                  <div className="sessionName">Total Sessions</div>
                  <div className="sessionMeta">All time</div>
                </div>
                <div style={{ fontSize: "20px", fontWeight: 900, color: "var(--primary)" }}>{stats.total}</div>
              </div>
            </div>

            {loading ? (
              <>
                <div className="skeleton" style={{ height: "80px", marginBottom: "12px" }} />
                <div className="skeleton" style={{ height: "80px", marginBottom: "12px" }} />
                <div className="skeleton" style={{ height: "80px" }} />
              </>
            ) : err ? (
              <div className="hintBox">
                <div className="hintText text-danger">{err}</div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="hintBox">
                <div className="hintTitle">📭 No sessions found</div>
                <div className="hintText">
                  {filter === "upcoming" && "You don't have any upcoming sessions. Book one to get started!"}
                  {filter === "completed" && "You haven't completed any sessions yet. Keep learning!"}
                  {filter === "all" && "You don't have any sessions yet. Explore peers and schedule your first session!"}
                </div>
                <button className="primaryBtn" onClick={() => nav("/dashboard")} style={{ marginTop: "16px" }}>
                  Find Peers
                </button>
              </div>
            ) : (
              <div className="sessionList">
                {filtered.map((s) => {
                  const isEditing = editingId === s._id;

                  return (
                    <div
                      key={s._id}
                      className="sessionRow"
                      style={{ flexDirection: "column", alignItems: "flex-start", gap: "12px" }}
                    >
                      <div style={{ width: "100%" }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            marginBottom: "8px",
                          }}
                        >
                          <div>
                            <div className="sessionName">{s.peerName}</div>

                            {!isEditing ? (
                              <div className="sessionMeta">{s.topic}</div>
                            ) : (
                              <div style={{ display: "grid", gap: "8px", marginTop: "6px" }}>
                                <input
                                  value={editTopic}
                                  onChange={(e) => setEditTopic(e.target.value)}
                                  placeholder="Topic"
                                  style={{
                                    width: "100%",
                                    padding: "10px 12px",
                                    borderRadius: "12px",
                                    border: "1px solid rgba(0,0,0,0.12)",
                                    outline: "none",
                                  }}
                                />

                                {/* ✅ Day picker (only in Edit mode) */}
                                <div style={{ marginTop: "6px" }}>
                                  <div className="sessionMeta" style={{ marginBottom: "8px" }}>
                                    Select Day
                                  </div>
                                  <div
                                    style={{
                                      display: "grid",
                                      gridTemplateColumns: "repeat(2, 1fr)",
                                      gap: "8px",
                                    }}
                                  >
                                    {DAYS_OF_WEEK.map((day) => (
                                      <button
                                        key={day}
                                        type="button"
                                        className={`slotBtn ${editDay === day ? "active" : ""}`}
                                        onClick={() => setEditDay(day)}
                                      >
                                        {day.slice(0, 3)}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                {/* ✅ Time picker (only in Edit mode) */}
                                <div style={{ marginTop: "6px" }}>
                                  <div className="sessionMeta" style={{ marginBottom: "8px" }}>
                                    Select Time
                                  </div>
                                  <div
                                    style={{
                                      display: "grid",
                                      gridTemplateColumns: "repeat(3, 1fr)",
                                      gap: "8px",
                                    }}
                                  >
                                    {TIME_SLOTS.map((time) => (
                                      <button
                                        key={time}
                                        type="button"
                                        className={`slotBtn ${editTime === time ? "active" : ""}`}
                                        onClick={() => setEditTime(time)}
                                      >
                                        {time}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                {/* show the chosen result (text only, no layout changes) */}
                                {(editDay || editTime) && (
                                  <div className="sessionMeta" style={{ marginTop: "6px" }}>
                                    Selected: {editDay || "—"}, {editTime || "—"}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          <div
                            style={{
                              padding: "4px 12px",
                              borderRadius: "12px",
                              fontSize: "12px",
                              fontWeight: 800,
                              background:
                                s.status === "completed"
                                  ? "rgba(16, 185, 129, 0.1)"
                                  : s.status === "upcoming"
                                  ? "rgba(245, 158, 11, 0.1)"
                                  : "rgba(239, 68, 68, 0.1)",
                              color:
                                s.status === "completed"
                                  ? "var(--secondary)"
                                  : s.status === "upcoming"
                                  ? "var(--warning)"
                                  : "var(--danger)",
                            }}
                          >
                            {s.status.toUpperCase()}
                          </div>
                        </div>

                        {/* ✅ show when normally; during edit show nothing here (same as before) */}
                        <div className="sessionMeta">{isEditing ? "" : s.when}</div>
                      </div>

                      {/* actions */}
                      <div style={{ width: "100%" }}>
                        {!isEditing ? (
                          <div style={{ display: "flex", gap: "8px" }}>
                            {s.status === "upcoming" && (
                              <>
                                <button className="pillBtn" style={{ flex: 1 }} onClick={() => startEdit(s)}>
                                  ✏️ Edit
                                </button>

                                <button
                                  className="pillBtn ghost"
                                  style={{ flex: 1 }}
                                  onClick={() => deleteSession(s._id)}
                                  disabled={deletingId === s._id}
                                >
                                  {deletingId === s._id ? "Deleting..." : "🗑️ Delete"}
                                </button>
                              </>
                            )}

                            {s.status !== "upcoming" && (
                              <button
                                className="pillBtn ghost"
                                style={{ flex: 1 }}
                                onClick={() => deleteSession(s._id)}
                                disabled={deletingId === s._id}
                              >
                                {deletingId === s._id ? "Deleting..." : "🗑️ Delete"}
                              </button>
                            )}
                          </div>
                        ) : (
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              className="primaryBtn"
                              style={{ flex: 1 }}
                              onClick={() => saveEdit(s._id)}
                              disabled={savingEdit || !editTopic.trim() || !editDay || !editTime}
                            >
                              {savingEdit ? "Saving..." : "Save"}
                            </button>
                            <button className="pillBtn ghost" style={{ flex: 1 }} onClick={cancelEdit} disabled={savingEdit}>
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>

                      {/* existing buttons you already had */}
                      {s.status === "upcoming" && !isEditing && (
                        <div style={{ width: "100%", display: "flex", gap: "8px" }}>
                          <button className="pillBtn" style={{ flex: 1 }} onClick={() => markCompleted(s._id)}>
                            ✓ Mark Complete
                          </button>
                          <button className="pillBtn ghost" style={{ flex: 1 }} onClick={() => nav(`/chat/${s.peerId}`)}>
                            💬 Chat
                          </button>
                        </div>
                      )}

                      {s.status === "completed" && !isEditing && (
                        <div style={{ width: "100%" }}>
                          <button className="pillBtn ghost" style={{ width: "100%" }} onClick={() => nav(`/schedule/${s.peerId}`)}>
                            🔄 Book Again
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="tagBtn" style={{ marginTop: "24px" }}>
              [CIT2C20 – FULL STACK WEB DEVELOPMENT]
            </div>
          </div>
        </div>

        <BottomNav />
      </div>
    </div>
  );
}
