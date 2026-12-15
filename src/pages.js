import { getState } from "./store.js";
import { esc, cad, campaignMath } from "./util.js";
import { star } from "./icons.js";
import { renderHome, programCard, serviceTile, eventRow } from "./home.js";
import { renderForm, formIsOpen } from "./forms.js";
import { renderAdmin } from "./admin.js";
import { badgeParts, eventStatus, formatEventWhen, toIcs } from "./schedule.js";
import curriculum from "./data/curriculum.json" with { type: "json" };

const ALIASES = {
  "/qard-hasan": "/qard-hasana",
  "/apply-now": "/apply",
  "/job-board": "/careers",
  "/faq": "/faqs",
  "/faqs/": "/faqs",
  "/ramadan": "/ramadan-2027",
  "/seniors-forum-launch": "/seniors-forum",
  "/about-us": "/about",
  "/services/food-bank": "/food-bank",
};

export function resolve(pathname) {
  const clean = decodeURIComponent(pathname.split("?")[0]).replace(/\/$/, "") || "/";
  const mapped = ALIASES[clean] || clean;
  return { path: mapped, redirect: mapped !== clean };
}

export function renderPath(path) {
  const state = getState();
  const found = match(path, state);
  return found || { title: "Page not found", html: notFound() };
}

function match(path, state) {
  if (path === "/") return { title: "Madina Institute", html: renderHome(state) };
  if (path === "/about") return page("About", about(state));
  if (path === "/programs") return page("Programs", programs(state));
  if (path.startsWith("/programs/")) return programDetail(state, path.split("/")[2]);
  if (path === "/events") return page("Events", events(state));
  if (path.startsWith("/events/")) return eventDetail(state, path.split("/")[2]);
  if (path === "/services") return page("Services", services(state));
  if (path.startsWith("/services/")) return serviceDetail(state, path.split("/")[2]);
  if (path === "/donate") return page("Donate", donate(state));
  if (path === "/qard-hasana") return page("Qard-e-Hasana", qard(state));
  if (path === "/ramadan-2027") return page("Ramadan 2027", ramadan(state));
  if (path === "/prayer-times") return page("Prayer times", prayerPage());
  if (path === "/apply") return page("Apply", formPage(state, "apply", "Apply"));
  if (path === "/curriculum") return page("Curriculum", curriculumPage());
  if (path === "/faqs") return page("FAQs", faqs(state));
  if (path === "/food-bank") return serviceDetail(state, "food-bank", "Food bank");
  if (path === "/seniors-forum") return page("Seniors", seniors());
  if (path === "/volunteer") return page("Volunteer", volunteer(state));
  if (path === "/careers") return page("Careers", careers(state));
  if (path.startsWith("/careers/")) return jobDetail(state, path.split("/")[2]);
  if (path === "/location") return page("Location", location(state));
  if (path === "/contact") return page("Contact", formPage(state, "contact", "Contact"));
  if (path.startsWith("/forms/")) return standaloneForm(state, path.split("/")[2]);
  if (path === "/admin" || path.startsWith("/admin/")) return page("CMS Demo", renderAdmin(path, state));
  return null;
}

function page(title, html) {
  return { title: `${title} | Madina Institute`, html };
}

function hero(eyebrow, title, lead) {
  return `<section class="page-hero pattern"><div class="wrap"><p class="eyebrow">${star()} ${esc(eyebrow)}</p><h1>${esc(title)}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}</div></section>`;
}

