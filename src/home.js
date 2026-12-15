import { esc, campaignMath, cad } from "./util.js";
import { icon, star } from "./icons.js";
import { badgeParts, eventStatus, formatEventWhen } from "./schedule.js";

function heroArt(id) {
  const scenes = {
    belong: `<circle cx="140" cy="180" r="118" fill="#fff" opacity=".06"/>
      <path fill="#f6c453" d="M186 28c18 9 30 28 30 48s-12 39-30 48c16-7 26-24 26-48s-10-41-26-48z"/>
      <path fill="#fff" d="M146 52l3.4 9 9.6.3-7.6 5.8 2.4 9.4-7.8-5.2-7.8 5.2 2.4-9.4-7.6-5.8 9.6-.3z"/>
      <path fill="#d7ecff" d="M72 292V176h112v116z"/>
      <path fill="#369ff0" d="M72 186c18-52 94-52 112 0z"/>
      <rect x="136" y="108" width="6" height="22" rx="2" fill="#f6c453"/>
      <circle cx="139" cy="102" r="6" fill="#f6c453"/>
      <path fill="#092145" opacity=".8" d="M114 292v-52a18 18 0 0 1 36 0v52z"/>
      <rect x="196" y="132" width="20" height="160" rx="4" fill="#fff"/>
      <path fill="#369ff0" d="M196 132h20l-10-26z"/>
      <circle cx="206" cy="98" r="5" fill="#f6c453"/>
      <g fill="#fff">
        <circle cx="42" cy="236" r="11"/><path d="M24 292c3-24 12-38 18-38s15 14 18 38z"/>
      </g>`,
    learn: `<circle cx="140" cy="188" r="118" fill="#fff" opacity=".06"/>
      <path fill="#f6c453" d="M140 36l6 16 16 6-16 6-6 16-6-16-16-6 16-6z"/>
      <path fill="#fff" d="M28 156h100c8 0 14 8 14 18v108H44c-10 0-16-7-16-16z"/>
      <path fill="#d7ecff" d="M252 156H152c-8 0-14 8-14 18v108h98c10 0 16-7 16-16z"/>
      <path fill="none" stroke="#1857a7" stroke-width="5" stroke-linecap="round" d="M140 156v126"/>
      <path fill="none" stroke="#1857a7" stroke-width="3" stroke-linecap="round" d="M52 188h68M52 210h56M52 232h44M160 188h68M160 210h56M160 232h48"/>`,
    prayer: `<circle cx="140" cy="176" r="118" fill="#fff" opacity=".06"/>
      <circle cx="62" cy="64" r="24" fill="#f6c453"/>
      <path fill="#fff" d="M198 36c15 8 24 22 24 40s-9 32-24 40c13-6 22-20 22-40s-9-34-22-40z"/>
      <path fill="#fff" d="M78 300V156h124v144z"/>
      <path fill="#369ff0" d="M78 178c20-58 104-58 124 0v18H78z"/>
      <path fill="#092145" opacity=".75" d="M118 300v-62a22 22 0 0 1 44 0v62z"/>
      <g fill="#d7ecff">
        <circle cx="48" cy="328" r="6"/><circle cx="94" cy="328" r="6"/><circle cx="140" cy="328" r="6"/><circle cx="186" cy="328" r="6"/><circle cx="232" cy="328" r="6"/>
      </g>`,
  };
  return `<svg class="hero-art" viewBox="0 0 280 360" aria-hidden="true">${scenes[id] || scenes.belong}</svg>`;
}

