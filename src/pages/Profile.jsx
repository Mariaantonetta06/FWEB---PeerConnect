import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BottomNav from "../components/BottomNav.jsx";
import { api } from "../utils/api";

export default function Profile() {
  const nav = useNavigate();
  const { peerId } = useParams();

  const [peer, setPeer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErr("");

    api
      .get(`/api/peers/${peerId}`)
      .then((res) => {
        if (!alive) return;
        setPeer(res.peer || null);
      })
      .catch((e) => {
        if (!alive) return;
        setErr(e.message || "Failed to load profile");
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [peerId]);

  if (loading) {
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

  if (err || !peer) {
    return (
      <div className="page">
        <div className="phone">
          <div className="topbar">
            <button className="backbtn" onClick={() => nav(-1)}>
              ← Back
            </button>
            <div className="peerline">Error</div>
          </div>
          <div className="content">
            <div className="card">
              <div className="smallText text-danger">
                {err || "Peer not found"}
              </div>
              <button className="primaryBtn" onClick={() => nav("/dashboard")} style={{ marginTop: '16px' }}>
                Return to Dashboard
              </button>
            </div>
          </div>
          <BottomNav />
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="phone">
        <div className="topbar">
          <button className="backbtn" onClick={() => nav(-1)}>
            ← Profile
          </button>
          <div className="peerline">{peer.name}</div>
        </div>

        <div className="content">
          <div className="card">
            <div className="profileHeader">
              <div className="avatarBig">
                {peer.name
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")}
              </div>

              <div className="profileInfo">
                <div className="profileName">{peer.name}</div>
                <div className="smallText" style={{ marginTop: '4px' }}>
                  {peer.track}
                </div>
                <div className="smallText">
                  {peer.year} • {peer.module}
                </div>
              </div>

              <div className="profileRating">⭐ {peer.rating}</div>
            </div>

            <div className="divider" />

            <div className="h2">🎯 Specialty</div>
            <div className="hintBox">
              <div className="hintTitle">{peer.topic}</div>
              <div className="hintText">Main area of expertise</div>
            </div>

            <div className="h2">💪 Skills</div>
            {(peer.skills || []).length > 0 ? (
              <div className="chipRow">
                {(peer.skills || []).map((s) => (
                  <div key={s} className="chip">
                    {s}
                  </div>
                ))}
              </div>
            ) : (
              <div className="smallText">No skills listed</div>
            )}

            <div className="h2">📝 About</div>
            {peer.about ? (
              <div className="hintBox">
                <div className="hintText">{peer.about}</div>
              </div>
            ) : (
              <div className="smallText">No description available</div>
            )}

            <div className="h2">📅 Availability</div>
            {peer.availability && Object.keys(peer.availability).length > 0 ? (
              <div style={{ marginTop: '12px' }}>
                {Object.entries(peer.availability).map(([day, times]) => (
                  <div key={day} style={{ marginBottom: '12px' }}>
                    <div className="dayLabel">{day}</div>
                    <div className="chipRow">
                      {(times || []).map((time, idx) => (
                        <div key={idx} className="chip">
                          {time}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="hintBox">
                <div className="hintText">Contact peer for availability</div>
              </div>
            )}

            <div className="btnRow" style={{ marginTop: '24px' }}>
              <button 
                className="pillBtn" 
                style={{ flex: 1 }}
                onClick={() => nav(`/chat/${peer._id}`)}
              >
                💬 Chat
              </button>
              <button 
                className="pillBtn ghost" 
                style={{ flex: 1 }}
                onClick={() => nav(`/schedule/${peer._id}`)}
              >
                📅 Schedule
              </button>
            </div>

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