function about(state) {
  return `${hero("About", "Calm. Trusted. Welcoming.", "A home in Oakville for worship, learning and service.")}
  <section class="section"><div class="wrap split">
    <div class="prose">
      <h2>Our vision</h2>
      <p>${esc(state.settings.vision)}</p>
      <p>Madina Institute seeks to bring hope, growth and opportunity to all human beings as a place of deep theological reflection. People can be both seekers of knowledge and believers of faith, each solidifying the other.</p>
      <h2>Brief history</h2>
      <p>Madina Institute Canada is a private, not-for-profit institution in Oakville. Since its inception, Shaykh Muhammad al-Ninowy has been committed to making the traditional Islamic sciences accessible, and to calling people back to the Quran and the authentic Sunnah, with tolerance, peace and compassion.</p>
      <p>Shaykh Ninowy has been part of the North American community since 2000, teaching on weekends and delivering sermons at Al-Madina Islamic Center in Norcross, Georgia. Increased interest from students led him to found and register Madina Institute in 2012.</p>
      <p>The Qard Hasan page describes Dr. Muhammad bin Yahya al-Ninowy as a scholar who bridges traditional Islamic sciences and modern medicine. A placeholder biography on the current About page was lorem ipsum and has been removed. No further biography is invented here.</p>
      <h2>Theological approach</h2>
      <p>Madina Institute adheres to the methodology of Ahl al-Sunnah. It teaches the Ash'ari, Maturidi and Athari schools of theology, and upholds the Hanafi, Shafi'i, Maliki and Hanbali schools of law. Hanafi and Shafi study is part of the curriculum.</p>
      <h2>Non-violence and compassion</h2>
      <p>The institute teaches that thinking, rather than blind following, matters in forming leaders, and that unconditional compassion is a foundation of the religion. Violence, whether verbal, intellectual or physical, is described as contrary to the core message of Islam.</p>
      <h2>Women in leadership</h2>
      <p>The current About page says Madina Institute has women in management, teaching, design, marketing and social events. It does not name those sisters. This demo does not add names.</p>
      <h2>Our approach</h2>
      <p>Every human being is uniquely created and called for a purpose. The institute says it helps students discover, develop and deploy that calling.</p>
    </div>
    <aside class="card">
      <img src="/images/outdoor-sign.png" alt="The outdoor Madina Institute and Masjid sign at the Oakville centre.">
      <h2 style="margin-top:16px">Oakville centre</h2>
      <p>520 Speers Rd, Oakville, ON L6K 2G3. The Qard Hasan page describes a 20,000 square foot space on 2 acres, used for worship, Quran and Arabic classes, summer camps and halaqas.</p>
      <p><a class="more" href="/location">Visit and directions</a></p>
    </aside>
  </div></section>
  <section class="section bg-mist pattern"><div class="wrap">
    <p class="eyebrow">${star()} What guides the work</p>
    <h2>Approach and values</h2>
    <div class="value-grid">
      <article class="card"><h3>Hope and growth</h3><p>${esc(state.settings.vision)}</p></article>
      <article class="card"><h3>Traditional schools</h3><p>Ahl al-Sunnah, with the Ash'ari, Maturidi and Athari schools of theology, and the four schools of law. Hanafi and Shafi study is part of the curriculum.</p></article>
      <article class="card"><h3>Compassion</h3><p>The institute says unconditional compassion is a foundation of the religion, and that violence, whether verbal, intellectual or physical, is contrary to the core message of Islam.</p></article>
      <article class="card"><h3>Women in the work</h3><p>The current About page says sisters serve in management, teaching, design, marketing and social events. It does not name them, so this demo does not add names.</p></article>
    </div>
  </div></section>
  <section class="section"><div class="wrap">
    <h2>From the current website</h2>
    <div class="card-grid" style="margin-top:20px">${state.testimonials.map((item) => `<figure class="card"><blockquote>“${esc(item.quote)}”</blockquote><figcaption class="meta" style="margin-top:12px">${esc(item.name)}</figcaption><p>${esc(item.note)}</p></figure>`).join("")}</div>
  </div></section>`;
}

function programs(state) {
  return `${hero("Learn", "Programs", "Search the programs published for the Oakville centre.")}
  <section class="section"><div class="wrap">
    <label class="sr" for="program-search">Search programs</label>
    <input class="search" id="program-search" type="search" placeholder="Search programs" data-filter="programs">
    <div class="filters" data-filter-group="audience">${["All", "Children", "Youth", "Adults", "Sisters", "Community"].map((label, index) => `<button type="button" class="${index === 0 ? "is-on" : ""}" data-audience="${label}">${label}</button>`).join("")}</div>
    <div class="program-grid" id="program-results">${state.programs.map(programCard).join("")}</div>
    <p class="empty" id="program-empty" hidden>No programs match that search.</p>
  </div></section>`;
}

