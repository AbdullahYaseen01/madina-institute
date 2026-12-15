import { esc, campaignMath, cad } from "./util.js";
import { icon, mark, prayerBackdrop, prayerScene, star } from "./icons.js";
import { badgeParts, formatEventWhen } from "./schedule.js";

export function renderHome(state) {
  const programs = state.programs.filter((item) =>
    ["sunday-school", "foundational-islamic-studies", "quran-academy"].includes(item.slug)
  );
  const math = campaignMath(state.campaign);
  return `<div class="hero-block"><section class="hero" aria-roledescription="carousel" aria-label="Highlights">
    <div class="hero-shade"></div>
    <div class="hero-pattern pattern"></div>
    ${state.banners.map((banner, index) => `<div class="hero-slide ${index === 0 ? "is-on" : ""}" data-slide="${index}" aria-hidden="${index === 0 ? "false" : "true"}">
      ${banner.vector === "prayer" ? `<div class="hero-vector">${prayerBackdrop()}</div>` : `<img src="${esc(banner.image)}" alt="${esc(banner.alt)}">`}
    </div>`).join("")}
    <div class="wrap hero-inner">
      <div class="hero-stage">
        ${state.banners.map((banner, index) => `<div class="hero-copy" data-copy="${index}" ${banner.hideWidget ? "data-hide-widget" : ""} ${index === 0 ? "" : "hidden"}>
          <div class="hero-copy-text">
            <p class="eyebrow">${star()} ${esc(banner.eyebrow)}</p>
            <h1>${esc(banner.title)}</h1>
            <p class="lead">${esc(banner.lead)}</p>
            ${banner.kind === "prayer" ? `<div class="hero-times" data-hero-times></div>` : ""}
            <div class="hero-actions">
              <a class="btn btn-white" href="${esc(banner.primary.href)}">${esc(banner.primary.label)}</a>
              <a class="btn btn-white-outline" href="${esc(banner.secondary.href)}">${esc(banner.secondary.label)}</a>
            </div>
          </div>
          ${banner.vector === "prayer" ? `<div class="prayer-art">${prayerScene()}</div>` : ""}
        </div>`).join("")}
        <div class="hero-controls">
          <button class="icon-btn light" type="button" data-hero="prev" aria-label="Previous slide">${icon("arrow")}</button>
          <button class="icon-btn light" type="button" data-hero="next" aria-label="Next slide">${icon("arrow")}</button>
          <div class="dashes">${state.banners.map((_, index) => `<button class="dash ${index === 0 ? "is-on" : ""}" type="button" data-hero-dot="${index}" aria-label="Show slide ${index + 1}"></button>`).join("")}</div>
          <button class="icon-btn light" type="button" data-hero="pause" aria-label="Pause slideshow">${icon("pause")}</button>
        </div>
      </div>
    </div>
  </section>
  <div class="wrap prayer-slot">
    <aside class="prayer-card" id="prayer-card" aria-labelledby="prayer-heading"></aside>
  </div></div>
  <div class="wrap">
    <nav class="quick-links" aria-label="Quick links">
      <a href="/programs">${mark("learn")}<span><h2>Learn</h2><p>Educational programs<br>for all ages</p></span></a>
      <a href="/events">${mark("people")}<span><h2>Participate</h2><p>Join events and<br>community activities</p></span></a>
      <a href="/donate">${mark("give")}<span><h2>Give</h2><p>Support our programs<br>and community services</p></span></a>
      <a href="/volunteer">${mark("volunteer")}<span><h2>Volunteer</h2><p>Make a difference<br>in our community</p></span></a>
    </nav>
  </div>
  <section class="section bg-mist pattern quote-band">
    <div class="wrap">
      <p class="bismillah" lang="ar" dir="rtl">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
      <figure>
        <blockquote>“${esc(state.quote.text)}”</blockquote>
        <figcaption>${esc(state.quote.source)}</figcaption>
      </figure>
    </div>
  </section>
  <section class="section">
    <div class="wrap home-pair">
      <div class="home-col home-services">
        <div>
          <h2>Community Services</h2>
          <p>Supporting individuals and families through meaningful<br>programs and care.</p>
        </div>
        <div class="svc-grid">${HOME_SERVICES.map(([slug, logo, label]) =>
          `<a class="svc-card" href="/services/${slug}">${mark(logo, 1.5)}<h3>${label}</h3></a>`
        ).join("")}</div>
        <p><a class="more" href="/services">View All Services ${icon("arrow")}</a></p>
      </div>
      <div class="home-col home-events">
        <div>
          <div class="home-events-head">
            <h2>Upcoming Events</h2>
            <a href="/events">View All Events ${icon("arrow")}</a>
          </div>
          <p>Join us for community gatherings, educational talks<br>and special programs.</p>
        </div>
        <div class="home-event-list">${HOME_EVENTS.map(([month, day, title, text]) => `<a class="home-event" href="/events">
          <span class="home-event-date"><span>${month}</span><strong>${day}</strong></span>
          <span><h3>${title}</h3><p>${text}</p></span>
          <span class="home-event-arrow">${icon("arrow")}</span>
        </a>`).join("")}</div>
      </div>
    </div>
  </section>
  <section class="section bg-navy pattern" aria-labelledby="campaign-heading">
    <div class="wrap campaign">
      <div>
        <p class="eyebrow">${star()} Give</p>
        <h2 id="campaign-heading">${esc(state.campaign.title)}</h2>
        <p class="lead">${esc(state.campaign.summary)}</p>
      </div>
      <div class="progress-card">
        <h3>Amount remaining</h3>
        <p class="amount">${cad(math.remaining)}</p>
        <div class="bar" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(math.progress)}" aria-label="Share paid"><span style="width:${math.progress}%"></span></div>
        <p class="meta" style="margin-top:12px">${cad(math.paid)} paid of ${cad(math.property)}</p>
        <p style="margin-top:8px">Thank you for helping secure a home for worship, learning and service.</p>
        <div class="hero-actions">
          <a class="btn" href="/donate">Donate Now</a>
          <a class="btn btn-outline" href="/qard-hasana">About the campaign</a>
        </div>
      </div>
    </div>
  </section>
  <section class="section pattern bg-mist home-programs" aria-labelledby="programs-heading">
    <div class="wrap">
      <div class="section-head">
        <div><p class="eyebrow">${star()} Programs</p><h2 id="programs-heading">Our educational programs</h2><p>Programs to deepen faith, build knowledge and strengthen our community.</p></div>
        <a class="more" href="/programs">View all programs ${icon("arrow")}</a>
      </div>
      <div class="program-grid home">${programs.map(programCard).join("")}</div>
    </div>
  </section>
`;
}

