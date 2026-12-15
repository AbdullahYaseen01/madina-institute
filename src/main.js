import { initState, getState, subscribe } from "./store.js";
import { renderChrome, bindChrome, closeNav } from "./shell.js";
import { resolve, renderPath, downloadIcs } from "./pages.js";
import { bindForm } from "./forms.js";
import { bindAdmin } from "./admin.js";
import { chatLauncher, chatPanel, bindChat } from "./chat.js";
import { cad, prefersReducedMotion } from "./util.js";
import { icon } from "./icons.js";
import {
  PRAYERS,
  PRAYER_LABELS,
  countdown,
  formatGregorian,
  formatHijri,
  formatTime,
  iqamahAt,
  monthTable,
  nextPrayer,
  timesForInstant,
  torontoParts,
  weekdayName,
} from "./prayer.js";

let heroTimer = null;
let clockTimer = null;
let rotorIndex = 0;
let rotorTick = 0;
let onVisibility = null;
let pushScroll = false;

initState();
subscribe(() => render());
window.addEventListener("madina-render", () => render());
window.addEventListener("popstate", () => {
  pushScroll = false;
  render();
});
document.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
  let url;
  try { url = new URL(link.href, location.origin); } catch { return; }
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith("/images/") || url.pathname.startsWith("/fonts/")) return;
  event.preventDefault();
  pushScroll = true;
  const next = resolve(url.pathname);
  if (location.pathname !== next.path) history.pushState({}, "", next.path);
  closeNav();
  render();
});

const first = resolve(location.pathname);
if (first.redirect) history.replaceState({}, "", first.path);
render();

function render() {
  stopTimers();
  const route = resolve(location.pathname);
  const view = renderPath(route.path);
  document.title = view.title;
  renderChrome(route.path);
  document.getElementById("main").innerHTML = view.html;
  const state = getState();
  document.getElementById("chat-root").innerHTML = chatLauncher() + chatPanel(state);
  bindChrome();
  bindChat(document.getElementById("chat-root"));
  bindPage(state);
  paintPrayer(state);
  startClock();
  startHero();
  if (pushScroll) window.scrollTo(0, 0);
  pushScroll = false;
}

function bindPage(state) {
  document.querySelectorAll("form.form[data-form]").forEach((form) => {
    const definition = state.forms.find((item) => item.slug === form.dataset.form);
    if (definition) bindForm(form, definition);
  });
  bindAdmin(document.getElementById("main"));
  bindFilters();
  bindDonate();
  bindMonth();
  document.getElementById("add-calendar")?.addEventListener("click", () => {
    const slug = document.querySelector("[data-ics]")?.dataset.ics;
    if (slug) downloadIcs(slug);
  });
}

function paintPrayer(state) {
  const card = document.getElementById("prayer-card");
  if (!card) return;
  const now = new Date();
  const next = nextPrayer(now, state.settings);
  const { times } = timesForInstant(now, state.settings);
  rotorIndex = Math.max(0, PRAYERS.indexOf(next.name));
  rotorTick = 0;
  card.innerHTML = `<div class="wrap prayer-banner-inner">
      <div class="prayer-banner-copy">
        <p class="eyebrow">${icon("mosque")} Oakville</p>
        <h2 id="prayer-heading">Prayer times</h2>
        <p class="prayer-date">${formatGregorian(now)} · ${formatHijri(now, state.settings.hijriOffset)}</p>
        <p class="prayer-sunrise">Sunrise ${formatTime(times.sunrise)}</p>
        <a class="btn btn-white" href="/prayer-times">Full schedule</a>
      </div>
      <div class="prayer-rotor">
        <p class="sr" data-rotor-live></p>
        <div class="prayer-rotor-face" data-rotor-face>
          <p class="prayer-rotor-kicker" data-rotor-status>Next in</p>
          <p class="prayer-rotor-name" data-rotor-name>${label(next.name)}</p>
          <p class="prayer-rotor-time" data-rotor-time>${formatTime(next.at)}</p>
          <p class="prayer-rotor-count"><strong data-countdown>${countdown(next.at, now)}</strong></p>
        </div>
        <div class="prayer-rotor-dots">${PRAYERS.map((name, index) => `<button type="button" data-rotor-dot="${index}" aria-label="Show ${PRAYER_LABELS[name]}"><span>${PRAYER_LABELS[name]}</span></button>`).join("")}</div>
      </div>
    </div>`;
  card.querySelectorAll("[data-rotor-dot]").forEach((dot) => {
    dot.addEventListener("click", () => {
      rotorIndex = Number(dot.dataset.rotorDot);
      rotorTick = 0;
      showRotor(getState(), new Date(), true);
    });
  });
  const pause = (on) => { card.dataset.rotorPause = on ? "1" : ""; };
  card.addEventListener("mouseenter", () => pause(true));
  card.addEventListener("mouseleave", () => pause(false));
  card.addEventListener("focusin", () => pause(true));
  card.addEventListener("focusout", () => pause(false));
  showRotor(state, now, false);
}

