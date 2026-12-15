import { nextPrayer, dayTimes, formatTime } from "../src/prayer.js";
import { campaignMath } from "../src/util.js";
import { seed } from "../src/data/seed.js";
import { eventStatus } from "../src/schedule.js";
import { answerQuestion } from "../src/chat.js";

const math = campaignMath(seed.campaign);
if (math.remaining !== 4400000) throw new Error(`remaining ${math.remaining}`);
if (Math.abs(math.progress - (1000000 / 5400000) * 100) > 0.001) throw new Error(`progress ${math.progress}`);

const settings = seed.settings;
const afterIsha = new Date(dayTimes(2026, 1, 15, settings).isha.getTime() + 60 * 1000);
const rolled = nextPrayer(afterIsha, settings);
if (rolled.name !== "fajr" || rolled.when !== "tomorrow") throw new Error(`rollover ${rolled.name} ${rolled.when}`);
const fajrParts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", day: "2-digit" }).format(rolled.at);
if (fajrParts !== "16") throw new Error(`fajr day ${fajrParts}`);

const offset = (iso) => new Intl.DateTimeFormat("en-US", { timeZone: "America/Toronto", timeZoneName: "shortOffset" }).format(new Date(iso));
const beforeDst = offset("2026-03-07T17:00:00Z");
const afterDst = offset("2026-03-09T17:00:00Z");
if (beforeDst === afterDst) throw new Error(`DST unchanged ${beforeDst}`);

const now = new Date("2026-12-15T15:00:00Z");
if (eventStatus(seed.events.find((event) => event.slug === "kids-iftar-2024"), now) !== "past") throw new Error("historical event moved");
if (eventStatus(seed.events.find((event) => event.slug === "sunday-school-2026-2027"), now) !== "upcoming") throw new Error("sunday term");

const ruling = answerQuestion("Is music haram?", seed);
if (!ruling.text.includes("Sheikh")) throw new Error("ruling redirect");
const place = answerQuestion("Where are you located?", seed);
if (!place.links.some((link) => link.href === "/location")) throw new Error("location answer");

const fajr = formatTime(dayTimes(2026, 12, 15, settings).fajr);
if (!/6:18/.test(fajr)) throw new Error(`unexpected fajr ${fajr}`);
console.log("verify ok", { remaining: math.remaining, progress: math.progress.toFixed(2), beforeDst, afterDst, fajr });
