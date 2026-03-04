const KEY_ACCOUNTS = "pc_accounts";
const KEY_AUTHED = "authed";
const KEY_CURRENT = "pc_current_user";

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getAccounts() {
  return readJSON(KEY_ACCOUNTS, []);
}

export function signupAccount({ name, email, password }) {
  const accounts = getAccounts();
  const exists = accounts.some((a) => a.email.toLowerCase() === email.toLowerCase());
  if (exists) return { ok: false, message: "Email already exists." };

  const newAcc = { name, email, password };
  writeJSON(KEY_ACCOUNTS, [...accounts, newAcc]);
  return { ok: true };
}

export function loginAccount({ email, password }) {
  const accounts = getAccounts();
  const acc = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());

  if (!acc) return { ok: false, message: "Account not found." };
  if (acc.password !== password) return { ok: false, message: "Wrong password." };

  localStorage.setItem(KEY_AUTHED, "true");
  writeJSON(KEY_CURRENT, { name: acc.name, email: acc.email });
  return { ok: true };
}

export function logout() {
  localStorage.removeItem(KEY_AUTHED);
  localStorage.removeItem(KEY_CURRENT);
}

export function isAuthed() {
  return localStorage.getItem(KEY_AUTHED) === "true";
}

export function currentUser() {
  return readJSON(KEY_CURRENT, null);
}
