import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BottomNav from "../components/BottomNav.jsx";
import { api } from "../utils/api";

function looksLikeMongoId(id) {
  return /^[a-f\d]{24}$/i.test(id || "");
}

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIME_SLOTS = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"
];

export default function Schedule() {
  const { peerId } = useParams();
  const nav = useNavigate();

  const [resolvedPeerId, setResolvedPeerId] = useState("");
  const [peer, setPeer] = useState(null);

  const [topic, setTopic] = useState("");
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const [loadingPeer, setLoadingPeer] = useState(true);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Resolve peerId
  useEffect(() => {
    let alive = true;
    setLoadingPeer(true);
    setErr("");

    const run = async () => {
      try {
        if (looksLikeMongoId(peerId)) {
          if (!alive) return;
          setResolvedPeerId(peerId);
          return;
        }

        const q = String(peerId || "").trim();
        if (!q) {
          // If no peer ID, just redirect to dashboard
          nav("/dashboard");
          return;
        }

        const res = await api.get(`/api/peers?q=${encodeURIComponent(q)}`);
        const list = res.peers || [];

        if (!list.length) {
          // No peer found, redirect to dashboard
          nav("/dashboard");
          return;
        }

        const lower = q.toLowerCase();
        const exact = list.find((p) => (p.name || "").toLowerCase().includes(lower));
        const chosen = exact || list[0];

        if (!chosen?._id) {
          nav("/dashboard");
          return;
        }

        if (!alive) return;
        setResolvedPeerId(chosen._id);
      } catch (e) {
        if (!alive) return;
        // If error, just redirect to dashboard
        nav("/dashboard");
      } finally {
        if (!alive) return;
        setLoadingPeer(false);
      }
    };

    run();
    return () => {
      alive = false;
    };
  }, [peerId, nav]);

  // Load peer details
  useEffect(() => {
    let alive = true;
    if (!resolvedPeerId) return;

    setLoadingPeer(true);
    setErr("");

    api
      .get(`/api/peers/${resolvedPeerId}`)
      .then((res) => {
        if (!alive) return;
        const p = res.peer || null;
        
        if (!p) {
          // Peer not found, redirect to dashboard
          nav("/dashboard");
          return;
        }
        
        setPeer(p);
        
        // Auto-fill topic with peer's specialty
        if (p && !topic) {
          setTopic(p.topic || "");
        }
      })
      .catch((e) => {
        if (!alive) return;
        // If error, redirect to dashboard
        nav("/dashboard");
      })
      .finally(() => {
        if (!alive) return;
        setLoadingPeer(false);
      });

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedPeerId, nav]);

  const submit = async () => {
    if (!resolvedPeerId) {
      alert("Peer not resolved yet.");
      return;
    }
    if (!topic.trim()) {
      alert("Please enter a topic for the session");
      return;
    }
    if (!selectedDay || !selectedTime) {
      alert("Please select both day and time");
      return;
    }

    const when = `${selectedDay}, ${selectedTime}`;

    setLoading(true);
    try {
      await api.post("/api/sessions", {
        peerId: resolvedPeerId,
        topic: topic.trim(),
        when: when,
      });

      alert("✅ Session requested successfully!");
      nav("/dashboard");
    } catch (e) {
      alert(e.message || "Failed to request session");
    } finally {
      setLoading(false);
    }
  };

  if (loadingPeer) {
    return (
      <div className="page">
        <div className="phone">
          <div className="topbar">
            <button className="backbtn" onClick={() => nav(-1)}>
              ← Back
            </button>
            <div className="peerline">Loading...</div>
          </div>
          <div className="content">
            <div className="spinner" />
          </div>
          <BottomNav />
        </div>
      </div>
    );
  }

  if (!peer) {
    // This shouldn't show since we redirect, but just in case
    return null;
  }

  return (
    <div className="page">
      <div className="phone">
        <div className="topbar">
          <button className="backbtn" onClick={() => nav(-1)}>
            ← Schedule
          </button>
          <div className="peerline">Book Session</div>
        </div>

        <div className="content">
          <div className="card">
            <div className="h1">📅 Request Session</div>
            
            <div className="hintBox">
              <div className="hintTitle">Scheduling with {peer.name}</div>
              <div className="hintText">
                {peer.year} • Specializes in {peer.topic}
              </div>
            </div>

            <div className="field" style={{ marginTop: '24px' }}>
              <div className="label">Session Topic *</div>
              <input
                className="input"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., React Hooks, APIs, Debugging"
              />
            </div>

            <div className="field">
              <div className="label">Select Day *</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginTop: '8px' }}>
                {DAYS_OF_WEEK.map((day) => (
                  <button
                    key={day}
                    className={`slotBtn ${selectedDay === day ? 'active' : ''}`}
                    onClick={() => setSelectedDay(day)}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <div className="label">Select Time *</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: '8px' }}>
                {TIME_SLOTS.map((time) => (
                  <button
                    key={time}
                    className={`slotBtn ${selectedTime === time ? 'active' : ''}`}
                    onClick={() => setSelectedTime(time)}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            {selectedDay && selectedTime && (
              <div className="hintBox" style={{ marginTop: '16px' }}>
                <div className="hintTitle">📌 Session Summary</div>
                <div className="hintText">
                  <strong>Topic:</strong> {topic || "Not specified"}<br />
                  <strong>When:</strong> {selectedDay}, {selectedTime}<br />
                  <strong>With:</strong> {peer.name}
                </div>
              </div>
            )}

            <button
              className="primaryBtn"
              onClick={submit}
              disabled={loading || !topic.trim() || !selectedDay || !selectedTime}
              style={{ marginTop: '24px' }}
            >
              {loading ? "Requesting..." : "✓ Request Session"}
            </button>

            <div className="tagBtn">
              [{peer.module} – {peer.track}]
            </div>
          </div>
        </div>

        <BottomNav />
      </div>
    </div>
  );
}