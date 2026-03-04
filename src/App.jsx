import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard.jsx";
import Matching from "./pages/Matching.jsx";
import Chat from "./pages/Chat.jsx";
import Schedule from "./pages/Schedule.jsx";
import Profile from "./pages/Profile.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";

function isAuthed() {
  return localStorage.getItem("authed") === "true";
}

function RequireAuth({ children }) {
  return isAuthed() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* entry */}
        <Route
          path="/"
          element={<Navigate to={isAuthed() ? "/dashboard" : "/login"} replace />}
        />

        {/* auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* app */}
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          }
        />

        <Route
          path="/matching"
          element={
            <RequireAuth>
              <Matching />
            </RequireAuth>
          }
        />

        {/* ✅ base routes so you don't bounce back to dashboard */}
        <Route
          path="/chat"
          element={
            <RequireAuth>
              <Navigate to="/chat/sarah" replace />
            </RequireAuth>
          }
        />
        <Route
          path="/schedule"
          element={
            <RequireAuth>
              <Navigate to="/schedule/sarah" replace />
            </RequireAuth>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <Navigate to="/profile/sarah" replace />
            </RequireAuth>
          }
        />

        {/* existing param routes */}
        <Route
          path="/chat/:peerId"
          element={
            <RequireAuth>
              <Chat />
            </RequireAuth>
          }
        />
        <Route
          path="/schedule/:peerId"
          element={
            <RequireAuth>
              <Schedule />
            </RequireAuth>
          }
        />
        <Route
          path="/profile/:peerId"
          element={
            <RequireAuth>
              <Profile />
            </RequireAuth>
          }
        />

        {/* fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