function showRotor(state, now, animate) {
  const card = document.getElementById("prayer-card");
  if (!card) return;
  const next = nextPrayer(now, state.settings);
  const { times } = timesForInstant(now, state.settings);
  const name = PRAYERS[rotorIndex] || next.name;
  const at = name === next.name ? next.at : times[name];
  const ahead = at.getTime() > now.getTime();
  const status = card.querySelector("[data-rotor-status]");
  const count = card.querySelector("[data-countdown]");
  const nameNode = card.querySelector("[data-rotor-name]");
  const timeNode = card.querySelector("[data-rotor-time]");
  if (nameNode) nameNode.textContent = label(name);
  if (timeNode) timeNode.textContent = formatTime(at);
  if (status) status.textContent = name === next.name ? "Next in" : ahead ? "In" : "Offered";
  if (count) count.textContent = ahead ? countdown(at, now) : "";
  card.querySelectorAll("[data-rotor-dot]").forEach((dot, index) => {
    const on = index === rotorIndex;
    dot.classList.toggle("is-on", on);
    if (on) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
  const face = card.querySelector("[data-rotor-face]");
  if (animate && face) {
    face.classList.remove("is-in");
    void face.offsetWidth;
    face.classList.add("is-in");
    const live = card.querySelector("[data-rotor-live]");
    if (live) live.textContent = `${label(name)}, ${formatTime(at)}`;
  }
}

function startClock() {
  clockTimer = window.setInterval(() => {
    const state = getState();
    const card = document.getElementById("prayer-card");
    if (!card) return;
    const now = new Date();
    const next = nextPrayer(now, state.settings);
    if (next.at.getTime() <= now.getTime()) {
      paintPrayer(state);
      return;
    }
    let turned = false;
    if (!prefersReducedMotion() && card.dataset.rotorPause !== "1") {
      rotorTick += 1;
      if (rotorTick >= 4) {
        rotorTick = 0;
        rotorIndex = (rotorIndex + 1) % PRAYERS.length;
        turned = true;
      }
    }
    showRotor(state, now, turned);
  }, 1000);
}

function startHero() {
  const slides = [...document.querySelectorAll(".hero-slide")];
  if (slides.length < 2) return;
  const reduced = prefersReducedMotion();
  let index = 0;
  let paused = reduced;
  const button = document.querySelector("[data-hero=pause]");
  const show = (next) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const on = slideIndex === index;
      slide.classList.toggle("is-on", on);
      slide.setAttribute("aria-hidden", on ? "false" : "true");
    });
    document.querySelectorAll(".hero-copy").forEach((copy) => {
      copy.hidden = Number(copy.dataset.copy) !== index;
    });
    document.querySelectorAll("[data-hero-dot]").forEach((dot) => dot.classList.toggle("is-on", Number(dot.dataset.heroDot) === index));
  };
  const sync = () => {
    clearInterval(heroTimer);
    if (button) {
      button.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
      button.innerHTML = icon(paused ? "play" : "pause");
    }
    if (!paused) heroTimer = window.setInterval(() => show(index + 1), 4500);
  };
  document.querySelector("[data-hero=prev]")?.addEventListener("click", () => show(index - 1));
  document.querySelector("[data-hero=next]")?.addEventListener("click", () => show(index + 1));
  document.querySelectorAll("[data-hero-dot]").forEach((dot) => dot.addEventListener("click", () => show(Number(dot.dataset.heroDot))));
  button?.addEventListener("click", () => { paused = !paused; sync(); });
  onVisibility = () => {
    if (document.hidden) clearInterval(heroTimer);
    else if (!paused) sync();
  };
  document.addEventListener("visibilitychange", onVisibility);
  sync();
}

function stopTimers() {
  clearInterval(heroTimer);
  clearInterval(clockTimer);
  if (onVisibility) document.removeEventListener("visibilitychange", onVisibility);
  onVisibility = null;
}