function programDetail(state, slug) {
  const program = state.programs.find((item) => item.slug === slug);
  if (!program) return null;
  return page(program.title, `${hero("Program", program.title, program.summary)}
    <section class="section"><div class="wrap split">
      <div class="prose">
        ${program.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("")}
        ${(program.tracks || []).map(([name, text]) => `<h3>${esc(name)}</h3><p>${esc(text)}</p>`).join("")}
        <h2>Published details</h2>
        <table class="facts">${(program.facts || []).map(([key, value]) => `<tr><th>${esc(key)}</th><td>${esc(value)}</td></tr>`).join("")}</table>
        <p><a class="btn" href="/apply">Program interest form</a></p>
        <h2>Other programs</h2>
        <ul>${state.programs.filter((item) => item.slug !== program.slug).map((item) => `<li><a href="/programs/${esc(item.slug)}">${esc(item.title)}</a></li>`).join("")}</ul>
      </div>
      <div class="arch"><div class="program-photo contain"><img src="${esc(program.image)}" alt="${esc(program.alt)}"></div></div>
    </div></section>`);
}

function events(state) {
  return `${hero("Participate", "Events", "Upcoming items use the next real date of a published weekly or monthly schedule. Historical dates stay in the past.")}
  <section class="section"><div class="wrap">
    <div class="filters" data-filter-group="when">
      <button type="button" class="is-on" data-when="upcoming">Upcoming</button>
      <button type="button" data-when="past">Past</button>
      <button type="button" data-when="all">All</button>
    </div>
    <div class="event-list" id="event-results">${state.events.map((event) => `<div data-status="${eventStatus(event)}">${eventRow(event)}</div>`).join("")}</div>
    <p class="empty" id="event-empty" hidden>No events in this view.</p>
  </div></section>`;
}

function eventDetail(state, slug) {
  const event = state.events.find((item) => item.slug === slug);
  if (!event) return null;
  const form = state.forms.find((item) => item.slug === "event-registration");
  const status = eventStatus(event);
  return page(event.title, `${hero(status === "past" ? "Past event" : "Event", event.title, event.summary)}
    <section class="section"><div class="wrap split">
      <div class="prose">
        <p class="meta">${esc(formatEventWhen(event))}</p>
        <p>${esc(event.place)}</p>
        ${event.historical ? `<p class="note">This date is kept from the Ramadan 1445/2024 page. It is not listed as a 2027 event.</p>` : ""}
        <p>${event.sourced ? "Schedule text comes from the current website or its published posters." : "Demonstration entry."}</p>
        <button class="btn btn-outline" type="button" id="add-calendar">Add to calendar</button>
      </div>
      <div class="card" data-ics="${esc(event.slug)}">
        <h2>Registration demonstration</h2>
        ${status === "past" ? `<p>This event is in the past, so registration is closed.</p>` : renderForm(form, { event: event.title })}
      </div>
    </div></section>`);
}

function services(state) {
  return `${hero("Care", "Community services", "Each tile opens a page. Where the current site has no detail, the page says so.")}
  <section class="section"><div class="wrap service-grid">${state.services.map(serviceTile).join("")}</div></section>`;
}

