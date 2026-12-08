export type FieldValidationType = "email" | "phone" | "url" | "number" | "date";

export interface FieldRule {
  /** Field `name` attribute inside the form, OR CSS selector via `selector`. */
  name?: string;
  selector?: string;
  label: string;
  labelAm?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  type?: FieldValidationType;
  min?: number;
  max?: number;
  /** Allow relative `/path` values for URL fields (default true for CMS media/links). */
  allowRelativeUrl?: boolean;
  custom?: (value: string, el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement) => string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_RE = /^[+]?[\d\s().-]{7,20}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  const trimmed = value.trim();
  if (!PHONE_DIGITS_RE.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15;
}

export function isValidUrlOrPath(value: string, allowRelative = true): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (allowRelative && (trimmed.startsWith("/") || trimmed.startsWith("data:image/"))) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function clearFieldError(el: HTMLElement | null | undefined) {
  if (!el) return;
  el.classList.remove("border-rose-500", "ring-1", "ring-rose-500", "etef-invalid-field");
  el.removeAttribute("aria-invalid");

  const host = el.parentElement?.classList.contains("relative") ? el.parentElement.parentElement : el.parentElement;
  host?.querySelectorAll(".etef-field-error").forEach((node) => node.remove());
}

export function showFieldError(el: HTMLElement, message: string) {
  clearFieldError(el);
  el.classList.add("border-rose-500", "ring-1", "ring-rose-500", "etef-invalid-field");
  el.setAttribute("aria-invalid", "true");

  const err = document.createElement("p");
  err.className = "etef-field-error text-[11px] font-semibold text-rose-700 mt-1 leading-snug";
  err.setAttribute("role", "alert");
  err.textContent = message;

  const rel = el.parentElement?.classList.contains("relative") ? el.parentElement : null;
  if (rel) {
    rel.insertAdjacentElement("afterend", err);
  } else {
    el.insertAdjacentElement("afterend", err);
  }
}

export function clearFormErrors(form: HTMLElement) {
  form.querySelectorAll(".etef-field-error").forEach((n) => n.remove());
  form.querySelectorAll(".etef-invalid-field").forEach((el) => {
    el.classList.remove("border-rose-500", "ring-1", "ring-rose-500", "etef-invalid-field");
    el.removeAttribute("aria-invalid");
  });
}

function resolveField(
  form: HTMLElement,
  rule: FieldRule
): HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null {
  if (rule.selector) {
    return form.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(rule.selector);
  }
  if (rule.name) {
    return form.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`[name="${rule.name}"]`);
  }
  return null;
}

export function validateFormRules(form: HTMLElement, rules: FieldRule[], isAm = false): boolean {
  clearFormErrors(form);
  let firstInvalid: HTMLElement | null = null;
  let allValid = true;

  for (const rule of rules) {
    const el = resolveField(form, rule);
    if (!el) continue;

    // Bind one-time auto-clear listener
    if (!el.dataset.etefValBound) {
      el.dataset.etefValBound = "1";
      const clearHandler = () => clearFieldError(el);
      el.addEventListener("input", clearHandler);
      el.addEventListener("change", clearHandler);
    }

    const raw = el.value ?? "";
    const val = raw.trim();
    const label = isAm && rule.labelAm ? rule.labelAm : rule.label;
    let errorMsg: string | null = null;

    if (rule.required && !val) {
      errorMsg = isAm ? `እባክዎ ${label} ያስገቡ።` : `${label} is required.`;
    } else if (val) {
      if (rule.minLength !== undefined && val.length < rule.minLength) {
        errorMsg = isAm
          ? `${label} ቢያንስ ${rule.minLength} ቁምፊዎች መሆን አለበት።`
          : `${label} must be at least ${rule.minLength} characters.`;
      } else if (rule.maxLength !== undefined && val.length > rule.maxLength) {
        errorMsg = isAm
          ? `${label} ከ${rule.maxLength} ቁምፊዎች መብለጥ የለበትም።`
          : `${label} must be at most ${rule.maxLength} characters.`;
      } else if (rule.type === "email" && !isValidEmail(val)) {
        errorMsg = isAm ? "እባክዎ ትክክለኛ የኢሜይል አድራሻ ያስገቡ።" : "Please enter a valid email address.";
      } else if (rule.type === "phone" && !isValidPhone(val)) {
        errorMsg = isAm
          ? "እባክዎ ትክክለኛ የስልክ ቁጥር ያስገቡ (ለምሳሌ +2519...)።"
          : "Please enter a valid phone number (e.g. +251 980724573).";
      } else if (rule.type === "url" && !isValidUrlOrPath(val, rule.allowRelativeUrl ?? true)) {
        errorMsg = isAm ? "እባክዎ ትክክለኛ ድረ-ገጽ አድራሻ (http/https) ያስገቡ።" : "Please enter a valid URL starting with https:// or http://.";
      } else if (rule.type === "number") {
        const num = Number(val);
        if (Number.isNaN(num)) {
          errorMsg = isAm ? `እባክዎ ለ${label} ትክክለኛ ቁጥር ያስገቡ።` : `${label} must be a valid number.`;
        } else if (rule.min !== undefined && num < rule.min) {
          errorMsg = isAm ? `${label} ቢያንስ ${rule.min} መሆን አለበት።` : `${label} must be at least ${rule.min}.`;
        } else if (rule.max !== undefined && num > rule.max) {
          errorMsg = isAm ? `${label} ከ${rule.max} መብለጥ የለበትም።` : `${label} must be at most ${rule.max}.`;
        }
      } else if (rule.type === "date") {
        const parsed = Date.parse(val);
        if (Number.isNaN(parsed)) {
          errorMsg = isAm ? `እባክዎ ለ${label} ትክክለኛ ቀን ያስገቡ።` : `Please enter a valid date for ${label}.`;
        }
      }
      if (!errorMsg && rule.custom) {
        errorMsg = rule.custom(val, el);
      }
    }

    if (errorMsg) {
      allValid = false;
      showFieldError(el, errorMsg);
      if (!firstInvalid) firstInvalid = el;
    }
  }

  if (firstInvalid) {
    firstInvalid.scrollIntoView({ behavior: "smooth", block: "nearest" });
    firstInvalid.focus({ preventScroll: true });
  }
  return allValid;
}
