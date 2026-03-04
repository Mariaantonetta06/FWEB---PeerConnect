import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BottomNav from "../components/BottomNav.jsx";
import { PEERS } from "../data/peers.js";

function keyFor(peerId) {
  return `pc_chat_${peerId}`;
}

function readChat(peerId) {
  try {
    const raw = localStorage.getItem(keyFor(peerId));
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveChat(peerId, msgs) {
  localStorage.setItem(keyFor(peerId), JSON.stringify(msgs));
}

export default function Chat() {
  const nav = useNavigate();
  const { peerId } = useParams();

  // ✅ Keep your original local peer lookup (NO backend)
  // If peerId not found, fall back to first peer
  const peer = useMemo(() => {
    const found = PEERS.find((p) => p.id === peerId);
    return found || PEERS[0];
  }, [peerId]);

  const [msgs, setMsgs] = useState(() => readChat(peer.id));
  const [text, setText] = useState("");

  useEffect(() => {
    const existing = readChat(peer.id);
    if (existing.length === 0) {
      const seeded = [{ from: "peer", text: "Hi! How can I help you with React?", time: "10:30 AM" }];
      saveChat(peer.id, seeded);
      setMsgs(seeded);
    } else {
      setMsgs(existing);
    }
  }, [peer.id]);

  const send = () => {
    const t = text.trim();
    if (!t) return;

    const next = [...msgs, { from: "me", text: t, time: "" }];
    setMsgs(next);
    saveChat(peer.id, next);
    setText("");
  };

  return (
    <div className="page">
      <div className="phone">
        <div className="topbar">
          <button className="backbtn" onClick={() => nav(-1)}>
            ← Chat
          </button>
          <div className="peerline">Talking to: {peer.name}</div>
        </div>

        <div className="content">
          <div className="card chatCard">
            <div className="chatWindow">
              {msgs.map((m, idx) => (
                <div key={idx} className={`bubbleRow ${m.from === "me" ? "right" : "left"}`}>
                  <div className={`bubble ${m.from === "me" ? "bubbleMe" : "bubblePeer"}`}>{m.text}</div>
                </div>
              ))}
            </div>

            <button className="softBtn" onClick={() => nav(`/schedule/${peer.id}`)}>
              Request Study Session
            </button>

            <div className="chatInputRow">
              <input
                className="chatInput"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") send();
                }}
              />
              <button className="sendBtn" onClick={send}>
                ➤
              </button>
            </div>

            <div className="tagBtn">[CIT2C20 – FULL STACK WEB DEVELOPMENT]</div>
          </div>
        </div>

        <BottomNav />
      </div>
    </div>
  );
}