function serviceDetail(state, slug, label) {
  const service = state.services.find((item) => item.slug === slug);
  if (!service) return null;
  return page(label || service.title, `${hero("Service", service.title, service.summary)}
    <section class="section"><div class="wrap split">
      <div class="prose">
        ${service.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("")}
      </div>
      <aside class="card">
        <h2>Ask the office</h2>
        <p>520 Speers Rd, Oakville, ON L6K 2G3</p>
        <p><a href="mailto:info@madinainstitute.ca">info@madinainstitute.ca</a></p>
        <p><a href="tel:+16475350896">+1 647-535-0896</a></p>
        <p><a class="btn" href="/contact">Contact form</a></p>
        ${service.slug === "food-bank" ? `<p><a class="more" href="/events/madina-mercy-food-bank">Friday food-bank time</a></p>` : ""}
        ${service.slug === "mosque-tours" ? `<p><a class="more" href="/location">Map and directions</a></p>` : ""}
      </aside>
    </div></section>`);
}

function donate(state) {
  return `${hero("Give", "Donate", "This page demonstrates the gift flow. It does not take a card or contact a payment service.")}
  <section class="section"><div class="wrap split">
    <form class="card form" id="donate-demo">
      <h2>Demonstration gift</h2>
      <label class="field"><span>Designation</span>
        <select name="designation"><option>Where most needed</option><option>Qard-e-Hasana</option><option>Food bank</option><option>Education</option></select>
      </label>
      <div class="filters" id="amounts">${[25, 50, 100, 250].map((amount) => `<button type="button" data-amount="${amount}">${cad(amount)}</button>`).join("")}</div>
      <label class="field"><span>Other amount (CAD)</span><input name="amount" inputmode="decimal" value="50"></label>
      <button class="btn" type="submit">Review demonstration</button>
      <p id="donate-result" role="status"></p>
    </form>
    <div class="prose">
      <h2>Checkout stays off</h2>
      <p>The current website links to DonorChoice. A Stripe payment link is also present in the site content. The handoff names Clover, but no Clover address was found. Those references are kept in the CMS demo. None of them is opened from this page.</p>
      <p>When a real checkout is connected later, tax receipts will be issued by that platform, not by this website. This demo cannot produce a genuine receipt.</p>
      <p><a class="more" href="/qard-hasana">Read about the campaign</a></p>
    </div>
  </div></section>`;
}

function qard(state) {
  const math = campaignMath(state.campaign);
  return `${hero("Campaign", "Qard-e-Hasana", "Securing the Oakville home.")}
  <section class="section"><div class="wrap split">
    <div class="prose">
      <p>The current Qard Hasan page says Madina Institute Canada is in a rent-to-lease arrangement at 520 Speers Rd and wants to move from leasing to ownership.</p>
      <p>It states a property value of $5.4 million, $1 million already paid, and $4.4 million remaining. The same figures are the handoff’s demonstration numbers. Treat them as sample figures awaiting confirmation.</p>
      <p>The page offers two published paths: a tax-deductible donation, described there as the Ansar club, and a qard hasan with a stated minimum of $50,000, a formal agreement, and repayment within 3 years. This demo does not collect either one.</p>
      <p>The page also quotes a verse about lending to Allah a good loan, as published on madinainstitute.ca. It is not re-translated here.</p>
      <p><a class="btn" href="/donate">Donate Now</a></p>
    </div>
    <div class="progress-card">
      <h3>Amount remaining</h3>
      <p class="amount">${cad(math.remaining)}</p>
      <div class="bar"><span style="width:${math.progress}%"></span></div>
      <p class="meta">${Math.round(math.progress)}% of the published property value is marked paid.</p>
    </div>
  </div></section>`;
}

