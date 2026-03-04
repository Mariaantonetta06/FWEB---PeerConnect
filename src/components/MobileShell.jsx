import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout, currentUser } from "../utils/auth";

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M4 7h16M4 12h16M4 17h16" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function MobileShell({
  title = "PeerConnect TP",
  showNav = true,
  active = "dashboard",
  children,
  onMenu,
}) {
  const loc = useLocation();
  const nav = useNavigate();
  const u = currentUser();

  const isActive = (key) => active === key;

  return (
    <div className="pc-center">
      <div className="phone">
        <div className="card shell">
          <div className="header">
            <div className="left">
              <button className="icon-btn" onClick={onMenu} aria-label="menu">
                <MenuIcon />
              </button>
              <div>
                <div className="brand">{title}</div>
                {u?.name ? <div className="small" style={{ color: "rgba(255,255,255,.85)" }}>{u.name}</div> : null}
              </div>
            </div>
            {loc.pathname !== "/dashboard" ? (
              <button className="btn ghost" style={{ width: "auto" }} onClick={() => nav(-1)}>
                Back
              </button>
            ) : (
              <span />
            )}
          </div>

          <div className="body">{children}</div>

          {showNav ? (
            <div className="nav">
              <Link className={isActive("dashboard") ? "active" : ""} to="/dashboard">
                Dashboard
              </Link>
              <Link className={isActive("matching") ? "active" : ""} to="/matching">
                Matching
              </Link>
              <Link className={isActive("chat") ? "active" : ""} to="/chat/sarah">
                Chat
              </Link>
              <Link className={isActive("schedule") ? "active" : ""} to="/schedule/sarah">
                Schedule
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function Drawer({ open, onClose }) {
  const nav = useNavigate();

  if (!open) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="dhead">
          <div>Menu</div>
          <button className="btn secondary" style={{ width: "auto", padding: "8px 12px" }} onClick={onClose}>
            Close
          </button>
        </div>
        <div className="dbody">
          <div className="link-row" onClick={() => nav("/profile/sarah")}>
            <span>Profile</span>
            <span>›</span>
          </div>
          <div
            className="link-row"
            onClick={() => {
              logout();
              nav("/login");
            }}
          >
            <span>Logout</span>
            <span>›</span>
          </div>
        </div>
      </div>
    </div>
  );
}
