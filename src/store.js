import { seed } from "./data/seed.js";

const KEY = "madina-demo-v1";
const listeners = new Set();
let state = structuredClone(seed);

function storage() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function initState() {
  const box = storage();
  if (!box) return state;
  try {
    const saved = JSON.parse(box.getItem(KEY) || "null");
    if (saved && saved.version === seed.version) state = saved;
  } catch {
    state = structuredClone(seed);
  }
  return state;
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function persist() {
  const box = storage();
  if (!box) return;
  box.setItem(KEY, JSON.stringify(state));
}

export function update(mutator) {
  mutator(state);
  persist();
  listeners.forEach((fn) => fn());
}

export function resetDemo() {
  storage()?.removeItem(KEY);
  state = structuredClone(seed);
  listeners.forEach((fn) => fn());
}

const PIN_KEY = "madina-cms-pin";

export function demoEntered() {
  try {
    return sessionStorage.getItem(PIN_KEY) === "1";
  } catch {
    return false;
  }
}

export function enterDemo() {
  try {
    sessionStorage.setItem(PIN_KEY, "1");
  } catch {
    /* session storage can be blocked; the gate still checks the PIN first */
  }
}