function ramadan() {
  const blocks = [
    ["Daily iftar", "Iftar times, the menu and whether iftar is daily or on selected nights have not been published for 2027."],
    ["Last ten nights", "The last ten nights program, including any i'tikaf notes, will be added when the masjid announces them."],
    ["Taraweeh", "A 2024 page said Taraweeh was every night at 9:00 PM with a qari from Madinah. That schedule is not copied forward as the 2027 plan."],
    ["Imam and short videos", "No 2027 imam assignments or recordings are published. Nothing is invented here."],
    ["Preparation", "Preparation classes or videos will appear here when the institute publishes them."],
  ];
  const form = getState().forms.find((item) => item.slug === "iftar-support");
  return `${hero("Ramadan 2027", "A Ramadan home, ready for the announcement", "The developer handoff expects Ramadan in early February 2027. That is a planning note, not a confirmed start date.")}
  <section class="section"><div class="wrap card-grid">${blocks.map(([title, text]) => `<article class="card"><h2>${esc(title)}</h2><p>${esc(text)}</p><p class="meta">Details to be announced</p></article>`).join("")}</div></section>
  <section class="section bg-mist pattern"><div class="wrap split">
    <div>${renderForm(form)}</div>
    <div class="prose">
      <h2>Giving</h2>
      <p>Iftar sponsorship and sadaqah options will use the same inactive demonstration as the donate page. No payment is taken.</p>
      <p><a class="btn" href="/donate">Donation demonstration</a></p>
      <h2>Questions</h2>
      <details open><summary>Are the dates confirmed?</summary><p>No. The masjid will announce them.</p></details>
      <details><summary>Can I book an iftar now?</summary><p>Not on this demo. The form does not reserve a night.</p></details>
    </div>
  </div></section>`;
}

