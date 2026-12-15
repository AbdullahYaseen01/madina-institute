import { getState } from "./store.js";
import { esc, safeHref, trapFocus } from "./util.js";
import { icon } from "./icons.js";

const NAV = [
  { href: "/", label: "Home" },
  {
    label: "About",
    href: "/about",
    children: [
      ["/about", "Our story"],
      ["/curriculum", "Curriculum"],
      ["/faqs", "FAQs"],
      ["/careers", "Careers"],
      ["/location", "Location"],
    ],
  },
  {
    label: "Programs",
    href: "/programs",
    children: [
      ["/programs", "All programs"],
      ["/programs/sunday-school", "Sunday School"],
      ["/programs/moheb-quran", "Moheb Quran"],
      ["/programs/foundational-islamic-studies", "Foundational Islamic Studies"],
      ["/programs/quran-academy", "Quran Academy"],
      ["/programs/building-bridges", "Building Bridges"],
      ["/programs/ladies-seerah", "Ladies Seerah"],
    ],
  },
  { href: "/events", label: "Events" },
  { href: "/ramadan-2027", label: "Ramadan 2027" },
  { href: "/donate", label: "Donate" },
  { href: "/contact", label: "Contact" },
];

function current(path, href) {
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}

export function renderChrome(path) {
  const state = getState();
  const settings = state.settings;
  const announce = settings.announcement;
  const showAnnounce = announce.enabled && announce.text && (!announce.expires || new Date() <= new Date(`${announce.expires}T23:59:59`));
  document.getElementById("announcement").innerHTML = showAnnounce
    ? `<div class="announce"><div class="wrap announce-inner"><p>${announce.href ? `<a href="${safeHref(announce.href)}">${esc(announce.text)}</a>` : esc(announce.text)}</p></div></div>`
    : "";
  document.getElementById("topbar").innerHTML = `<div class="wrap topbar-inner">
    <a href="${safeHref(settings.maps)}">${icon("pin")}<span>${esc(settings.address)}</span></a>
    <a href="mailto:${esc(settings.email)}">${icon("mail")}<span>${esc(settings.email)}</span></a>
    <a href="tel:${esc(settings.phoneTel)}">${icon("phone")}<span>${esc(settings.phone)}</span></a>
  </div>`;
  document.getElementById("header").innerHTML = `<div class="wrap header-inner">
    <a class="brand" href="/" aria-label="Madina Institute home"><img src="/logo.png" alt="Madina Institute"></a>
    <button class="icon-btn menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
      ${icon("menu")}<span class="sr">Open menu</span>
    </button>
    <nav id="site-nav" class="site-nav" aria-label="Primary">${NAV.map((item) => navItem(item, path)).join("")}</nav>
    <a class="btn header-donate" href="/donate">${icon("heart")}<span>Donate Now</span></a>
  </div>`;
  document.getElementById("footer").innerHTML = footer(settings);
  document.title = document.title || "Madina Institute";
}

function navItem(item, path) {
  if (!item.children) {
    const on = current(path, item.href);
    return `<a class="nav-link" href="${item.href}" ${on ? 'aria-current="page"' : ""}>${esc(item.label)}</a>`;
  }
  const on = current(path, item.href);
  return `<div class="nav-item">
    <a class="nav-link" href="${item.href}" ${on ? 'aria-current="page"' : ""}>${esc(item.label)}</a>
    <button class="submenu-btn" type="button" aria-expanded="false">${esc(item.label)} submenu ${icon("chevron")}</button>
    <div class="nav-sub">${item.children.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join("")}</div>
  </div>`;
}

function footer(settings) {
  const socialIcon = { Facebook: "facebook", Instagram: "instagram", YouTube: "youtube" };
  const social = settings.social.map((item) => `<a href="${safeHref(item.url)}" target="_blank" rel="noopener noreferrer">${icon(socialIcon[item.name] || "spark")}<span class="sr">${esc(item.name)}</span></a>`).join("");
  return `<div class="wrap footer-grid">
    <div>
      <a class="logo-plate" href="/" aria-label="Madina Institute home"><img src="/logo.png" alt="Madina Institute"></a>
      <p style="margin-top:16px">${esc(settings.tagline)}</p>
      <div class="socials">${social}</div>
    </div>
    <div><h2>Explore</h2><ul>
      <li><a href="/about">About</a></li><li><a href="/events">Events</a></li>
      <li><a href="/ramadan-2027">Ramadan 2027</a></li><li><a href="/faqs">FAQs</a></li>
      <li><a href="/prayer-times">Prayer times</a></li><li><a href="/donate">Donate</a></li>
    </ul></div>
    <div><h2>Programs</h2><ul>
      <li><a href="/programs/sunday-school">Sunday School</a></li>
      <li><a href="/programs/moheb-quran">Moheb Quran</a></li>
      <li><a href="/programs/foundational-islamic-studies">Foundational Islamic Studies</a></li>
      <li><a href="/programs/quran-academy">Quran Academy</a></li>
      <li><a href="/curriculum">Curriculum</a></li>
    </ul></div>
    <div class="visit"><h2>Visit us</h2>
      <p>${esc(settings.address)}</p>
      <p><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a></p>
      <p><a href="tel:${esc(settings.phoneTel)}">${esc(settings.phone)}</a></p>
      <p style="margin-top:12px"><a class="btn btn-white-outline btn-small" href="${safeHref(settings.whatsapp)}" target="_blank" rel="noopener noreferrer">${icon("whatsapp")} WhatsApp</a></p>
    </div>
  </div>
  <div class="basebar"><div class="wrap basebar-inner"><p>© ${new Date().getFullYear()} Madina Institute</p><a href="/admin">Open CMS</a><button type="button" id="to-top">Back to top</button></div></div>`;
}

let detachChrome = () => {};
let releaseNav = () => {};

export function bindChrome() {
  detachChrome();
  const header = document.getElementById("header");
  const toggle = header.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 4);
  const onKey = (event) => {
    if (event.key === "Escape" && toggle?.getAttribute("aria-expanded") === "true") {
      setNav(nav, toggle, false);
      toggle.focus();
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("keydown", onKey);
  detachChrome = () => {
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("keydown", onKey);
    releaseNav();
    document.body.classList.remove("lock");
  };
  toggle?.addEventListener("click", () => setNav(nav, toggle, toggle.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll(".submenu-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!open));
      button.parentElement.classList.toggle("is-open", !open);
    });
  });
  document.getElementById("to-top")?.addEventListener("click", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
}

function setNav(nav, toggle, open) {
  releaseNav();
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector(".sr").textContent = open ? "Close menu" : "Open menu";
  document.body.classList.toggle("lock", open);
  if (open) {
    releaseNav = trapFocus(nav);
    nav.querySelector("a, button")?.focus();
  }
}

export function closeNav() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) setNav(nav, toggle, false);
}
