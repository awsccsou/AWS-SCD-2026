const AUTH_SALT = 'scd2026-sou-ahm-9f3a7c';
const DEFAULT_USER_HASH = '886bc1922ee9942539b8e4f7a21730525c6be8e667b9499c60c8d64a2354eef3';
const DEFAULT_PASS_HASH = '54222b69086908ac2da6f2dabeb9054edde463bb0f5af257b3c575349b6d89a1';

const SESSION_KEY = 'aws_scd_2026_admin_session_v1';
const OVERRIDE_KEY = 'aws_scd_2026_auth_override_v1';
const ATTEMPTS_KEY = 'aws_scd_2026_auth_attempts_v1';

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;

function sha256Fallback(message) {
  const bytes = new TextEncoder().encode(message);
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const h = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const bitLen = bytes.length * 8;
  const withOne = bytes.length + 1;
  const padLen = withOne % 64 <= 56 ? 56 - (withOne % 64) : 120 - (withOne % 64);
  const padded = new Uint8Array(withOne + padLen + 8);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(padded.length - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hh + S1 + ch + k[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      hh = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }

  return h.map((val) => val.toString(16).padStart(8, '0')).join('');
}

export async function sha256Hex(value) {
  if (window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(value);
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256Fallback(value);
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getAuthOverride() {
  try {
    const raw = window.localStorage.getItem(OVERRIDE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.salt && parsed?.userHash && parsed?.passHash) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function hasCustomCredentials() {
  return Boolean(getAuthOverride());
}

export function getLockoutState() {
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return { count: 0, lockedUntil: 0, remainingSeconds: 0 };
    const parsed = JSON.parse(raw);
    const lockedUntil = Number(parsed?.lockedUntil) || 0;
    const remainingMs = Math.max(0, lockedUntil - Date.now());
    if (lockedUntil && remainingMs === 0) {
      window.localStorage.removeItem(ATTEMPTS_KEY);
      return { count: 0, lockedUntil: 0, remainingSeconds: 0 };
    }
    return {
      count: Number(parsed?.count) || 0,
      lockedUntil,
      remainingSeconds: Math.ceil(remainingMs / 1000),
    };
  } catch {
    return { count: 0, lockedUntil: 0, remainingSeconds: 0 };
  }
}

function recordFailedAttempt() {
  const current = getLockoutState();
  const nextCount = current.count + 1;
  const lockedUntil = nextCount >= MAX_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
  window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify({ count: nextCount, lockedUntil }));
  return getLockoutState();
}

function clearAttempts() {
  window.localStorage.removeItem(ATTEMPTS_KEY);
}

async function verifyAgainstActiveCredentials(username, password) {
  const normalizedUser = username.trim().toLowerCase();
  const override = getAuthOverride();

  if (override) {
    const userHash = await sha256Hex(`${override.salt}:${normalizedUser}`);
    const passHash = await sha256Hex(`${override.salt}:${password}`);
    return timingSafeEqual(userHash, override.userHash) && timingSafeEqual(passHash, override.passHash);
  }

  const envUser = import.meta.env.VITE_ADMIN_USERNAME;
  const envPassHash = import.meta.env.VITE_ADMIN_PASSWORD_HASH;
  if (envUser && envPassHash) {
    const passHash = await sha256Hex(`${AUTH_SALT}:${password}`);
    return normalizedUser === envUser.trim().toLowerCase() && timingSafeEqual(passHash, envPassHash);
  }

  const userHash = await sha256Hex(`${AUTH_SALT}:${normalizedUser}`);
  const passHash = await sha256Hex(`${AUTH_SALT}:${password}`);
  return timingSafeEqual(userHash, DEFAULT_USER_HASH) && timingSafeEqual(passHash, DEFAULT_PASS_HASH);
}

export async function loginAdmin(username, password) {
  const lock = getLockoutState();
  if (lock.remainingSeconds > 0) {
    return {
      ok: false,
      lockedSeconds: lock.remainingSeconds,
      error: `Too many failed attempts. Try again in ${lock.remainingSeconds}s.`,
    };
  }

  if (!username.trim() || !password) {
    return { ok: false, error: 'Please enter both username and password.' };
  }

  const valid = await verifyAgainstActiveCredentials(username, password);
  if (!valid) {
    const nextLock = recordFailedAttempt();
    if (nextLock.remainingSeconds > 0) {
      return {
        ok: false,
        lockedSeconds: nextLock.remainingSeconds,
        error: `Too many failed attempts. Locked for ${nextLock.remainingSeconds}s.`,
      };
    }
    const attemptsLeft = MAX_ATTEMPTS - nextLock.count;
    return {
      ok: false,
      error: `Invalid username or password. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} remaining.`,
    };
  }

  clearAttempts();
  const now = Date.now();
  const token = await sha256Hex(`${now}:${username.trim()}:${Math.random()}`);
  const session = {
    token,
    username: username.trim(),
    authenticatedAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}

export function getAdminSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session?.token || !session?.expiresAt || Date.now() > session.expiresAt) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function refreshAdminSession() {
  const session = getAdminSession();
  if (!session) return null;
  const updated = { ...session, expiresAt: Date.now() + SESSION_TTL_MS };
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  return updated;
}

export function logoutAdmin() {
  window.sessionStorage.removeItem(SESSION_KEY);
}

export async function updateAdminCredentials({ currentPassword, newUsername, newPassword }) {
  const session = getAdminSession();
  if (!session) {
    return { ok: false, error: 'Your session expired. Please sign in again.' };
  }

  const validCurrent = await verifyAgainstActiveCredentials(session.username, currentPassword);
  if (!validCurrent) {
    return { ok: false, error: 'Current password is incorrect.' };
  }

  const targetUser = (newUsername || session.username).trim();
  if (targetUser.length < 3) {
    return { ok: false, error: 'Username must be at least 3 characters.' };
  }
  if (newPassword.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters.' };
  }

  const salt = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const userHash = await sha256Hex(`${salt}:${targetUser.toLowerCase()}`);
  const passHash = await sha256Hex(`${salt}:${newPassword}`);
  window.localStorage.setItem(OVERRIDE_KEY, JSON.stringify({ salt, userHash, passHash }));

  const updatedSession = {
    ...session,
    username: targetUser,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
  return { ok: true, session: updatedSession };
}

export function resetCustomCredentials() {
  window.localStorage.removeItem(OVERRIDE_KEY);
}
