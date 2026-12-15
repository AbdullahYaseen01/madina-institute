import { esc, safeHref, trapFocus } from "./util.js";
import { icon } from "./icons.js";
import { getState } from "./store.js";

const SUGGESTIONS = [
  "What programs do you offer?",
  "When is Sunday School?",
  "Where are you located?",
  "How can I donate?",
  "What is Qard-e-Hasana?",
  "How do I volunteer?",
];

const RULING = /\b(is (this|it|that) (haram|halal|permissible)|is (music|food|this) haram|fatwa|religious ruling|what is the ruling|hukm)\b/i;

export function answerQuestion(question, state = getState()) {
  const q = question.trim();
  if (!q) return { text: "Ask about a program, event, or how to visit.", links: [] };
  if (RULING.test(q)) {
    return { text: state.settings.chatRedirect, links: [{ href: "/contact", label: "Contact the masjid" }] };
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

export function chatPanel(state) {
  return `<section class="chat-panel" id="ask-panel" role="dialog" aria-labelledby="ask-title" hidden>
    <div class="chat-head"><h2 id="ask-title">Ask Madina</h2><button class="icon-btn light" type="button" data-chat-close aria-label="Close">${icon("close")}</button></div>
    <div class="chat-log" aria-live="polite">
      <div class="bubble">Assalamu alaikum. I can answer from this website’s programs, events and visiting information. I am not a live AI service.</div>
    </div>
    <div class="suggest">${SUGGESTIONS.map((item) => `<button type="button" data-suggest="${esc(item)}">${esc(item)}</button>`).join("")}</div>
    <form class="chat-form"><label class="sr" for="ask-input">Your question</label><input id="ask-input" name="q" autocomplete="off" placeholder="Ask about the institute"><button class="btn btn-small" type="submit">Send</button></form>
    <p class="disclaimer">${esc(state.settings.chatRedirect)}</p>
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
    const html = `<div class="bubble ${who || ""}"><p>${esc(text)}</p>${(links || []).map((link) => `<p><a href="${safeHref(link.href)}">${esc(link.label)}</a></p>`).join("")}</div>`;
    log.insertAdjacentHTML("beforeend", html);
    log.scrollTop = log.scrollHeight;
  }
  function ask(text) {
    push(text, [], "user");
    const result = answerQuestion(text);
    push(result.text, result.links, "");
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
