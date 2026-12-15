import { esc } from "./util.js";
import { renderForm } from "./forms.js";
import { demoEntered, enterDemo, getState, update, resetDemo } from "./store.js";
import { cad, campaignMath } from "./util.js";
import { toast } from "./util.js";

const CMS_PIN = "7878";

const GROUPS = [
  ["Content", [
    ["overview", "Overview"],
    ["banners", "Homepage banners"],
    ["programs", "Programs"],
    ["events", "Events"],
    ["announcement", "Announcement"],
  ]],
  ["Masjid", [
    ["campaign", "Campaign"],
    ["prayer", "Prayer times"],
    ["settings", "Site settings"],
  ]],
  ["Messages", [
    ["forms", "Forms"],
    ["submissions", "Submissions"],
    ["chat", "Chat review"],
    ["notes", "Notes"],
  ]],
];

export function renderAdmin(path, state) {
  if (!demoEntered()) return pinGate();
  const section = path.split("/")[2] || "overview";
  const formSlug = path.split("/")[3];
  return `<div class="admin-banner"><div class="wrap"><p>CMS is open in this browser tab. Changes stay on this device and are not published to the live site.</p></div></div>
  <section class="section"><div class="wrap admin">
    <aside class="cms-side">
      <p class="eyebrow">Madina CMS</p>
      <nav aria-label="CMS sections">${GROUPS.map(([name, links]) => `<div class="cms-group"><h2>${name}</h2>${links.map(([id, label]) => `<a href="/admin/${id}" ${section === id ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</div>`).join("")}</nav>
      <button class="btn btn-outline" type="button" id="reset-demo">Reset demo data</button>
    </aside>
    <div class="cms-main">${body(section, state, formSlug)}</div>
  </div></section>`;
}

function pinGate() {
  const boxes = [1, 2, 3, 4].map((n) => `<input class="pin-box" inputmode="numeric" autocomplete="one-time-code" maxlength="1" aria-label="PIN digit ${n}" required>`).join("");
  return `<section class="section"><div class="wrap pin-wrap">
    <form class="card pin-card" id="pin-form">
      <p class="eyebrow">Madina CMS</p>
      <h1>Enter the 4-digit PIN</h1>
      <p>The CMS stays locked until the PIN is entered. Share the link and the PIN only with people who should edit the demo.</p>
      <div class="pin-boxes">${boxes}</div>
      <p class="err" id="pin-error" hidden>That PIN is not correct.</p>
      <button class="btn" type="submit">Open CMS</button>
    </form>
  </div></section>`;
}

function body(section, state, formSlug) {
  if (section === "banners") return banners(state);
  if (section === "programs") return programs(state);
  if (section === "events") return events(state);
  if (section === "announcement") return announcement(state);
  if (section === "campaign") return campaign(state);
  if (section === "prayer") return prayer(state);
  if (section === "settings") return settings(state);
  if (section === "forms") return formSlug ? formBuilder(state, formSlug) : formList(state);
  if (section === "submissions") return submissions(state);
  if (section === "chat") return chatReview(state);
  if (section === "notes") return notes();
  return overview(state);
}

function overview(state) {
  const math = campaignMath(state.campaign);
  return `<div class="cms-cards">
    <a class="card" href="/admin/programs"><h2>Programs</h2><p>${state.programs.length} published</p></a>
    <a class="card" href="/admin/events"><h2>Events</h2><p>${state.events.length} entries</p></a>
    <a class="card" href="/admin/campaign"><h2>Campaign remaining</h2><p>${cad(math.remaining)}</p></a>
    <a class="card" href="/admin/banners"><h2>Homepage banners</h2><p>${state.banners.length} slides</p></a>
    <a class="card" href="/admin/forms"><h2>Forms</h2><p>${state.forms.length} builders</p></a>
    <a class="card" href="/admin/submissions"><h2>Submissions</h2><p>${state.submissions.length} samples</p></a>
  </div>
  <p>Pick a section on the left. Saving updates this browser only. Reset puts the original demo content back.</p>`;
}

function banners(state) {
  return state.banners.map((banner, index) => `<form class="card form" data-admin="banner" data-index="${index}">
    <h2>Slide ${index + 1}</h2>
    <label class="field"><span>Eyebrow</span><input name="eyebrow" value="${esc(banner.eyebrow)}"></label>
    <label class="field"><span>Title</span><input name="title" value="${esc(banner.title)}"></label>
    <label class="field"><span>Lead</span><textarea name="lead">${esc(banner.lead)}</textarea></label>
    <button class="btn btn-small" type="submit">Save slide</button>
  </form>`).join("");
}

function programs(state) {
  return state.programs.map((program) => `<form class="card form" data-admin="program" data-slug="${esc(program.slug)}">
    <h2>${esc(program.title)}</h2>
    <label class="field"><span>Summary</span><textarea name="summary">${esc(program.summary)}</textarea></label>
    <button class="btn btn-small" type="submit">Save program</button>
  </form>`).join("");
}

function events(state) {
  return state.events.map((event) => `<form class="card form" data-admin="event" data-slug="${esc(event.slug)}">
    <h2>${esc(event.title)}</h2>
    <label class="field"><span>Summary</span><textarea name="summary">${esc(event.summary)}</textarea></label>
    <label class="field"><span>Time (24h)</span><input name="time" value="${esc(event.time || "")}"></label>
    <button class="btn btn-small" type="submit">Save event</button>
  </form>`).join("");
}

function announcement(state) {
  const item = state.settings.announcement;
  return `<form class="card form" data-admin="announcement">
    <label class="check"><input type="checkbox" name="enabled" ${item.enabled ? "checked" : ""}> <span>Show announcement</span></label>
    <label class="field"><span>Text</span><input name="text" value="${esc(item.text)}"></label>
    <label class="field"><span>Link</span><input name="href" value="${esc(item.href)}"></label>
    <label class="field"><span>Expires</span><input type="date" name="expires" value="${esc(item.expires)}"></label>
    <button class="btn" type="submit">Save announcement</button>
  </form>`;
}

function campaign(state) {
  const item = state.campaign;
  return `<form class="card form" data-admin="campaign">
    <label class="field"><span>Property value (CAD)</span><input name="propertyValue" value="${esc(item.propertyValue)}"></label>
    <label class="field"><span>Paid (CAD)</span><input name="paid" value="${esc(item.paid)}"></label>
    <p>Remaining is property value minus paid. It is not typed separately, so the bar cannot drift from the figures.</p>
    <button class="btn" type="submit">Save campaign</button>
  </form>`;
}

function prayer(state) {
  const s = state.settings;
  const offsets = s.iqamahOffsets;
  return `<form class="card form" data-admin="prayer">
    <label class="field"><span>Latitude</span><input name="latitude" value="${esc(s.latitude)}"></label>
    <label class="field"><span>Longitude</span><input name="longitude" value="${esc(s.longitude)}"></label>
    <label class="field"><span>Hijri day offset</span><input name="hijriOffset" value="${esc(s.hijriOffset)}"></label>
    <label class="field"><span>Asr method</span><select name="asrMethod"><option value="standard" ${s.asrMethod !== "hanafi" ? "selected" : ""}>Standard</option><option value="hanafi" ${s.asrMethod === "hanafi" ? "selected" : ""}>Hanafi</option></select></label>
    ${["fajr", "dhuhr", "asr", "maghrib", "isha"].map((name) => `<label class="field"><span>${name} iqamah offset (minutes)</span><input name="iqamah-${name}" value="${esc(offsets[name])}"></label>`).join("")}
    <label class="field"><span>Jumu'ah note</span><textarea name="jumuahNote">${esc(s.jumuahNote)}</textarea></label>
    <div id="jumuah-editor">${(s.jumuah || []).map((session, index) => `<div class="card"><label class="field"><span>Label</span><input name="j-label-${index}" value="${esc(session.label)}"></label><label class="field"><span>Time</span><input name="j-time-${index}" value="${esc(session.time)}"></label><button class="btn btn-small btn-outline" type="button" data-remove-jumuah="${index}">Remove</button></div>`).join("")}</div>
    <button class="btn btn-outline" type="button" id="add-jumuah">Add Jumu'ah session</button>
    <button class="btn" type="submit">Save prayer settings</button>
  </form>`;
}

function settings(state) {
  const s = state.settings;
  return `<form class="card form" data-admin="settings">
    <label class="field"><span>Tagline</span><input name="tagline" value="${esc(s.tagline)}"></label>
    <label class="field"><span>Email</span><input name="email" value="${esc(s.email)}"></label>
    <label class="field"><span>Phone</span><input name="phone" value="${esc(s.phone)}"></label>
    <label class="check"><input type="checkbox" name="donatePopup" ${s.donatePopup ? "checked" : ""}> <span>Donation popup (off by default)</span></label>
    <label class="field"><span>Ruling redirect message</span><textarea name="chatRedirect">${esc(s.chatRedirect)}</textarea></label>
    <button class="btn" type="submit">Save settings</button>
  </form>`;
}

function formList(state) {
  return `<p>Add, reorder, require and remove fields. Preview updates on this page. Nothing is emailed.</p>
  ${state.forms.map((form) => `<p><a href="/admin/forms/${esc(form.slug)}">${esc(form.title)}</a></p>`).join("")}`;
}

function formBuilder(state, slug) {
  const form = state.forms.find((item) => item.slug === slug);
  if (!form) return `<p>Form not found.</p>`;
  return `<div class="split"><form class="card form" data-admin="form" data-slug="${esc(form.slug)}">
      <h2>${esc(form.title)}</h2>
      <label class="field"><span>Confirmation</span><textarea name="confirmation">${esc(form.confirmation)}</textarea></label>
      <label class="field"><span>Notification address (not sent)</span><input name="notify" value="${esc(form.notify)}"></label>
      <label class="field"><span>Opens</span><input type="date" name="opens" value="${esc(form.opens)}"></label>
      <label class="field"><span>Closes</span><input type="date" name="closes" value="${esc(form.closes)}"></label>
      <label class="field"><span>Submission limit (demo only)</span><input name="limit" value="${esc(form.limit)}"></label>
      <div id="field-list">${form.fields.map((field, index) => fieldEditor(field, index)).join("")}</div>
      <button class="btn btn-outline" type="button" id="add-field">Add field</button>
      <button class="btn" type="submit">Save form</button>
    </form>
    <div><h2>Live preview</h2><div id="form-preview"></div></div></div>`;
}

function fieldEditor(field, index) {
  return `<div class="card" data-field-index="${index}" data-field-id="${esc(field.id)}">
    <label class="field"><span>Label</span><input name="label-${index}" value="${esc(field.label)}"></label>
    <label class="field"><span>Type</span><select name="type-${index}">${["text", "textarea", "email", "phone", "number", "date", "select", "radio", "checkboxes", "consent", "address", "hidden"].map((type) => `<option ${field.type === type ? "selected" : ""}>${type}</option>`).join("")}</select></label>
    <label class="check"><input type="checkbox" name="required-${index}" ${field.required ? "checked" : ""}> <span>Required</span></label>
    <label class="field"><span>Options, comma separated</span><input name="options-${index}" value="${esc((field.options || []).join(", "))}"></label>
    <button class="btn btn-small btn-outline" type="button" data-move="-1">Up</button>
    <button class="btn btn-small btn-outline" type="button" data-move="1">Down</button>
    <button class="btn btn-small btn-outline" type="button" data-remove-field>Remove</button>
  </div>`;
}

function submissions(state) {
  return `<label class="sr" for="sub-search">Search samples</label>
    <input class="search" id="sub-search" placeholder="Search sample records">
    <div class="filters"><button type="button" class="is-on" data-status="all">All</button><button type="button" data-status="new">New</button><button type="button" data-status="handled">Handled</button></div>
    <table class="data" id="sub-table"><thead><tr><th>When</th><th>Form</th><th>Sample</th><th>Status</th><th>Note</th></tr></thead>
    <tbody>${state.submissions.map((row) => `<tr data-status="${esc(row.status)}" data-text="${esc(`${row.name} ${row.summary}`.toLowerCase())}">
      <td>${esc(row.when)}</td><td>${esc(row.form)}</td><td>${esc(row.name)} — ${esc(row.summary)}</td>
      <td><select data-sub-status="${esc(row.id)}"><option ${row.status === "new" ? "selected" : ""}>new</option><option ${row.status === "handled" ? "selected" : ""}>handled</option></select></td>
      <td><input data-sub-note="${esc(row.id)}" value="${esc(row.note)}"></td></tr>`).join("")}</tbody></table>
    <p><button class="btn btn-small" type="button" id="export-csv">Export sample CSV</button></p>
    <p class="note">These three records are fictional. Messages typed by a visitor are not added to this table.</p>`;
}

function chatReview(state) {
  return state.chatLogs.map((row) => `<article class="card"><p><strong>Q.</strong> ${esc(row.q)}</p><p>${esc(row.a)}</p>
    <label class="check"><input type="checkbox" data-flag="${esc(row.id)}" ${row.flagged ? "checked" : ""}> <span>Flag for review</span></label>
    <p class="meta">Fictional sample</p></article>`).join("");
}

function notes() {
  return `<div class="prose"><h2>Left for a future backend</h2>
    <p>Server-side validation, rate limits, real permissions, email delivery, payment, and a hosted chat model are not part of this demo.</p>
    <p>DonorChoice and the Stripe link found on the current site are recorded in the README. Clover is named in the handoff and has no public URL here. Checkout buttons do not open them.</p>
    <p>Google Forms on the current site are not embedded. Contact, volunteer and Sunday School interest are the first three replacements.</p></div>`;
}

export function bindAdmin(root) {
  const pinForm = root.querySelector("#pin-form");
  if (pinForm) {
    const boxes = [...pinForm.querySelectorAll(".pin-box")];
    boxes.forEach((input, index) => {
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(-1);
        if (input.value && boxes[index + 1]) boxes[index + 1].focus();
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Backspace" && !input.value && boxes[index - 1]) boxes[index - 1].focus();
      });
      input.addEventListener("paste", (event) => {
        const text = (event.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 4);
        if (!text) return;
        event.preventDefault();
        [...text].forEach((char, i) => { if (boxes[i]) boxes[i].value = char; });
        boxes[Math.min(text.length, boxes.length) - 1].focus();
      });
    });
    pinForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const entered = boxes.map((input) => input.value).join("");
      if (entered === CMS_PIN) {
        enterDemo();
        window.dispatchEvent(new Event("madina-render"));
        return;
      }
      const error = pinForm.querySelector("#pin-error");
      if (error) error.hidden = false;
      boxes.forEach((input) => { input.value = ""; });
      boxes[0]?.focus();
    });
    boxes[0]?.focus();
  }
  root.querySelector("#reset-demo")?.addEventListener("click", () => {
    resetDemo();
    toast("Demo data reset in this browser.");
    window.dispatchEvent(new Event("madina-render"));
  });
  root.querySelectorAll("[data-admin]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      saveAdmin(form);
      toast("Saved in this browser.");
      window.dispatchEvent(new Event("madina-render"));
    });
  });
  root.querySelectorAll("[data-sub-status]").forEach((select) => {
    select.addEventListener("change", () => update((state) => {
      const row = state.submissions.find((item) => item.id === select.dataset.subStatus);
      if (row) row.status = select.value;
    }));
  });
  root.querySelectorAll("[data-sub-note]").forEach((input) => {
    input.addEventListener("change", () => update((state) => {
      const row = state.submissions.find((item) => item.id === input.dataset.subNote);
      if (row) row.note = input.value;
    }));
  });
  root.querySelectorAll("[data-flag]").forEach((input) => {
    input.addEventListener("change", () => update((state) => {
      const row = state.chatLogs.find((item) => item.id === input.dataset.flag);
      if (row) row.flagged = input.checked;
    }));
  });
  root.querySelector("#export-csv")?.addEventListener("click", () => exportCsv());
  root.querySelector("#sub-search")?.addEventListener("input", filterSubs);
  root.querySelectorAll("[data-status]").forEach((button) => button.addEventListener("click", () => {
    root.querySelectorAll("[data-status]").forEach((item) => item.classList.remove("is-on"));
    button.classList.add("is-on");
    filterSubs();
  }));
  root.querySelector("#add-field")?.addEventListener("click", () => addField(root));
  root.querySelector("#add-jumuah")?.addEventListener("click", () => {
    update((state) => state.settings.jumuah.push({ label: "Jumu'ah", time: "", note: "Confirm with the masjid" }));
    window.dispatchEvent(new Event("madina-render"));
  });
  root.querySelectorAll("[data-remove-jumuah]").forEach((button) => button.addEventListener("click", () => {
    update((state) => state.settings.jumuah.splice(Number(button.dataset.removeJumuah), 1));
    window.dispatchEvent(new Event("madina-render"));
  }));
  wireFields(root);
}

function saveAdmin(form) {
  const data = new FormData(form);
  const kind = form.dataset.admin;
  update((state) => {
    if (kind === "banner") {
      const banner = state.banners[Number(form.dataset.index)];
      banner.eyebrow = data.get("eyebrow");
      banner.title = data.get("title");
      banner.lead = data.get("lead");
    }
    if (kind === "program") {
      const program = state.programs.find((item) => item.slug === form.dataset.slug);
      program.summary = data.get("summary");
    }
    if (kind === "event") {
      const event = state.events.find((item) => item.slug === form.dataset.slug);
      event.summary = data.get("summary");
      event.time = data.get("time");
    }
    if (kind === "announcement") {
      state.settings.announcement = {
        enabled: data.get("enabled") === "on",
        text: data.get("text"),
        href: data.get("href"),
        expires: data.get("expires"),
      };
    }
    if (kind === "campaign") {
      state.campaign.propertyValue = Number(data.get("propertyValue")) || 0;
      state.campaign.paid = Number(data.get("paid")) || 0;
    }
    if (kind === "prayer") {
      state.settings.latitude = Number(data.get("latitude"));
      state.settings.longitude = Number(data.get("longitude"));
      state.settings.hijriOffset = Number(data.get("hijriOffset")) || 0;
      state.settings.asrMethod = data.get("asrMethod");
      state.settings.jumuahNote = data.get("jumuahNote");
      ["fajr", "dhuhr", "asr", "maghrib", "isha"].forEach((name) => {
        state.settings.iqamahOffsets[name] = Number(data.get(`iqamah-${name}`)) || 0;
      });
      state.settings.jumuah = state.settings.jumuah.map((session, index) => ({
        ...session,
        label: data.get(`j-label-${index}`) || session.label,
        time: data.get(`j-time-${index}`) || "",
      }));
    }
    if (kind === "settings") {
      state.settings.tagline = data.get("tagline");
      state.settings.email = data.get("email");
      state.settings.phone = data.get("phone");
      state.settings.donatePopup = data.get("donatePopup") === "on";
      state.settings.chatRedirect = data.get("chatRedirect");
    }
    if (kind === "form") {
      const record = state.forms.find((item) => item.slug === form.dataset.slug);
      record.confirmation = data.get("confirmation");
      record.notify = data.get("notify");
      record.opens = data.get("opens");
      record.closes = data.get("closes");
      record.limit = data.get("limit");
      record.fields = readFields(form);
    }
  });
}

function readFields(form) {
  return [...form.querySelectorAll("[data-field-index]")].map((card) => {
    const index = card.dataset.fieldIndex;
    const data = new FormData(form);
    const options = String(data.get(`options-${index}`) || "").split(",").map((item) => item.trim()).filter(Boolean);
    return {
      id: card.dataset.fieldId || `field-${index}`,
      label: data.get(`label-${index}`),
      type: data.get(`type-${index}`),
      required: data.get(`required-${index}`) === "on",
      options,
    };
  });
}

function addField(root) {
  const form = root.querySelector("[data-admin=form]");
  if (!form) return;
  update((state) => {
    const record = state.forms.find((item) => item.slug === form.dataset.slug);
    record.fields.push({ id: `extra-${record.fields.length}`, type: "text", label: "New field", required: false, options: [] });
  });
  window.dispatchEvent(new Event("madina-render"));
}

function wireFields(root) {
  const form = root.querySelector("[data-admin=form]");
  if (!form) return;
  form.querySelectorAll("[data-move]").forEach((button) => button.addEventListener("click", () => {
    const card = button.closest("[data-field-index]");
    const index = Number(card.dataset.fieldIndex);
    const next = index + Number(button.dataset.move);
    update((state) => {
      const record = state.forms.find((item) => item.slug === form.dataset.slug);
      record.fields = readFields(form);
      if (next < 0 || next >= record.fields.length) return;
      const [item] = record.fields.splice(index, 1);
      record.fields.splice(next, 0, item);
    });
    window.dispatchEvent(new Event("madina-render"));
  }));
  form.querySelectorAll("[data-remove-field]").forEach((button) => button.addEventListener("click", () => {
    const index = Number(button.closest("[data-field-index]").dataset.fieldIndex);
    update((state) => {
      const record = state.forms.find((item) => item.slug === form.dataset.slug);
      record.fields = readFields(form);
      record.fields.splice(index, 1);
    });
    window.dispatchEvent(new Event("madina-render"));
  }));
  const preview = root.querySelector("#form-preview");
  if (preview) {
    const paint = () => {
      const original = getState().forms.find((item) => item.slug === form.dataset.slug);
      if (!original) return;
      preview.innerHTML = renderForm({ ...original, intro: original.intro, fields: readFields(form) });
    };
    form.addEventListener("input", paint);
    paint();
  }
}

function filterSubs() {
  const term = (document.getElementById("sub-search")?.value || "").toLowerCase();
  const status = document.querySelector("[data-status].is-on")?.dataset.status || "all";
  document.querySelectorAll("#sub-table tbody tr").forEach((row) => {
    const okStatus = status === "all" || row.dataset.status === status;
    const okText = row.dataset.text.includes(term);
    row.hidden = !(okStatus && okText);
  });
}

function exportCsv() {
  const rows = [["when", "form", "name", "status", "summary", "note"]];
  import("./store.js").then(({ getState }) => {
    getState().submissions.forEach((row) => rows.push([row.when, row.form, row.name, row.status, row.summary, row.note]));
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sample-submissions.csv";
    link.click();
    URL.revokeObjectURL(url);
  });
}
