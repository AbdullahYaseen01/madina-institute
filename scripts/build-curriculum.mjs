import fs from "fs";

const pages = [
  ...JSON.parse(fs.readFileSync("d:/Madina-Institute-Netlify/_extract/live/pages1.json", "utf8")),
  ...JSON.parse(fs.readFileSync("d:/Madina-Institute-Netlify/_extract/live/pages2.json", "utf8")),
];
const html = pages.find((p) => p.slug === "curriculum").content.rendered;

function decode(s) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#8211;/g, "–")
    .replace(/&#8216;|&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#038;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8230;/g, "…")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

const text = decode(
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h1|h2|h3|h4|li|tr|section|figure)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<h([1-4])[^>]*>/gi, "\n## ")
    .replace(/<[^>]+>/g, " ")
)
  .replace(/[ \t]+\n/g, "\n")
  .replace(/\n{3,}/g, "\n\n")
  .replace(/[ \t]{2,}/g, " ")
  .trim();

const markers = [
  "Foundational Islamic Studies",
  "Arabic Language Studies",
  "Islamic Leadership",
  "Islamic Chaplaincy & Counseling",
  "Contemporary Islamic Thinking",
];
const heading = text.indexOf("## Foundational Islamic Studies");
const body = heading >= 0 ? text.slice(heading) : text;
const rawParts = body.split(/\n## /).map((part) => part.trim()).filter(Boolean);
const chunks = rawParts
  .map((part) => {
    const cleaned = part.replace(/^#+\s*/, "");
    const title = markers.find((name) => cleaned.startsWith(name));
    if (!title) return null;
    return { title, body: cleaned.slice(title.length).trim() };
  })
  .filter(Boolean);

const subjects = [
  "Quranic Sciences",
  "Hadith Sciences",
  "Theology (Aqidah)",
  "Logic (Mantiq)",
  "Prophetic Biography",
  "Islamic Law (Fiqh)",
  "Legal Theory (Usul Al Fiqh)",
  "Islamic Spirituality (Tazkiya)",
  "Islamic History",
  "Islamic Research",
];

function splitSubjects(block) {
  const found = [];
  let rest = block;
  const indexes = subjects
    .map((name) => ({ name, at: rest.indexOf(name) }))
    .filter((item) => item.at >= 0)
    .sort((a, b) => a.at - b.at);
  if (!indexes.length) return { intro: rest.trim(), subjects: [] };
  const intro = rest.slice(0, indexes[0].at).trim();
  for (let i = 0; i < indexes.length; i++) {
    const end = i + 1 < indexes.length ? indexes[i + 1].at : rest.length;
    found.push({
      title: indexes[i].name,
      body: rest.slice(indexes[i].at + indexes[i].name.length, end).trim(),
    });
  }
  return { intro, subjects: found };
}

const sections = chunks.map((chunk) => {
  if (chunk.title !== "Foundational Islamic Studies") {
    return { title: chunk.title, intro: chunk.body, subjects: [] };
  }
  const split = splitSubjects(chunk.body);
  return { title: chunk.title, ...split };
});

const out = {
  source: "https://madinainstitute.ca/curriculum/",
  note: "Curriculum text is preserved from the current Madina Institute curriculum page. Wording, course names and credit hours are reproduced, including the source page’s own spelling.",
  sections,
};
fs.mkdirSync("d:/Madina-Institute-Netlify/src/data", { recursive: true });
fs.writeFileSync("d:/Madina-Institute-Netlify/src/data/curriculum.json", JSON.stringify(out, null, 2));
console.log("sections", sections.length, "subjects", sections[0]?.subjects?.length, "chars", JSON.stringify(out).length);
