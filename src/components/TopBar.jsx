import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");
}

export default function TopBar({ title = "PeerConnect TP", showSearch = false, searchValue = "", onSearchChange }) {
  const nav = useNavigate();
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("pc_user") || "{}");
    } catch {
      return {};
    }
  }, []);

  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("pc_user");
    nav("/login");
  };

  return (
    <div className="pc-topbar">
      <div className="pc-topbar-row">
        <div className="d-flex align-items-center gap-2">
          <button className="pc-icon-btn" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            <i className="bi bi-list"></i>
          </button>
          <div className="pc-title">{title}</div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <div className="pc-avatar-sm">{initials(user?.name || "User")}</div>
        </div>
      </div>

      {showSearch && (
        <div className="pc-topbar-search">
          <div className="pc-search-wrap">
            <i className="bi bi-search"></i>
            <input
              className="pc-search-input"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search module/topic.."
            />
          </div>
        </div>
      )}

      {open && (
        <div className="pc-menu">
          <Link className="pc-menu-item" to="/profile" onClick={() => setOpen(false)}>
            <i className="bi bi-person"></i>
            <span>Profile</span>
          </Link>
          <button className="pc-menu-item" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right"></i>
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