function bindFilters() {
  const search = document.getElementById("program-search");
  const audienceButtons = [...document.querySelectorAll("[data-filter-group=audience] [data-audience]")];
  const applyPrograms = () => {
    const term = (search?.value || "").toLowerCase();
    const audience = document.querySelector("[data-audience].is-on")?.dataset.audience || "All";
    let shown = 0;
    document.querySelectorAll("#program-results .program-card").forEach((card) => {
      const okAudience = audience === "All" || card.dataset.audience === audience;
      const okText = card.dataset.text.includes(term);
      card.hidden = !(okAudience && okText);
      if (!card.hidden) shown += 1;
    });
    const empty = document.getElementById("program-empty");
    if (empty) empty.hidden = shown !== 0;
  };
  search?.addEventListener("input", applyPrograms);
  audienceButtons.forEach((button) => button.addEventListener("click", () => {
    audienceButtons.forEach((item) => item.classList.remove("is-on"));
    button.classList.add("is-on");
    applyPrograms();
  }));

  document.querySelectorAll("[data-when]").forEach((button) => button.addEventListener("click", () => {
    document.querySelectorAll("[data-when]").forEach((item) => item.classList.remove("is-on"));
    button.classList.add("is-on");
    const when = button.dataset.when;
    let shown = 0;
    document.querySelectorAll("#event-results [data-status]").forEach((row) => {
      row.hidden = when !== "all" && row.dataset.status !== when;
      if (!row.hidden) shown += 1;
    });
    const empty = document.getElementById("event-empty");
    if (empty) empty.hidden = shown !== 0;
  }));

  document.getElementById("faq-search")?.addEventListener("input", (event) => {
    const term = event.target.value.toLowerCase();
    let shown = 0;
    document.querySelectorAll("[data-faq]").forEach((item) => {
      item.hidden = term && !item.dataset.faq.includes(term);
      if (!item.hidden) shown += 1;
    });
    const empty = document.getElementById("faq-empty");
    if (empty) empty.hidden = shown !== 0;
  });

  document.getElementById("curr-search")?.addEventListener("input", (event) => {
    const term = event.target.value.toLowerCase();
    document.querySelectorAll("#curriculum-list details").forEach((item) => {
      item.hidden = term && !item.textContent.toLowerCase().includes(term);
    });
  });
}

function bindDonate() {
  const form = document.getElementById("donate-demo");
  if (!form) return;
  form.querySelectorAll("[data-amount]").forEach((button) => button.addEventListener("click", () => {
    form.amount.value = button.dataset.amount;
  }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const amount = Number(form.amount.value);
    const result = document.getElementById("donate-result");
    if (!amount || amount <= 0) {
      result.textContent = "Enter an amount greater than zero. Nothing is charged either way.";
      return;
    }
    result.innerHTML = `<strong>Demonstration only.</strong> ${cad(amount)} for ${form.designation.value} was not charged, not saved, and no receipt was issued. A future platform would issue any tax receipt.`;
  });
}

function bindMonth() {
  const label = document.getElementById("month-label");
  if (!label) return;
  const draw = () => {
    const year = Number(label.dataset.year);
    const month = Number(label.dataset.month);
    const state = getState();
    const rows = monthTable(year, month, state.settings);
    const today = torontoParts(new Date());
    label.textContent = new Intl.DateTimeFormat("en-CA", { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
    const head = ["Day", ...["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].map((name) => name), "Fajr iqamah"];
    document.getElementById("month-table").innerHTML = `<div class="table-scroll"><table class="month-table"><thead><tr>${head.map((item) => `<th>${item}</th>`).join("")}</tr></thead><tbody>
      ${rows.map((row) => {
        const on = today.year === String(year) && Number(today.month) === month && Number(today.day) === row.day;
        return `<tr class="${on ? "is-today" : ""}"><td>${weekdayName(year, month, row.day)} ${row.day}</td>
        <td>${formatTime(row.times.fajr)}</td><td>${formatTime(row.times.sunrise)}</td><td>${formatTime(row.times.dhuhr)}</td>
        <td>${formatTime(row.times.asr)}</td><td>${formatTime(row.times.maghrib)}</td><td>${formatTime(row.times.isha)}</td>
        <td>${formatTime(iqamahAt(row.times.fajr, state.settings.iqamahOffsets.fajr))}</td></tr>`;
      }).join("")}
    </tbody></table></div>`;
    const sessions = state.settings.jumuah || [];
    document.getElementById("jumuah-block").innerHTML = sessions.length
      ? `<h2 style="margin-top:28px">Jumu'ah</h2><p>${sessions.map((session) => `${session.label}${session.time ? ` at ${session.time}` : ""}`).join("; ")}</p>`
      : "";
  };
  const shift = (amount) => {
    const date = new Date(Date.UTC(Number(label.dataset.year), Number(label.dataset.month) - 1 + amount, 1));
    label.dataset.year = String(date.getUTCFullYear());
    label.dataset.month = String(date.getUTCMonth() + 1);
    draw();
  };
  document.getElementById("month-prev")?.addEventListener("click", () => shift(-1));
  document.getElementById("month-next")?.addEventListener("click", () => shift(1));
  document.getElementById("print-times")?.addEventListener("click", () => window.print());
  draw();
}

function label(name) {
  return PRAYER_LABELS[name] || name;
}