export function posterFrame(program, contain = program.fit === "contain") {
  const src = esc(program.image);
  const alt = esc(program.alt);
  const photo = `<img src="${src}" alt="${alt}">`;
  return `<div class="arch"><div class="program-photo${contain ? " contain" : ""}">${photo}</div></div>`;
}

export function programCard(program) {
  return `<a class="program-card" href="/programs/${esc(program.slug)}" data-audience="${esc(program.audience)}" data-text="${esc(`${program.title} ${program.summary}`.toLowerCase())}">
    ${posterFrame(program)}
    <div class="copy"><h3>${esc(program.title)}</h3><p>${esc(program.summary)}</p><div class="rule"></div>
    ${(program.meta || []).map((line) => `<p class="meta">${esc(line)}</p>`).join("")}
    <span class="more">Learn more ${icon("arrow")}</span></div>
  </a>`;
}

const HOME_EVENTS = [
  ["MAR", "22", "Community Iftar Gathering", "An evening of reflection, unity and community."],
  ["APR", "05", "Islamic Lecture Series", "A weekly series on key topics in Islam."],
  ["APR", "20", "Family Community Day", "Activities, learning and connection for all ages."],
];

const HOME_SERVICES = [
  ["nikah-marriage", "ring", "Nikah &amp;<br>Marriage"],
  ["counselling", "counselling", "Counselling<br>&amp; Support"],
  ["new-muslim-support", "new-muslim", "New Muslim<br>Support"],
  ["facility-rentals", "building", "Facility<br>Rentals"],
  ["food-bank", "food", "Food Bank"],
  ["mosque-tours", "mosque", "Mosque<br>Tours"],
];

const SERVICE_PHOTOS = {
  "food-bank": { src: "/images/food-bank.jpg", fit: "poster" },
  "nikah-marriage": { src: "/images/community.jpg", fit: "cover" },
  counselling: { src: "/images/kahf.jpg", fit: "poster" },
  "new-muslim-support": { src: "/images/seerah.jpg", fit: "poster" },
  "facility-rentals": { src: "/images/outdoor-sign.png", fit: "cover" },
  "mosque-tours": { src: "/images/gathering.jpg", fit: "hall" },
};

export function serviceTile(service) {
  const photo = SERVICE_PHOTOS[service.slug] || { src: "/images/gathering.jpg", fit: "cover" };
  return `<a class="service-tile" href="/services/${esc(service.slug)}"><img class="${photo.fit}" src="${photo.src}" alt=""><h3>${esc(service.title)}</h3></a>`;
}

export function eventRow(event) {
  const badge = badgeParts(event);
  return `<a class="event-row" href="/events/${esc(event.slug)}">
    <span class="date-badge"><span>${esc(badge.month)}</span><strong>${esc(badge.day)}</strong></span>
    <span><h3>${esc(event.title)}</h3><p>${esc(formatEventWhen(event))}</p></span>
    ${icon("arrow")}
  </a>`;
}
