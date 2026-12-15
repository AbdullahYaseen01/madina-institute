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
  const hidden = localStorage.getItem("madina-prayer-hidden") === "1";
  const now = new Date();
  const next = nextPrayer(now, state.settings);
  const { times } = timesForInstant(now, state.settings);
  card.innerHTML = `<div class="prayer-top">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
        <h2 id="prayer-heading">${icon("mosque")} Prayer times</h2>
      </div>
      <p class="prayer-date">${formatGregorian(now)} · ${formatHijri(now, state.settings.hijriOffset)} · Oakville, ON</p>
      <div class="prayer-count"><span data-next-label>${label(next.name)} in</span><strong data-countdown>${countdown(next.at, now)}</strong></div>
    </div>
    <div class="prayer-body" ${hidden ? "hidden" : ""}>
      <div class="prayer-pills">${PRAYERS.map((name) => `<div class="pill ${name === next.name ? "is-next" : ""}" data-prayer="${name}">
        <span>${PRAYER_LABELS[name]}</span><strong>${formatTime(times[name])}</strong>
      </div>`).join("")}</div>
      <ul class="prayer-extra">
        <li>Sunrise ${formatTime(times.sunrise)} · ${state.settings.asrMethod === "hanafi" ? "Hanafi" : "standard"} Asr · ${escNote(state.settings.calculation)}</li>
        <li>Iqamah demonstration: Fajr +${state.settings.iqamahOffsets.fajr} min (${formatTime(iqamahAt(times.fajr, state.settings.iqamahOffsets.fajr))}). Confirm with the masjid.</li>
        <li>${(state.settings.jumuah || []).length ? (state.settings.jumuah || []).map((session) => `${session.label}${session.time ? ` · ${session.time}` : ""}`).join("; ") : "Jumu'ah clock times are not published."} Kahf recitation is Fridays at 11:30 a.m.</li>
      </ul>
      <div class="prayer-actions">
        <button type="button" data-prayer-toggle aria-expanded="${!hidden}">${hidden ? "Show times" : "Hide times"}</button>
        <a href="/prayer-times">Full prayer and iqamah schedule</a>
      </div>
    </div>`;
  card.querySelector("[data-prayer-toggle]")?.addEventListener("click", () => {
    localStorage.setItem("madina-prayer-hidden", hidden ? "0" : "1");
    paintPrayer(getState());
  });
  paintHeroTimes(state, times);
}

function paintHeroTimes(state, times) {
  const box = document.querySelector("[data-hero-times]");
  if (!box) return;
  const active = document.querySelector(".hero-copy:not([hidden]) [data-hero-times]") || box;
  if (!active.childElementCount) {
    active.innerHTML = PRAYERS.map((name) => `<div class="hero-time" data-hero-prayer="${name}"><span>${PRAYER_LABELS[name]}</span><strong>${formatTime(times[name])}</strong></div>`).join("");
  }
}

function startClock() {
  clockTimer = window.setInterval(() => {
    const state = getState();
    const card = document.getElementById("prayer-card");
    if (!card) return;
    const now = new Date();
    const next = nextPrayer(now, state.settings);
    const labelNode = card.querySelector("[data-next-label]");
    const countNode = card.querySelector("[data-countdown]");
    if (labelNode) labelNode.textContent = `${label(next.name)} in`;
    if (countNode) countNode.textContent = countdown(next.at, now);
    card.querySelectorAll("[data-prayer]").forEach((pill) => pill.classList.toggle("is-next", pill.dataset.prayer === next.name));
    if (next.at.getTime() - now.getTime() < 0) paintPrayer(state);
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
    paintPrayer(getState());
  };
  const sync = () => {
    clearInterval(heroTimer);
    if (button) {
      button.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
      button.innerHTML = icon(paused ? "play" : "pause");
    }
    if (!paused) heroTimer = window.setInterval(() => show(index + 1), 7000);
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
    document.getElementById("jumuah-block").innerHTML = `<h2 style="margin-top:28px">Jumu'ah</h2><p>${sessions.length ? sessions.map((session) => `${session.label}${session.time ? ` at ${session.time}` : ""}`).join("; ") : state.settings.jumuahNote}</p>`;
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

function escNote(value) {
  return String(value ?? "").replace(/[&<>]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[char]));
}