export function renderHome(state) {
  const programs = state.programs.filter((item) =>
    ["sunday-school", "moheb-quran", "foundational-islamic-studies", "quran-academy"].includes(item.slug)
  );
  const events = state.events
    .filter((event) => eventStatus(event) === "upcoming")
    .sort((a, b) => badgeParts(a).when - badgeParts(b).when)
    .slice(0, 4);
  const math = campaignMath(state.campaign);
  return `<div class="hero-block"><section class="hero" aria-roledescription="carousel" aria-label="Highlights">
    <div class="hero-shade"></div>
    <div class="hero-pattern pattern"></div>
    <div class="wrap hero-inner">
      <div class="hero-stage">
        ${state.banners.map((banner, index) => `<div class="hero-copy" data-copy="${index}" ${index === 0 ? "" : "hidden"}>
          <p class="eyebrow">${star()} ${esc(banner.eyebrow)}</p>
          <h1>${esc(banner.title)}</h1>
          <p class="lead">${esc(banner.lead)}</p>
          <div class="hero-actions">
            <a class="btn btn-white" href="${esc(banner.primary.href)}">${esc(banner.primary.label)}</a>
            <a class="btn btn-white-outline" href="${esc(banner.secondary.href)}">${esc(banner.secondary.label)}</a>
          </div>
        </div>`).join("")}
        <div class="hero-controls">
          <button class="icon-btn light" type="button" data-hero="prev" aria-label="Previous slide">${icon("arrow")}</button>
          <button class="icon-btn light" type="button" data-hero="next" aria-label="Next slide">${icon("arrow")}</button>
          <div class="dashes">${state.banners.map((_, index) => `<button class="dash ${index === 0 ? "is-on" : ""}" type="button" data-hero-dot="${index}" aria-label="Show slide ${index + 1}"></button>`).join("")}</div>
          <button class="icon-btn light" type="button" data-hero="pause" aria-label="Pause slideshow">${icon("pause")}</button>
        </div>
      </div>
      <div class="hero-gallery" aria-hidden="true">
        ${state.banners.map((banner, index) => `<div class="hero-slide ${index === 0 ? "is-on" : ""}" data-slide="${index}">${heroArt(banner.id)}</div>`).join("")}
      </div>
      <div class="prayer-slot">
        <aside class="prayer-card" id="prayer-card" aria-labelledby="prayer-heading"></aside>
      </div>
    </div>
  </section></div>
  <div class="wrap">
    <nav class="quick-links" aria-label="Quick links">
      <a href="/programs"><img class="ql-photo" src="/images/community.jpg" alt=""><span><h2>Learn</h2><p>Educational programs for all ages</p></span></a>
      <a href="/events"><img class="ql-photo" src="/images/gathering.jpg" alt=""><span><h2>Participate</h2><p>Join events and community activities</p></span></a>
      <a href="/donate"><img class="ql-photo" src="/images/outdoor-sign.png" alt=""><span><h2>Give</h2><p>Support our programs and services</p></span></a>
      <a href="/volunteer"><img class="ql-photo poster" src="/images/food-bank.jpg" alt=""><span><h2>Volunteer</h2><p>Make a difference in our community</p></span></a>
    </nav>
  </div>
  <section class="section pattern bg-mist" aria-labelledby="programs-heading">
    <div class="wrap">
      <div class="section-head">
        <div><p class="eyebrow">${star()} Programs</p><h2 id="programs-heading">Our educational programs</h2><p>Programs to deepen faith, build knowledge and strengthen our community.</p></div>
        <a class="more" href="/programs">View all programs ${icon("arrow")}</a>
      </div>
      <div class="program-grid four">${programs.map(programCard).join("")}</div>
    </div>
  </section>
  <section class="section">
    <div class="wrap split">
      <div>
        <p class="eyebrow">${star()} Care</p>
        <h2>Community services</h2>
        <p>Supporting individuals and families through practical care.</p>
        <div class="service-grid" style="margin-top:24px">${state.services.map(serviceTile).join("")}</div>
        <p style="margin-top:16px"><a class="more" href="/services">View all services ${icon("arrow")}</a></p>
      </div>
      <div>
        <div class="section-head"><div><p class="eyebrow">${star()} Gather</p><h2>Upcoming events</h2><p>Schedules published on the current website. Weekly items show the next date.</p></div></div>
        <div class="event-list">${events.map(eventRow).join("") || `<p class="empty">No upcoming events are listed.</p>`}</div>
        <p style="margin-top:16px"><a class="more" href="/events">View all events ${icon("arrow")}</a></p>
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
  <section class="section bg-mist pattern quote-band">
    <div class="wrap">
      <p class="bismillah" lang="ar" dir="rtl">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
      <figure>
        <blockquote>“${esc(state.quote.text)}”</blockquote>
        <figcaption>${esc(state.quote.source)}</figcaption>
      </figure>
    </div>
  </section>`;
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
