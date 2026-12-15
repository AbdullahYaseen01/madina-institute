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
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v6l4 2",
  up: "M6 14l6-6 6 6",
  whatsapp: "M6 18.5l.8-2.8A7.5 7.5 0 1 1 9 17z",
};

export function icon(name, cls = "icon") {
  const d = paths[name] || paths.spark;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
}

export function star() {
  return `<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)"/><rect x="6" y="6" width="12" height="12"/></svg>`;
}

export function skyline() {
  return `<svg class="skyline" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true">
    <path fill="currentColor" d="M0 110h1440V78H0z M40 78c20 0 28-22 40-22s20 22 40 22 28-30 48-30 28 30 48 30 18-16 36-16 18 16 36 16V110H40z M360 78V40h8v-16h6v16h8v38h-8v-8h-6v8z M520 78c30 0 40-36 70-36s40 36 70 36v32H520z M760 78V28h10v-18l8 8 8-8v18h10v50h-10v-10h-16v10z M980 78c18 0 26-24 40-24s22 24 40 24 26-28 44-28 26 28 44 28v32H980z M1220 78V46h7v-14h5v14h7v32h-6V66h-7v12z"/>
  </svg>`;
}
