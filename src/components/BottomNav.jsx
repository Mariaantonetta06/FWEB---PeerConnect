import React from "react";
import { NavLink, useLocation } from "react-router-dom";

function Tab({ to, label, emoji }) {
  const location = useLocation();
  
  // For chat and schedule, check if current path starts with the base path
  const isActive = to === "/dashboard" || to === "/matching" 
    ? location.pathname === to 
    : location.pathname.startsWith(to.split('/')[0] + '/' + to.split('/')[1]);

  return (
    <NavLink
      to={to}
      className={({ isActive: navActive }) => `tab ${navActive || isActive ? "tabActive" : ""}`}
      end={to === "/dashboard"}
    >
      <div className="tabIcon" style={{ 
        fontSize: '20px',
        width: '24px',
        height: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {emoji}
      </div>
      <div className="tabLabel">{label}</div>
    </NavLink>
  );
}

export default function BottomNav() {
  return (
    <div className="bottomNav">
      <Tab to="/dashboard" label="Dashboard" emoji="📊" />
      <Tab to="/matching" label="Matching" emoji="📅" />
      <Tab to="/chat" label="Chat" emoji="💬" />
      <Tab to="/schedule" label="Schedule" emoji="🗓️" />
    </div>
  );
}