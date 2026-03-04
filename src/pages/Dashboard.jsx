import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav.jsx";
import { api } from "../utils/api";
import { getCurrentUser, logoutUser, getToken } from "../utils/storage";

function ProgressBar({ label, value, max, color = "primary" }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  
  return (
    <div className="barItem">
      <div className="barLabel">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="barTrack">
        <div className="barFill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function InsightItem({ text, icon = "💡" }) {
  return (
    <div className="sessionRow" style={{ alignItems: 'flex-start' }}>
      <div style={{ fontSize: '20px', marginRight: '8px' }}>{icon}</div>
      <div className="sessionName" style={{ flex: 1, lineHeight: 1.5 }}>{text}</div>
    </div>
  );
}

export default function Dashboard() {
  const nav = useNavigate();
  const user = getCurrentUser();

  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [peers, setPeers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [insights, setInsights] = useState([]);

  const [loadingPeers, setLoadingPeers] = useState(true);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingInsights, setLoadingInsights] = useState(true);

  const [errPeers, setErrPeers] = useState("");
  const [errSessions, setErrSessions] = useState("");
  const [errSummary, setErrSummary] = useState("");
  const [errInsights, setErrInsights] = useState("");

  const handleLogout = () => {
    if (confirm("Are you sure you want to logout?")) {
      logoutUser();
      nav("/login");
    }
  };

  const loadPeers = async (q) => {
    setLoadingPeers(true);
    setErrPeers("");
    try {
      const url = q ? `/api/peers?q=${encodeURIComponent(q)}` : "/api/peers";
      const res = await api.get(url);
      setPeers(res.peers || []);
    } catch (e) {
      setErrPeers(e.message || "Failed to load peers");
    } finally {
      setLoadingPeers(false);
    }
  };

  const loadSessions = async () => {
    setLoadingSessions(true);
    setErrSessions("");
    try {
      const res = await api.get("/api/sessions");
      setSessions(res.sessions || []);
    } catch (e) {
      setErrSessions(e.message || "Failed to load sessions");
    } finally {
      setLoadingSessions(false);
    }
  };

  const loadSummary = async () => {
    setLoadingSummary(true);
    setErrSummary("");
    try {
      const res = await api.get("/api/analytics/summary");
      setSummary(res.summary || null);
    } catch (e) {
      setErrSummary(e.message || "Failed to load analytics");
    } finally {
      setLoadingSummary(false);
    }
  };

  const loadInsights = async () => {
    setLoadingInsights(true);
    setErrInsights("");
    try {
      const res = await api.get("/api/analytics/insights");
      setInsights(res.insights || []);
    } catch (e) {
      setErrInsights(e.message || "Failed to load insights");
    } finally {
      setLoadingInsights(false);
    }
  };

  const refreshAll = async () => {
    await Promise.all([loadPeers(query.trim()), loadSessions(), loadSummary(), loadInsights()]);
  };

  const exportCsv = () => {
    const token = getToken();
    if (!token) {
      alert("Missing token. Please login again.");
      return;
    }
    fetch("http://localhost:5000/api/analytics/export.csv", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error("Export failed");
        return r.blob();
      })
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "peerconnect_analytics.csv";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        alert("✅ CSV exported successfully!");
      })
      .catch(() => alert("❌ Export failed. Please try again."));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPeers(query.trim());
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  useEffect(() => {
    loadSessions();
    loadSummary();
    loadInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onFocus = () => {
      loadSessions();
      loadSummary();
      loadInsights();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const top3Peers = useMemo(() => peers.slice(0, 3), [peers]);

  const upcoming3 = useMemo(() => {
    const upcoming = sessions.filter((s) => s.status === "upcoming");
    return upcoming.slice(0, 3);
  }, [sessions]);

  const maxTopicCount = useMemo(() => {
    const arr = summary?.topTopics || [];
    return arr.reduce((m, x) => Math.max(m, x.count || 0), 0);
  }, [summary]);

  const maxPeerCount = useMemo(() => {
    const arr = summary?.topPeers || [];
    return arr.reduce((m, x) => Math.max(m, x.count || 0), 0);
  }, [summary]);

  return (
    <div className="page">
      <div className="phone">
        <div className="headerPurple">
          <div className="dashTopRow">
            <button 
              className="hamburger" 
              onClick={() => setMenuOpen((v) => !v)} 
              aria-label="menu"
            >
              ☰
            </button>

            <div className="brandTitle">PeerConnect TP</div>

            <div 
              className="userPill"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {(user?.name || "User").slice(0, 1).toUpperCase()}
            </div>
          </div>

          {menuOpen && (
            <>
              <div 
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  zIndex: 50
                }}
                onClick={() => setMenuOpen(false)}
              />
              <div className="menuDrop">
                <button className="menuItem" onClick={() => { setMenuOpen(false); refreshAll(); }}>
                  🔄 Refresh All
                </button>
                <button className="menuItem" onClick={() => { setMenuOpen(false); exportCsv(); }}>
                  📊 Export CSV
                </button>
                <button className="menuItem" onClick={() => { setMenuOpen(false); nav("/matching"); }}>
                  📅 View All Sessions
                </button>
                <button className="menuItem danger" onClick={handleLogout}>
                  🚪 Logout
                </button>
              </div>
            </>
          )}

          <input
            className="searchBar"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search module/topic/name/skills..."
          />
        </div>

        <div className="content">
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: '16px' }}>
              <div className="h2" style={{ margin: 0 }}>📊 Analytics Dashboard</div>
              <button className="pillBtn ghost" onClick={refreshAll}>Refresh</button>
            </div>

            {/* AI-like Insights */}
            <div className="h2">💡 Smart Suggestions</div>
            {loadingInsights ? (
              <div className="skeleton" style={{ height: '80px', marginTop: '12px' }} />
            ) : errInsights ? (
              <div className="smallText text-danger">{errInsights}</div>
            ) : insights.length === 0 ? (
              <div className="hintBox">
                <div className="hintTitle">🎯 Get Started</div>
                <div className="hintText">Book your first session to generate personalized insights and track your progress!</div>
              </div>
            ) : (
              <div style={{ marginTop: '12px' }}>
                {insights.map((x, i) => (
                  <InsightItem key={i} text={x} icon={["💡", "🎯", "🚀", "⭐"][i % 4]} />
                ))}
              </div>
            )}

            {/* Analytics Summary */}
            {loadingSummary ? (
              <div className="skeleton" style={{ height: '200px', marginTop: '24px' }} />
            ) : errSummary ? (
              <div className="smallText text-danger" style={{ marginTop: '24px' }}>{errSummary}</div>
            ) : !summary ? (
              <div className="hintBox" style={{ marginTop: '24px' }}>
                <div className="hintText">No analytics data yet.</div>
              </div>
            ) : (
              <div style={{ marginTop: '24px' }}>
                <div className="sessionList" style={{ marginBottom: '24px' }}>
                  <div className="sessionRow">
                    <div>
                      <div className="sessionName">Total Sessions</div>
                      <div className="sessionMeta">All time</div>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: 'var(--primary)' }}>
                      {summary.total}
                    </div>
                  </div>
                  <div className="sessionRow">
                    <div>
                      <div className="sessionName">Upcoming</div>
                      <div className="sessionMeta">Scheduled sessions</div>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: 'var(--warning)' }}>
                      {summary.upcoming}
                    </div>
                  </div>
                  <div className="sessionRow">
                    <div>
                      <div className="sessionName">Completed</div>
                      <div className="sessionMeta">Finished sessions</div>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 900, color: 'var(--secondary)' }}>
                      {summary.completed}
                    </div>
                  </div>
                </div>

                <div className="h2">📚 Top Topics</div>
                {summary.topTopics?.length ? (
                  <div className="barChart">
                    {summary.topTopics.slice(0, 5).map((t) => (
                      <ProgressBar 
                        key={t.topic} 
                        label={t.topic} 
                        value={t.count} 
                        max={maxTopicCount} 
                      />
                    ))}
                  </div>
                ) : (
                  <div className="smallText">No topics recorded yet.</div>
                )}

                <div className="h2">👥 Top Peers</div>
                {summary.topPeers?.length ? (
                  <div className="barChart">
                    {summary.topPeers.slice(0, 5).map((p) => (
                      <ProgressBar 
                        key={p.peerName} 
                        label={p.peerName} 
                        value={p.count} 
                        max={maxPeerCount} 
                      />
                    ))}
                  </div>
                ) : (
                  <div className="smallText">No peer data yet.</div>
                )}
              </div>
            )}

            <div className="h2">🌟 Recommended Peers</div>
            {loadingPeers ? (
              <>
                <div className="skeleton" style={{ height: '100px', marginTop: '12px' }} />
                <div className="skeleton" style={{ height: '100px', marginTop: '12px' }} />
              </>
            ) : errPeers ? (
              <div className="smallText text-danger">{errPeers}</div>
            ) : peers.length === 0 ? (
              <div className="hintBox">
                <div className="hintText">No peers found. Try adjusting your search.</div>
              </div>
            ) : (
              <div className="peerList" style={{ marginTop: '12px' }}>
                {top3Peers.map((p) => (
                  <div key={p._id} className="peerCard">
                    <div className="peerLeft">
                      <div className="avatarCircle">
                        {p.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                      </div>
                      <div>
                        <div className="peerTopLine">
                          <div className="peerName">{p.name}</div>
                          <div className="peerYear">// {p.year}</div>
                        </div>
                        <div className="peerSub">{(p.skills || []).join(", ")}</div>
                      </div>
                    </div>

                    <div className="peerRight">
                      <div className="rating">⭐ {p.rating}</div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="pillBtn" onClick={() => nav(`/chat/${p._id}`)}>
                          Chat
                        </button>
                        <button className="pillBtn ghost" onClick={() => nav(`/profile/${p._id}`)}>
                          Profile
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="h2">📅 Upcoming Sessions</div>
            {loadingSessions ? (
              <div className="skeleton" style={{ height: '120px', marginTop: '12px' }} />
            ) : errSessions ? (
              <div className="smallText text-danger">{errSessions}</div>
            ) : upcoming3.length === 0 ? (
              <div className="hintBox">
                <div className="hintTitle">📅 No upcoming sessions</div>
                <div className="hintText">Schedule a session with a peer to start learning!</div>
              </div>
            ) : (
              <div className="sessionList" style={{ marginTop: '12px' }}>
                {upcoming3.map((s) => (
                  <div key={s._id} className="sessionRow">
                    <div>
                      <div className="sessionName">{s.peerName}</div>
                      <div className="sessionMeta">{s.topic}</div>
                      <div className="sessionMeta">⏰ {s.when}</div>
                    </div>
                    <button 
                      className="pillBtn secondary"
                      onClick={() => nav("/matching")}
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="tagBtn">
              [CIT2C20 – FULL STACK WEB DEVELOPMENT]
            </div>
          </div>
        </div>

        <BottomNav />
      </div>
    </div>
  );
}