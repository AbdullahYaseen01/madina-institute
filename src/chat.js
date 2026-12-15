import { esc, prefersReducedMotion, safeHref, trapFocus } from "./util.js";
import { icon } from "./icons.js";
import { getState } from "./store.js";

const SUGGESTIONS = [
  "How can I donate?",
  "Food bank",
  "Contact",
  "Prayer times",
  "Sunday School",
  "Where are you located?",
];

const RULING = /\b(is (this|it|that) (haram|halal|permissible)|is (music|food|this) haram|fatwa|religious ruling|what is the ruling|hukm)\b/i;

export function answerQuestion(question, state = getState()) {
  const q = question.trim();
  if (!q) return { text: "Ask about a program, event, or how to visit.", links: [] };
  if (RULING.test(q)) {
    return { text: state.settings.chatRedirect, links: [{ href: "/contact", label: "Contact the masjid" }] };
  }
  if (/\bqard\b/i.test(q)) {
    return { text: state.campaign.summary, links: [{ href: "/qard-hasana", label: "Qard-e-Hasana" }] };
  }
  if (/\b(donat\w*|charity|give)\b/i.test(q)) {
    return {
      text: "You can donate online (tax deductible) or offer a Qard Hasan toward owning our Oakville home.",
      links: [{ href: "/donate", label: "Ways to give" }],
    };
  }
  if (/food\s*bank/i.test(q)) {
    return {
      text: "Madina Mercy Food Bank offers a food box every Friday from 4:00 p.m. at 520 Speers Rd. Non-perishable items are for anyone facing hardship.",
      links: [{ href: "/food-bank", label: "Food bank" }],
    };
  }
  if (/\b(contact|email|phone|call)\b/i.test(q)) {
    return {
      text: `${state.settings.address}. Email ${state.settings.email} or call ${state.settings.phone}.`,
      links: [{ href: "/contact", label: "Contact" }],
    };
  }
  const docs = documents(state);
  const terms = q.toLowerCase().split(/\W+/).filter((word) => word.length > 2);
  const ranked = docs
    .map((doc) => ({ doc, score: terms.reduce((sum, term) => sum + (doc.hay.includes(term) ? 1 : 0), 0) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!ranked.length) {
    return {
      text: "I can help with programs, events, prayer times, visiting and giving. Try one of the suggestions, or contact the office.",
      links: [{ href: "/contact", label: "Contact" }, { href: "/programs", label: "Programs" }],
    };
  }
  const top = ranked.slice(0, 2);
  return {
    text: top.map((item) => item.doc.blurb).join(" "),
    links: top.map((item) => ({ href: item.doc.href, label: item.doc.title })),
  };
}

function documents(state) {
  const docs = [
    { title: "Location", href: "/location", blurb: `${state.settings.siteName} is at ${state.settings.address}.`, hay: "where location address oakville speers visit" },
    { title: "Contact", href: "/contact", blurb: `Email ${state.settings.email} or call ${state.settings.phone}.`, hay: "contact email phone call" },
    { title: "Donate", href: "/donate", blurb: "The donate page is a demonstration. No payment is taken in this preview.", hay: "donate donation give charity money" },
    { title: "Qard-e-Hasana", href: "/qard-hasana", blurb: state.campaign.summary, hay: "qard hasana campaign property loan masjid" },
    { title: "Prayer times", href: "/prayer-times", blurb: "Prayer times are calculated for Oakville with the ISNA method. Confirm iqamah with the masjid.", hay: "prayer salah fajr dhuhr asr maghrib isha time" },
    { title: "Ramadan 2027", href: "/ramadan-2027", blurb: "The Ramadan 2027 hub is ready. Dates, imams and videos are still to be announced.", hay: "ramadan iftar taraweeh 2027" },
    { title: "Volunteer", href: "/volunteer", blurb: "Volunteering supports events, education and the food bank. The form on this demo does not send an application.", hay: "volunteer help serve" },
  ];
  state.programs.forEach((program) => docs.push({
    title: program.title,
    href: `/programs/${program.slug}`,
    blurb: `${program.title}: ${program.summary} ${(program.meta || []).join(". ")}`,
    hay: `${program.title} ${program.summary} ${(program.meta || []).join(" ")} ${program.audience}`.toLowerCase(),
  }));
  state.events.forEach((event) => docs.push({
    title: event.title,
    href: `/events/${event.slug}`,
    blurb: `${event.title}: ${event.summary}`,
    hay: `${event.title} ${event.summary}`.toLowerCase(),
  }));
  state.faqs.forEach((faq) => docs.push({
    title: faq.q,
    href: "/faqs",
    blurb: faq.a,
    hay: `${faq.q} ${faq.a}`.toLowerCase(),
  }));
  state.services.forEach((service) => docs.push({
    title: service.title,
    href: `/services/${service.slug}`,
    blurb: `${service.title}: ${service.summary}`,
    hay: `${service.title} ${service.summary}`.toLowerCase(),
  }));
  return docs;
}

export function chatLauncher() {
  return `<button class="chat-launcher" type="button" aria-haspopup="dialog" aria-controls="ask-panel" aria-expanded="false">
    <i>${icon("chat")}</i><span><strong>Ask Madina</strong><small>Information assistant</small></span>
  </button>`;
}

export function chatPanel() {
  const sample = answerQuestion("How can I donate?");
  return `<section class="chat-panel" id="ask-panel" role="dialog" aria-labelledby="ask-title" hidden>
    <div class="chat-head">
      <div class="chat-brand"><i>${icon("chat")}</i><h2 id="ask-title">Madina Virtual Assistant</h2></div>
      <button class="icon-btn light" type="button" data-chat-close aria-label="Close">${icon("close")}</button>
    </div>
    <div class="chat-log" aria-live="polite">
      <div class="bubble user"><p>How can I donate?</p></div>
      <div class="bubble"><p>${esc(sample.text)}</p>${sample.links.map((link) => `<p><a href="${safeHref(link.href)}">${esc(link.label)} →</a></p>`).join("")}</div>
    </div>
    <div class="suggest">${SUGGESTIONS.map((item) => `<button type="button" data-suggest="${esc(item)}">${esc(item)}</button>`).join("")}</div>
    <form class="chat-form"><label class="sr" for="ask-input">Your question</label><input id="ask-input" name="q" autocomplete="off" placeholder="Type your question..."><button class="chat-send" type="submit" aria-label="Send">${icon("send")}</button></form>
  </section>`;
}

export function bindChat(root) {
  const launcher = root.querySelector(".chat-launcher");
  const panel = root.querySelector(".chat-panel");
  const input = root.querySelector("#ask-input");
  const log = root.querySelector(".chat-log");
  let previous = null;
  let release = () => {};
  function open(show) {
    release();
    panel.hidden = !show;
    launcher.setAttribute("aria-expanded", String(show));
    if (show) {
      previous = document.activeElement;
      release = trapFocus(panel);
      input.focus();
    } else previous?.focus?.();
  }
  function push(text, links, who) {
    const html = `<div class="bubble ${who || ""}"><p>${esc(text)}</p>${(links || []).map((link) => `<p><a href="${safeHref(link.href)}">${esc(link.label)} →</a></p>`).join("")}</div>`;
    log.insertAdjacentHTML("beforeend", html);
    log.scrollTop = log.scrollHeight;
  }
  function ask(text) {
    push(text, [], "user");
    const pending = document.createElement("div");
    pending.className = "bubble typing";
    pending.textContent = "…";
    log.append(pending);
    log.scrollTop = log.scrollHeight;
    const result = answerQuestion(text);
    window.setTimeout(() => {
      pending.remove();
      push(result.text, result.links, "");
    }, prefersReducedMotion() ? 0 : 280);
  }
  launcher.addEventListener("click", () => open(panel.hidden));
  root.querySelector("[data-chat-close]").addEventListener("click", () => open(false));
  root.querySelectorAll("[data-suggest]").forEach((button) => button.addEventListener("click", () => ask(button.dataset.suggest)));
  root.querySelector(".chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    ask(text);
  });
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") open(false);
  });
}
