import { esc } from "./util.js";

const PROVINCES = ["AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT"];

export function renderForm(form, hidden = {}) {
  const fields = form.fields.map((field) => fieldHtml(field, hidden)).join("");
  return `<form class="form" data-form="${esc(form.slug)}" novalidate>
    <p>${esc(form.intro)}</p>
    ${fields}
    <div class="hp" aria-hidden="true"><label>Company<input name="company" tabindex="-1" autocomplete="off"></label></div>
    <button class="btn" type="submit">Submit</button>
  </form>`;
}

function fieldHtml(field, hidden) {
  const id = `f-${field.id}`;
  const required = field.required ? "required" : "";
  const star = field.required ? " *" : "";
  const value = hidden[field.id] ?? field.value ?? "";
  if (field.type === "hidden") return `<input type="hidden" name="${esc(field.id)}" value="${esc(value)}">`;
  if (field.type === "textarea") {
    return `<label class="field" data-field="${esc(field.id)}"><span>${esc(field.label)}${star}</span><textarea name="${esc(field.id)}" id="${id}" ${required} placeholder="${esc(field.placeholder || "")}"></textarea><small class="err"></small></label>`;
  }
  if (field.type === "select") {
    const options = (field.options || []).map((option) => `<option value="${esc(option)}">${esc(option)}</option>`).join("");
    return `<label class="field" data-field="${esc(field.id)}"><span>${esc(field.label)}${star}</span><select name="${esc(field.id)}" id="${id}" ${required}><option value="">Choose</option>${options}</select><small class="err"></small></label>`;
  }
  if (field.type === "radio" || field.type === "checkboxes") {
    const type = field.type === "radio" ? "radio" : "checkbox";
    const options = (field.options || []).map((option, index) => `<label class="check"><input type="${type}" name="${esc(field.id)}" value="${esc(option)}" ${index === 0 && field.required && type === "radio" ? "" : ""}> <span>${esc(option)}</span></label>`).join("");
    return `<fieldset class="field" data-field="${esc(field.id)}"><legend>${esc(field.label)}${star}</legend>${options}<small class="err"></small></fieldset>`;
  }
  if (field.type === "consent") {
    return `<label class="field check" data-field="${esc(field.id)}"><input type="checkbox" name="${esc(field.id)}" ${required}> <span>${esc(field.label)}${star}</span><small class="err"></small></label>`;
  }
  if (field.type === "address") {
    const provinces = PROVINCES.map((code) => `<option value="${code}">${code}</option>`).join("");
    return `<fieldset class="field" data-field="${esc(field.id)}"><legend>${esc(field.label)}${star}</legend>
      <input name="${esc(field.id)}-street" placeholder="Street" aria-label="Street" ${required}>
      <input name="${esc(field.id)}-city" placeholder="City" aria-label="City" ${required}>
      <select name="${esc(field.id)}-province" aria-label="Province" ${required}><option value="">Province</option>${provinces}</select>
      <input name="${esc(field.id)}-postal" placeholder="Postal code" aria-label="Postal code" ${required}>
      <small class="err"></small></fieldset>`;
  }
  const type = field.type === "phone" ? "tel" : field.type === "number" ? "number" : field.type === "date" ? "date" : field.type === "email" ? "email" : "text";
  return `<label class="field" data-field="${esc(field.id)}"><span>${esc(field.label)}${star}</span><input type="${type}" name="${esc(field.id)}" id="${id}" ${required} placeholder="${esc(field.placeholder || "")}"><small class="err"></small></label>`;
}

export function bindForm(formEl, definition) {
  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(formEl);
    if (String(data.get("company") || "").trim()) {
      formEl.outerHTML = `<div class="success-box" role="status"><p>${esc(definition.confirmation)}</p></div>`;
      return;
    }
    let valid = true;
    formEl.querySelectorAll(".field").forEach((wrap) => {
      const key = wrap.dataset.field;
      const field = definition.fields.find((item) => item.id === key);
      const message = validateField(field, data);
      const err = wrap.querySelector(".err");
      wrap.classList.toggle("is-invalid", Boolean(message));
      if (err) err.textContent = message;
      const control = wrap.querySelector("input, select, textarea");
      if (control) {
        control.setAttribute("aria-invalid", message ? "true" : "false");
        if (message) {
          if (!err.id) err.id = `${key}-error`;
          control.setAttribute("aria-describedby", err.id);
        }
      }
      if (message) valid = false;
    });
    if (!valid) {
      formEl.querySelector(".is-invalid input, .is-invalid select, .is-invalid textarea")?.focus();
      return;
    }
    formEl.outerHTML = `<div class="success-box" role="status" tabindex="-1"><h2>Demonstration only</h2><p>${esc(definition.confirmation)}</p></div>`;
    document.querySelector(".success-box")?.focus();
  });
}

function validateField(field, data) {
  if (!field || field.type === "hidden") return "";
  if (field.type === "checkboxes") {
    const values = data.getAll(field.id).filter(Boolean);
    return field.required && !values.length ? "Choose at least one option." : "";
  }
  if (field.type === "radio") {
    return field.required && !data.get(field.id) ? "Choose one option." : "";
  }
  if (field.type === "consent") {
    return field.required && !data.get(field.id) ? "Consent is required to continue." : "";
  }
  if (field.type === "address") {
    if (!field.required) return "";
    const street = data.get(`${field.id}-street`);
    const city = data.get(`${field.id}-city`);
    const province = data.get(`${field.id}-province`);
    const postal = data.get(`${field.id}-postal`);
    if (!street || !city || !province || !postal) return "Enter street, city, province and postal code.";
    if (!/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(String(postal).trim())) return "Enter a postal code such as L6K 2G3.";
    return "";
  }
  const value = String(data.get(field.id) || "").trim();
  if (field.required && !value) return "This field is required.";
  if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address.";
  if (field.type === "phone" && value && value.replace(/\D/g, "").length < 10) return "Enter a phone number with at least 10 digits.";
  if (field.type === "number" && value && Number.isNaN(Number(value))) return "Enter a number.";
  return "";
}

export function formIsOpen(form, now = new Date()) {
  if (form.opens && now < new Date(form.opens)) return "This form is not open yet.";
  if (form.closes && now > new Date(`${form.closes}T23:59:59`)) return "This form is closed.";
  return "";
}
