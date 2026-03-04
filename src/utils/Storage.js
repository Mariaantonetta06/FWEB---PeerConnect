// src/utils/Storage.js
const SESSIONS_KEY = "peerconnect_sessions_v1";
const KEY_CURRENT = "pc_current_user";
const KEY_AUTHED = "authed";
const KEY_TOKEN = "pc_token";

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(KEY_CURRENT) || "null");
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  localStorage.setItem(KEY_CURRENT, JSON.stringify(user));
}

export function setAuthed(isAuthed) {
  localStorage.setItem(KEY_AUTHED, isAuthed ? "true" : "false");
}

export function isAuthed() {
  return localStorage.getItem(KEY_AUTHED) === "true";
}

// ✅ JWT token helpers
export function getToken() {
  return localStorage.getItem(KEY_TOKEN) || "";
}

export function setToken(token) {
  localStorage.setItem(KEY_TOKEN, token);
}

export function clearAuth() {
  localStorage.removeItem(KEY_TOKEN);
  localStorage.removeItem(KEY_CURRENT);
  localStorage.setItem(KEY_AUTHED, "false");
}

export function logoutUser() {
  clearAuth();
}

export function getSessions() {
  try {
    return JSON.parse(localStorage.getItem(SESSIONS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveSessions(arr) {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(arr));
}

export function addSession(session) {
  const sessions = getSessions();
  saveSessions([session, ...sessions]); // ✅ fixed
}
