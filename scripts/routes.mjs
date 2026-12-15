import { renderPath, resolve } from "../src/pages.js";
import { getState } from "../src/store.js";

const state = getState();
const paths = ["/", "/about", "/programs", "/events", "/services", "/donate", "/qard-hasana", "/qard-hasan", "/ramadan-2027", "/ramadan", "/prayer-times", "/apply", "/apply-now", "/curriculum", "/faqs", "/faq", "/food-bank", "/seniors-forum", "/volunteer", "/careers", "/job-board", "/location", "/contact", "/admin", "/missing-page"];
state.programs.forEach((item) => paths.push(`/programs/${item.slug}`));
state.events.forEach((item) => paths.push(`/events/${item.slug}`));
state.services.forEach((item) => paths.push(`/services/${item.slug}`));
state.jobs.forEach((item) => paths.push(`/careers/${item.slug}`));
state.forms.forEach((item) => paths.push(`/forms/${item.slug}`));

let bad = 0;
for (const path of paths) {
  const resolved = resolve(path).path;
  let view;
  try {
    view = renderPath(resolved);
  } catch (error) {
    bad += 1;
    console.log("THROW", path, error.message);
    continue;
  }
  const html = view?.html || "";
  const empty = html.length < 80;
  const hash = html.includes('href="#"');
  if (!view?.html || empty || hash) {
    bad += 1;
    console.log("BAD", path, !view?.html, empty, hash);
  }
}
console.log("routes", paths.length, "bad", bad);
if (bad) process.exit(1);