function prayerPage() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit" }).formatToParts(now);
  const bag = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${hero("Prayer", "Monthly timetable", "Calculated for Oakville with ISNA and standard Asr. Iqamah offsets are a demonstration.")}
  <section class="section"><div class="wrap">
    <div class="filters no-print">
      <button type="button" id="month-prev">Previous month</button>
      <strong id="month-label" data-year="${bag.year}" data-month="${Number(bag.month)}"></strong>
      <button type="button" id="month-next">Next month</button>
      <button type="button" id="print-times">Print</button>
    </div>
    <div id="month-table"></div>
    <div id="jumuah-block"></div>
    <p class="note">Times are calculated in the browser for 43.4675, -79.6877 in America/Toronto. They are not from a live prayer API. Confirm the timetable and iqamah with the masjid.</p>
  </div></section>`;
}

function formPage(state, slug, title) {
  const form = state.forms.find((item) => item.slug === slug);
  const closed = formIsOpen(form);
  return `${hero(title, form.title, form.intro)}<section class="section"><div class="wrap" style="max-width:760px">${closed ? `<p class="note">${esc(closed)}</p>` : renderForm(form)}</div></section>`;
}

function standaloneForm(state, slug) {
  const form = state.forms.find((item) => item.slug === slug);
  if (!form) return null;
  return page(form.title, formPage(state, slug, form.title));
}

function curriculumPage() {
  const sections = curriculum.sections.map((section) => `<article class="card">
    <h2>${esc(section.title)}</h2>
    ${section.intro ? `<p>${esc(section.intro)}</p>` : ""}
    ${(section.subjects || []).map((subject) => `<details><summary>${esc(subject.title)}</summary><div class="prose" style="padding:8px 0 12px">${paragraphs(subject.body)}</div></details>`).join("")}
  </article>`).join("");
  return `${hero("Curriculum", "Foundational studies", esc(curriculum.note))}
  <section class="section"><div class="wrap stack">
    <label class="sr" for="curr-search">Search curriculum</label>
    <input class="search" id="curr-search" type="search" placeholder="Search subjects" data-filter="curriculum">
    <div id="curriculum-list" class="stack">${sections}</div>
  </div></section>`;
}

function paragraphs(text) {
  return String(text || "").split(/\n{2,}/).map((part) => `<p>${esc(part.trim())}</p>`).join("");
}

function faqs(state) {
  const groups = [...new Set(state.faqs.map((item) => item.cat))];
  return `${hero("Help", "FAQs", "Answers below are taken from the current website.")}
  <section class="section"><div class="wrap">
    <input class="search" id="faq-search" type="search" placeholder="Search questions" data-filter="faq">
    ${groups.map((group) => `<h2 style="margin:28px 0 12px">${esc(group)}</h2><div class="stack">${state.faqs.filter((item) => item.cat === group).map((item) => `<details data-faq="${esc(`${item.q} ${item.a}`.toLowerCase())}"><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`).join("")}</div>`).join("")}
    <p class="empty" id="faq-empty" hidden>No matching questions.</p>
  </div></section>`;
}

function seniors() {
  return `${hero("Community", "Madina Seniors", "A program for elder members of the community.")}
  <section class="section"><div class="wrap prose">
    <p>Madina Seniors is described as a Madina Institute Canada initiative for health, wellness, spiritual growth and social connection. The page says the institute collaborates with the Seniors Forum of Canada.</p>
    <h2>What is offered</h2>
    <p>Regular get-togethers, health seminars, spiritual sessions, and halal meals on wheels. The forum is described as sharing medical, psychological and social information, government and NGO updates, and notices of senior events.</p>
    <p>The page asks interested people to write to admin@madinainstitute.ca. General enquiries can also use info@madinainstitute.ca.</p>
    <p class="note">No session calendar was published on that page. Upcoming dates are not invented here.</p>
    <p><a class="btn" href="/contact">Contact</a></p>
  </div></section>`;
}

function volunteer(state) {
  return `${hero("Serve", "Volunteer", "Help with events, administration or education.")}
  <section class="section"><div class="wrap split">
    <div class="prose">
      <p>The current volunteer page welcomes people of all ages and backgrounds to assist with events, administration and educational programs.</p>
      <p>A separate Ramadan volunteer request exists on the current site. 2027 volunteer roles are not confirmed, so they are not listed as open jobs.</p>
    </div>
    <div>${renderForm(state.forms.find((item) => item.slug === "volunteer"))}</div>
  </div></section>`;
}

function careers(state) {
  return `${hero("Work", "Careers", "Listings keep the dates that were published.")}
  <section class="section"><div class="wrap stack">${state.jobs.map((job) => `<a class="card" href="/careers/${esc(job.slug)}"><h2>${esc(job.title)}</h2><p class="meta">${esc(job.status === "closed" ? "Closed" : "Open")}</p><p>${esc(job.summary)}</p></a>`).join("") || `<p class="empty">No positions are posted.</p>`}</div></section>`;
}

function jobDetail(state, slug) {
  const job = state.jobs.find((item) => item.slug === slug);
  if (!job) return null;
  return page(job.title, `${hero(job.status === "closed" ? "Closed posting" : "Role", job.title, job.summary)}
    <section class="section"><div class="wrap prose">
      <p>${esc(job.location)}</p>
      ${job.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("")}
      ${job.status === "closed" ? `<p class="note">The published deadline has passed. This demo will not take a new application for it.</p>` : ""}
    </div></section>`);
}

function location(state) {
  const settings = state.settings;
  return `${hero("Visit", "Find the centre", settings.address)}
  <section class="section"><div class="wrap split">
    <div class="prose">
      <p><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a></p>
      <p><a href="tel:${esc(settings.phoneTel)}">${esc(settings.phone)}</a></p>
      <p class="note">The outdoor sign photograph also shows (905) 582-2222. This demo uses +1 647-535-0896, which is printed on the Sunday School flyer and supplied for the new site. Please confirm the public number.</p>
      <p>Office hours were not published. Prayer times are on the prayer page.</p>
      <p><a class="btn" href="${esc(settings.maps)}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a></p>
    </div>
    <img src="/images/outdoor-sign.png" alt="Madina Institute and Masjid sign beside the Oakville building.">
  </div></section>`;
}

function notFound() {
  return `${hero("404", "We can’t find that page", "The link may be old. Try one of these.")}
  <section class="section"><div class="wrap hero-actions">
    <a class="btn" href="/">Home</a><a class="btn btn-outline" href="/programs">Programs</a><a class="btn btn-outline" href="/contact">Contact</a>
  </div></section>`;
}

export function downloadIcs(slug) {
  const event = getState().events.find((item) => item.slug === slug);
  if (!event) return;
  const blob = new Blob([toIcs(event)], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slug}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

export { badgeParts };
