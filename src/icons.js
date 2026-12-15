const paths = {
  heart: "M12 20.5s-6.8-4.2-6.8-8.6a3.7 3.7 0 0 1 6.8-2 3.7 3.7 0 0 1 6.8 2c0 4.4-6.8 8.6-6.8 8.6z",
  arrow: "M5 12h14M13 6l6 6-6 6",
  chevron: "M6 9l6 6 6-6",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  pin: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z M12 10.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  mail: "M3 6h18v12H3z M3 7l9 7 9-7",
  phone: "M7 3h3l1.5 4-2 1.5a12 12 0 0 0 6 6L17 13l4 1.5V18a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z",
  calendar: "M5 5h14v15H5z M8 3v4M16 3v4M5 9h14",
  book: "M5 4.5h9a3 3 0 0 1 3 3V20H8a3 3 0 0 0-3 3z M5 4.5A3 3 0 0 1 8 7.5",
  people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M16 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M3.5 19c.6-2.4 2.6-4 5.5-4s4.9 1.6 5.5 4 M14 15.2c1.6-.4 3.2.2 4.2 1.8.6 1 .9 1.6 1.1 2",
  hands: "M8 13V6.5a1.5 1.5 0 0 1 3 0V12 M11 11.5V5.5a1.5 1.5 0 0 1 3 0V12 M14 10.5V7a1.5 1.5 0 0 1 3 0v8c0 3-2 5.5-6 5.5-3.2 0-5-2-6.2-4L4 14",
  basket: "M4 9h16l-1.2 10H5.2z M8 9l1.5-4h5L16 9",
  building: "M4 20h16M6 20V5h8v15 M14 9h4v11 M9 8h2M9 12h2M9 16h2",
  ring: "M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M9 12.5l-2 7 5-2 5 2-2-7",
  spark: "M12 3l1.2 4.2L17.5 8.5 13.2 9.8 12 14l-1.2-4.2L6.5 8.5l4.3-1.3z",
  mosque: "M4 20h16M6 20V11l6-5 6 5v9 M12 6V3 M9 20v-4a3 3 0 0 1 6 0v4",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M16 16l4 4",
  play: "M8 5l12 7-12 7z",
  pause: "M7 5h3v14H7z M14 5h3v14h-3z",
  chat: "M5 16.5V6h14v8H8z",
  send: "M4 12L20 4l-6 16-2.2-6.2z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v6l4 2",
  up: "M6 14l6-6 6 6",
  whatsapp: "M6 18.5l.8-2.8A7.5 7.5 0 1 1 9 17z",
  facebook: "M14 8h2V5h-2c-2.2 0-4 1.8-4 4v2H8v3h2v6h3v-6h2.2l.8-3H13V9c0-.6.4-1 1-1z",
  instagram: "M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z M17.2 6.8h.01",
  youtube: "M5 8.2A2.2 2.2 0 0 1 7.2 6h9.6A2.2 2.2 0 0 1 19 8.2v7.6a2.2 2.2 0 0 1-2.2 2.2H7.2A2.2 2.2 0 0 1 5 15.8z M11 9.5v5l4.2-2.5z",
};

export function icon(name, cls = "icon") {
  const d = paths[name] || paths.spark;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
}

const marks = {
  learn: `<path d="m2 22 28-12 28 12-28 11L2 22Zm10 5v16c10 7 26 7 36 0V27M55 23v15m0 0-2 4h4l-2-4Z"/>`,
  people: `<circle cx="30" cy="18" r="8"/><path d="M16 47v-4c0-10 6-15 14-15s14 5 14 15v4"/><circle cx="12" cy="23" r="6"/><circle cx="48" cy="23" r="6"/><path d="M2 44v-3c0-8 4-12 10-12l5 1M58 44v-3c0-8-4-12-10-12l-5 1"/>`,
  give: `<path d="M21 10c4-6 10-3 11 0 3-6 13-5 13 2 0 6-7 11-12 15-5-4-16-10-12-17ZM5 39l10-7c4-3 9-1 13 1h10c7 0 8 8 1 8H23m18-2 10-8c6-4 9 2 5 6L42 48c-4 4-8 4-14 3l-13-2-12 2"/>`,
  volunteer: `<path d="M29 14c-9-14-24-8-24 3 0 8 11 19 24 30 15-12 26-24 26-32 0-11-16-16-25-4L19 23c-2 5 2 8 7 5l9-7 12 12m-16-7 11 10c4 4 0 8-4 5l-9-8m-3 3 9 8c3 4-1 7-5 4l-8-7m-3 2 7 6c3 4-2 7-6 3L9 40M7 18l11-2"/>`,
};

export function mark(name) {
  return `<svg class="ql-mark" viewBox="0 0 60 60" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${marks[name] || marks.learn}</svg>`;
}

export function star() {
  return `<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)"/><rect x="6" y="6" width="12" height="12"/></svg>`;
}

