import { adminStore } from "./adminStore";
import { validateFormRules } from "./formValidation";

export type AdminUser = {
  id?: string;
  fullName: string;
  email: string;
  role: string;
  phone?: string;
  avatarUrl?: string;
};

const esc = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c)
  );

export function evaluatePasswordStrength(pwd: string): {
  score: number;
  label: string;
  color: string;
  checks: { len: boolean; upper: boolean; lower: boolean; num: boolean; special: boolean };
} {
  const checks = {
    len: pwd.length >= 8,
    upper: /[A-Z]/.test(pwd),
    lower: /[a-z]/.test(pwd),
    num: /[0-9]/.test(pwd),
    special: /[^A-Za-z0-9]/.test(pwd),
  };
  const score = Object.values(checks).filter(Boolean).length;
  if (score <= 1) return { score, label: "Very Weak", color: "bg-rose-500", checks };
  if (score === 2) return { score, label: "Weak", color: "bg-orange-500", checks };
  if (score === 3) return { score, label: "Fair", color: "bg-amber-500", checks };
  if (score === 4) return { score, label: "Good", color: "bg-blue-600", checks };
  return { score, label: "Strong", color: "bg-emerald-600", checks };
}

function wirePasswordToggles(container: HTMLElement) {
  container.querySelectorAll<HTMLButtonElement>(".pwd-visibility-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.target;
      const input = targetId ? container.querySelector<HTMLInputElement>(`#${targetId}`) : null;
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      const icon = btn.querySelector("i");
      if (icon) {
        icon.className = show ? "fa-regular fa-eye-slash text-xs" : "fa-regular fa-eye text-xs";
      }
    });
  });
}

function wireStrengthMeter(container: HTMLElement, inputId: string) {
  const input = container.querySelector<HTMLInputElement>(`#${inputId}`);
  const bar = container.querySelector<HTMLElement>(`#${inputId}-strength-bar`);
  const label = container.querySelector<HTMLElement>(`#${inputId}-strength-label`);
  const rulesWrap = container.querySelector<HTMLElement>(`#${inputId}-rules`);
  if (!input || !bar || !label) return;

  const update = () => {
    const val = input.value || "";
    const res = evaluatePasswordStrength(val);
    const pct = val.length === 0 ? 0 : Math.max(15, (res.score / 5) * 100);
    bar.style.width = `${pct}%`;
    bar.className = `h-1.5 rounded-[3px] transition-all duration-200 ${val.length === 0 ? "bg-slate-200" : res.color}`;
    label.textContent = val.length === 0 ? "Enter password" : res.label;
    if (rulesWrap) {
      const map: Record<string, boolean> = res.checks;
      rulesWrap.querySelectorAll<HTMLElement>("[data-rule]").forEach((el) => {
        const key = el.getAttribute("data-rule")!;
        const ok = Boolean(map[key]);
        el.classList.toggle("text-emerald-700", ok);
        el.classList.toggle("text-slate-500", !ok);
        const icon = el.querySelector("i");
        if (icon) {
          icon.className = ok ? "fa-solid fa-circle-check text-[10px] text-emerald-600" : "fa-regular fa-circle text-[10px] text-slate-400";
        }
      });
    }
  };
  input.addEventListener("input", update);
  update();
}

export function renderForgotPasswordScreen(
  root: HTMLElement,
  apiFn: (path: string, opts?: RequestInit) => Promise<any>,
  onBackToLogin: () => void
) {
  root.innerHTML = `
    <section class="min-h-dvh bg-[#f8fafc] flex items-center justify-center p-4 font-sans text-slate-900">
      <div class="w-full max-w-md bg-white p-6 sm:p-8 rounded-[3px] shadow-sm border border-slate-200">
        <div class="text-center mb-5">
          <img src="/images/etef_logo_round.png" alt="ETEF Logo" class="w-14 h-14 mx-auto mb-3 rounded-full object-cover" />
          <span class="inline-block px-2 py-0.5 rounded-[3px] bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase tracking-wider mb-1">Account Recovery</span>
          <h1 class="text-xl font-bold text-slate-900 tracking-tight">Forgot Admin Password</h1>
          <p class="text-slate-500 text-xs mt-1">Enter your registered administrator email to receive a time-limited reset link.</p>
        </div>

        <form id="cms-forgot-form" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Administrator Email</label>
            <input name="email" type="email" required placeholder="admin@etef.com" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
          </div>

          <div id="cms-forgot-feedback" class="hidden p-3 rounded-[3px] border text-xs"></div>

          <button type="submit" id="cms-forgot-submit" class="w-full bg-[#00158a] hover:bg-[#00116e] text-white rounded-[3px] py-2.5 font-bold text-xs shadow-xs transition-colors cursor-pointer">
            Send Password Reset Link
          </button>
        </form>

        <div class="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
          <button type="button" id="cms-forgot-back" class="text-[#00158a] font-bold hover:underline cursor-pointer bg-transparent border-0 p-0">
            &larr; Back to Admin Sign In
          </button>
          <a href="/" class="text-slate-500 hover:text-slate-800 no-underline">Public Site</a>
        </div>
      </div>
    </section>
  `;

  root.querySelector("#cms-forgot-back")?.addEventListener("click", (e) => {
    e.preventDefault();
    if (window.location.pathname !== "/admin") {
      window.history.pushState({}, "", "/admin");
    }
    onBackToLogin();
  });

  root.querySelector<HTMLFormElement>("#cms-forgot-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    if (!validateFormRules(form, [{ name: "email", label: "Email Address", required: true, type: "email" }])) return;
    const fd = new FormData(form);
    const feedback = root.querySelector<HTMLElement>("#cms-forgot-feedback")!;
    const btn = root.querySelector<HTMLButtonElement>("#cms-forgot-submit")!;
    btn.disabled = true;
    btn.textContent = "Sending...";
    feedback.className = "hidden";
    try {
      const res = await apiFn("/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(fd.get("email") || "").trim() }),
      });
      feedback.className = "p-3 rounded-[3px] border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs space-y-1.5";
      feedback.innerHTML = `<p class="font-semibold">${esc(res.message || "If registered, a reset link has been sent.")}</p>` +
        (res.devResetUrl
          ? `<p class="text-[11px] text-slate-700 break-all">Dev Reset URL: <a href="${esc(res.devResetUrl)}" class="text-[#00158a] font-bold underline">${esc(res.devResetUrl)}</a></p>`
          : "");
    } catch (err) {
      feedback.className = "p-3 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
      feedback.textContent = (err as Error).message || "Unable to process password reset request.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Send Password Reset Link";
    }
  });
}

export function renderResetPasswordScreen(
  root: HTMLElement,
  token: string,
  apiFn: (path: string, opts?: RequestInit) => Promise<any>,
  onBackToLogin: () => void
) {
  root.innerHTML = `
    <section class="min-h-dvh bg-[#f8fafc] flex items-center justify-center p-4 font-sans text-slate-900">
      <div class="w-full max-w-md bg-white p-6 sm:p-8 rounded-[3px] shadow-sm border border-slate-200">
        <div class="text-center mb-5">
          <img src="/images/etef_logo_round.png" alt="ETEF Logo" class="w-14 h-14 mx-auto mb-3 rounded-full object-cover" />
          <span class="inline-block px-2 py-0.5 rounded-[3px] bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase tracking-wider mb-1">Security Reset</span>
          <h1 class="text-xl font-bold text-slate-900 tracking-tight">Set New Admin Password</h1>
          <p class="text-slate-500 text-xs mt-1">Choose a strong password for your ETEF Administrator account.</p>
        </div>

        <form id="cms-reset-form" class="space-y-4">
          <input type="hidden" name="token" value="${esc(token)}" />
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
            <div class="relative">
              <input id="reset-new-pwd" name="password" type="password" required minlength="8" class="w-full pl-3.5 pr-10 py-2.5 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
              <button type="button" data-target="reset-new-pwd" class="pwd-visibility-toggle absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer bg-transparent border-0">
                <i class="fa-regular fa-eye text-xs"></i>
              </button>
            </div>
            <div class="mt-2 space-y-1.5">
              <div class="flex items-center justify-between text-[11px]">
                <span class="text-slate-500 font-medium">Password strength</span>
                <span id="reset-new-pwd-strength-label" class="font-bold text-slate-700">Enter password</span>
              </div>
              <div class="w-full h-1.5 bg-slate-100 rounded-[3px] overflow-hidden">
                <div id="reset-new-pwd-strength-bar" class="h-1.5 bg-slate-200 rounded-[3px]" style="width:0%"></div>
              </div>
              <div id="reset-new-pwd-rules" class="grid grid-cols-2 gap-1 text-[10.5px] pt-1">
                <span data-rule="len" class="flex items-center gap-1 text-slate-500"><i class="fa-regular fa-circle text-[10px]"></i> 8+ chars</span>
                <span data-rule="upper" class="flex items-center gap-1 text-slate-500"><i class="fa-regular fa-circle text-[10px]"></i> Uppercase</span>
                <span data-rule="lower" class="flex items-center gap-1 text-slate-500"><i class="fa-regular fa-circle text-[10px]"></i> Lowercase</span>
                <span data-rule="num" class="flex items-center gap-1 text-slate-500"><i class="fa-regular fa-circle text-[10px]"></i> Number</span>
                <span data-rule="special" class="flex items-center gap-1 text-slate-500"><i class="fa-regular fa-circle text-[10px]"></i> Special char</span>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
            <div class="relative">
              <input id="reset-confirm-pwd" name="confirm" type="password" required minlength="8" class="w-full pl-3.5 pr-10 py-2.5 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
              <button type="button" data-target="reset-confirm-pwd" class="pwd-visibility-toggle absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer bg-transparent border-0">
                <i class="fa-regular fa-eye text-xs"></i>
              </button>
            </div>
          </div>

          <div id="cms-reset-feedback" class="hidden p-3 rounded-[3px] border text-xs"></div>

          <button type="submit" id="cms-reset-submit" class="w-full bg-[#00158a] hover:bg-[#00116e] text-white rounded-[3px] py-2.5 font-bold text-xs shadow-xs transition-colors cursor-pointer">
            Reset Password &amp; Sign In
          </button>
        </form>

        <div class="mt-5 pt-4 border-t border-slate-200 text-center text-xs">
          <button type="button" id="cms-reset-back" class="text-[#00158a] font-bold hover:underline cursor-pointer bg-transparent border-0 p-0">
            &larr; Return to Admin Sign In
          </button>
        </div>
      </div>
    </section>
  `;

  wirePasswordToggles(root);
  wireStrengthMeter(root, "reset-new-pwd");

  root.querySelector("#cms-reset-back")?.addEventListener("click", () => {
    window.history.pushState({}, "", "/admin");
    onBackToLogin();
  });

  root.querySelector<HTMLFormElement>("#cms-reset-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const pwd = String(fd.get("password") || "");
    const confirm = String(fd.get("confirm") || "");
    const feedback = root.querySelector<HTMLElement>("#cms-reset-feedback")!;
    const btn = root.querySelector<HTMLButtonElement>("#cms-reset-submit")!;

    const strength = evaluatePasswordStrength(pwd);
    if (strength.score !== 5) {
      feedback.className = "p-3 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
      feedback.textContent = "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.";
      return;
    }
    if (pwd !== confirm) {
      feedback.className = "p-3 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
      feedback.textContent = "Passwords do not match.";
      return;
    }

    btn.disabled = true;
    btn.textContent = "Updating Password...";
    try {
      const res = await apiFn("/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: String(fd.get("token") || ""), password: pwd }),
      });
      feedback.className = "p-3 rounded-[3px] border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-semibold";
      feedback.textContent = res.message || "Password reset successfully. Redirecting to sign in...";
      setTimeout(() => {
        window.history.pushState({}, "", "/admin");
        onBackToLogin();
      }, 1500);
    } catch (err) {
      feedback.className = "p-3 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
      feedback.textContent = (err as Error).message || "Unable to reset password.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Reset Password & Sign In";
    }
  });
}

export function renderProfileSecurityView(opts: {
  workspace: HTMLElement;
  currentUser: AdminUser;
  csrf: string;
  setCsrf: (next: string) => void;
  setCurrentUser: (u: AdminUser) => void;
  apiFn: (path: string, opts?: RequestInit) => Promise<any>;
  showToast: (msg: string) => void;
  refreshChrome: () => void;
  isAm: boolean;
}) {
  const { workspace, currentUser, setCsrf, setCurrentUser, apiFn, showToast, refreshChrome, isAm } = opts;
  let csrfToken = opts.csrf;
  let userState = currentUser;
  let activeSubTab: "profile" | "security" = "profile";

  const draw = () => {
    const u = userState;
    const initials = (u.fullName || u.email || "AD")
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "AD";

    workspace.innerHTML = `
      <div class="max-w-4xl space-y-4">
        <!-- Compact Header + Tabs -->
        <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-center gap-3.5">
            ${
              u.avatarUrl
                ? `<img src="${esc(u.avatarUrl)}" alt="${esc(u.fullName)}" class="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0" />`
                : `<div class="w-12 h-12 rounded-full bg-[#00158a] text-white flex items-center justify-center font-extrabold text-sm shrink-0">${esc(initials)}</div>`
            }
            <div>
              <h2 class="text-base font-bold text-slate-900">${esc(u.fullName || "ETEF Administrator")}</h2>
              <p class="text-xs text-slate-500">${esc(u.role || "ADMIN")} • ${esc(u.email)}</p>
            </div>
          </div>

          <div class="inline-flex bg-slate-100 p-1 rounded-[3px] border border-slate-200 shrink-0">
            <button type="button" data-pstab="profile" class="px-3.5 py-1.5 rounded-[3px] text-xs font-bold transition cursor-pointer ${
              activeSubTab === "profile" ? "bg-[#00158a] text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }">
              <i class="fa-regular fa-id-badge mr-1"></i> ${isAm ? "መገለጫ" : "Profile Details"}
            </button>
            <button type="button" data-pstab="security" class="px-3.5 py-1.5 rounded-[3px] text-xs font-bold transition cursor-pointer ${
              activeSubTab === "security" ? "bg-[#00158a] text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"
            }">
              <i class="fa-solid fa-shield-halved mr-1"></i> ${isAm ? "ደህንነትና የይለፍ ቃል" : "Security & Password"}
            </button>
          </div>
        </div>

        ${
          activeSubTab === "profile"
            ? `
          <form id="admin-profile-details-form" class="bg-white border border-slate-200 rounded-[3px] p-5 sm:p-6 space-y-4">
            <div class="border-b border-slate-100 pb-2.5 flex items-center justify-between">
              <div>
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "የአስተዳዳሪ መገለጫ" : "Administrator Profile Details"}</h3>
                <p class="text-[11px] text-slate-500">Update your display name, login email, contact phone, and avatar.</p>
              </div>
              <span class="px-2 py-0.5 rounded-[3px] bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">Active Session</span>
            </div>

            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? "ሙሉ ስም" : "Full Name"} <span class="text-rose-600">*</span></label>
                <input name="fullName" required minlength="2" value="${esc(u.fullName)}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? "ኢሜይል" : "Email Address"} <span class="text-rose-600">*</span></label>
                <input name="email" type="email" required value="${esc(u.email)}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
              </div>
            </div>

            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? "ስልክ ቁጥር" : "Phone Number"}</label>
                <input name="phone" type="tel" value="${esc(u.phone || "")}" placeholder="+251 9..." class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Avatar Image (Upload or URL)</label>
                <div class="flex items-center gap-2">
                  <input type="file" id="profile-avatar-file" accept="image/png,image/jpeg,image/webp" class="hidden" />
                  <input name="avatarUrl" id="profile-avatar-url" value="${esc(u.avatarUrl || "")}" placeholder="/images/..." class="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
                  <button type="button" id="profile-avatar-upload-btn" class="px-3 py-2 rounded-[3px] bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 cursor-pointer shrink-0">
                    Upload
                  </button>
                </div>
              </div>
            </div>

            <div id="profile-save-msg" class="hidden p-2.5 rounded-[3px] border text-xs"></div>

            <div class="pt-3 border-t border-slate-100 flex justify-end">
              <button type="submit" id="profile-save-btn" class="px-5 py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs cursor-pointer">
                ${isAm ? "መገለጫ አስቀምጥ" : "Save Profile Details"}
              </button>
            </div>
          </form>
        `
            : `
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <!-- Change Password Form -->
            <form id="admin-change-pwd-form" class="lg:col-span-7 bg-white border border-slate-200 rounded-[3px] p-5 sm:p-6 space-y-4">
              <div class="border-b border-slate-100 pb-2.5">
                <h3 class="text-sm font-bold text-slate-900">Change Administrator Password</h3>
                <p class="text-[11px] text-slate-500">Verifies your current password using scrypt hashing and rotates your active session token.</p>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Current Password</label>
                <div class="relative">
                  <input id="sec-current-pwd" name="currentPassword" type="password" required autocomplete="current-password" class="w-full pl-3.5 pr-10 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
                  <button type="button" data-target="sec-current-pwd" class="pwd-visibility-toggle absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer bg-transparent border-0">
                    <i class="fa-regular fa-eye text-xs"></i>
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">New Password</label>
                <div class="relative">
                  <input id="sec-new-pwd" name="newPassword" type="password" required minlength="8" autocomplete="new-password" class="w-full pl-3.5 pr-10 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
                  <button type="button" data-target="sec-new-pwd" class="pwd-visibility-toggle absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer bg-transparent border-0">
                    <i class="fa-regular fa-eye text-xs"></i>
                  </button>
                </div>
                <div class="mt-2 space-y-1.5">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="text-slate-500 font-medium">Password strength</span>
                    <span id="sec-new-pwd-strength-label" class="font-bold text-slate-700">Enter password</span>
                  </div>
                  <div class="w-full h-1.5 bg-slate-100 rounded-[3px] overflow-hidden">
                    <div id="sec-new-pwd-strength-bar" class="h-1.5 bg-slate-200 rounded-[3px]" style="width:0%"></div>
                  </div>
                  <div id="sec-new-pwd-rules" class="grid grid-cols-2 sm:grid-cols-3 gap-1 text-[10.5px] pt-1">
                    <span data-rule="len" class="flex items-center gap-1 text-slate-500"><i class="fa-regular fa-circle text-[10px]"></i> 8+ chars</span>
                    <span data-rule="upper" class="flex items-center gap-1 text-slate-500"><i class="fa-regular fa-circle text-[10px]"></i> Uppercase</span>
                    <span data-rule="lower" class="flex items-center gap-1 text-slate-500"><i class="fa-regular fa-circle text-[10px]"></i> Lowercase</span>
                    <span data-rule="num" class="flex items-center gap-1 text-slate-500"><i class="fa-regular fa-circle text-[10px]"></i> Number</span>
                    <span data-rule="special" class="flex items-center gap-1 text-slate-500"><i class="fa-regular fa-circle text-[10px]"></i> Special char</span>
                  </div>
                </div>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Confirm New Password</label>
                <div class="relative">
                  <input id="sec-confirm-pwd" name="confirmPassword" type="password" required minlength="8" autocomplete="new-password" class="w-full pl-3.5 pr-10 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
                  <button type="button" data-target="sec-confirm-pwd" class="pwd-visibility-toggle absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer bg-transparent border-0">
                    <i class="fa-regular fa-eye text-xs"></i>
                  </button>
                </div>
              </div>

              <div id="sec-pwd-feedback" class="hidden p-2.5 rounded-[3px] border text-xs"></div>

              <div class="pt-3 border-t border-slate-100 flex justify-end">
                <button type="submit" id="sec-pwd-submit" class="px-5 py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs cursor-pointer">
                  Update Password
                </button>
              </div>
            </form>

            <!-- Send Password Reset Link Card -->
            <div class="lg:col-span-5 bg-white border border-slate-200 rounded-[3px] p-5 sm:p-6 space-y-4">
              <div class="border-b border-slate-100 pb-2.5">
                <h3 class="text-sm font-bold text-slate-900">Email Password Reset Link</h3>
                <p class="text-[11px] text-slate-500">Generate a single-use 30-minute recovery token link for <strong>${esc(u.email)}</strong>.</p>
              </div>

              <p class="text-xs text-slate-600 leading-relaxed">
                Use this option to send a secure reset token to your administrator email or generate a recovery URL if rotating credentials remotely.
              </p>

              <div id="sec-reset-link-feedback" class="hidden p-2.5 rounded-[3px] border text-xs break-all"></div>

              <button type="button" id="sec-send-reset-link-btn" class="w-full px-4 py-2.5 rounded-[3px] border border-[#00158a] text-[#00158a] hover:bg-[#00158a] hover:text-white font-bold text-xs transition-colors cursor-pointer">
                <i class="fa-regular fa-envelope mr-1.5"></i> Send Password Reset Link
              </button>

              <div class="p-3 bg-[#eef5fd] border border-blue-100 rounded-[3px] text-[10.5px] text-slate-700 space-y-1">
                <div class="font-bold text-[#00158a]">SMTP / Email Environment Variables:</div>
                <div class="font-mono text-[10px] text-slate-600">CLIENT_RESET_URL, RESEND_API_KEY or SMTP_HOST, SMTP_PORT=465, SMTP_USER, SMTP_PASS, MAIL_FROM</div>
              </div>
            </div>
          </div>
        `
        }
      </div>
    `;

    workspace.querySelectorAll<HTMLButtonElement>("[data-pstab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSubTab = btn.dataset.pstab === "security" ? "security" : "profile";
        draw();
      });
    });

    if (activeSubTab === "profile") {
      const fileInput = workspace.querySelector<HTMLInputElement>("#profile-avatar-file");
      const urlInput = workspace.querySelector<HTMLInputElement>("#profile-avatar-url");
      workspace.querySelector("#profile-avatar-upload-btn")?.addEventListener("click", () => fileInput?.click());
      fileInput?.addEventListener("change", () => {
        const f = fileInput.files?.[0];
        if (!f) return;
        if (!["image/png", "image/jpeg", "image/webp"].includes(f.type)) {
          showToast("Use a PNG, JPEG, or WebP avatar image.");
          fileInput.value = "";
          return;
        }
        if (f.size > 1_000_000) {
          showToast("Avatar must be under 1 MB.");
          fileInput.value = "";
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          if (urlInput && typeof reader.result === "string") urlInput.value = reader.result;
        };
        reader.readAsDataURL(f);
      });

      workspace.querySelector<HTMLFormElement>("#admin-profile-details-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const form = e.currentTarget as HTMLFormElement;
        if (
          !validateFormRules(
            form,
            [
              { name: "fullName", label: "Full Name", labelAm: "ሙሉ ስም", required: true, minLength: 2, maxLength: 150 },
              { name: "email", label: "Email Address", labelAm: "ኢሜይል", required: true, type: "email" },
              { name: "phone", label: "Phone Number", labelAm: "ስልክ ቁጥር", type: "phone" },
            ],
            isAm
          )
        ) {
          showToast(isAm ? "እባክዎ የተመለከቱትን መስኮች ያስተካክሉ።" : "Please correct the highlighted profile fields.");
          return;
        }
        const fd = new FormData(form);
        const msgBox = workspace.querySelector<HTMLElement>("#profile-save-msg")!;
        const btn = workspace.querySelector<HTMLButtonElement>("#profile-save-btn")!;
        btn.disabled = true;
        btn.textContent = "Saving...";
        try {
          const payload = {
            fullName: String(fd.get("fullName") || "").trim(),
            email: String(fd.get("email") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
            avatarUrl: String(fd.get("avatarUrl") || "").trim(),
          };
          const res = await apiFn("/auth/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
            body: JSON.stringify(payload),
          });
          userState = res.user;
          setCurrentUser(res.user);
          localStorage.setItem("etef_admin_profile", JSON.stringify(res.user));
          adminStore.addLog("System", "UPDATE", `Administrator profile updated (${res.user.email})`);
          refreshChrome();
          showToast("Profile updated successfully");
          draw();
        } catch (err) {
          msgBox.className = "p-2.5 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
          msgBox.textContent = (err as Error).message || "Unable to update profile";
        } finally {
          btn.disabled = false;
          btn.textContent = isAm ? "መገለጫ አስቀምጥ" : "Save Profile Details";
        }
      });
    } else {
      wirePasswordToggles(workspace);
      wireStrengthMeter(workspace, "sec-new-pwd");

      workspace.querySelector<HTMLFormElement>("#admin-change-pwd-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const form = e.currentTarget as HTMLFormElement;
        const feedback = workspace.querySelector<HTMLElement>("#sec-pwd-feedback")!;
        const validPwd = validateFormRules(
          form,
          [
            { name: "currentPassword", label: "Current Password", labelAm: "አሁን ያለው የይለፍ ቃል", required: true },
            {
              name: "newPassword",
              label: "New Password",
              labelAm: "አዲስ የይለፍ ቃል",
              required: true,
              minLength: 8,
              custom: (v) =>
                evaluatePasswordStrength(v).score < 5
                  ? isAm
                    ? "አዲሱ የይለፍ ቃል ትልቅ ፊደል፣ ትንሽ ፊደል፣ ቁጥር እና ልዩ ምልክት መያዝ አለበት።"
                    : "Include uppercase, lowercase, number, and special character."
                  : null,
            },
            {
              name: "confirmPassword",
              label: "Confirm New Password",
              labelAm: "ማረጋገጫ የይለፍ ቃል",
              required: true,
              custom: (v) =>
                v !== (workspace.querySelector<HTMLInputElement>("#sec-new-pwd")?.value || "")
                  ? isAm
                    ? "የይለፍ ቃሎቹ አይመሳሰሉም።"
                    : "New password and confirmation do not match."
                  : null,
            },
          ],
          isAm
        );
        if (!validPwd) {
          showToast(isAm ? "እባክዎ የይለፍ ቃል መስፈርቶችን ያሟሉ።" : "Please fix the password validation errors.");
          return;
        }

        const fd = new FormData(form);
        const currentPassword = String(fd.get("currentPassword") || "");
        const newPassword = String(fd.get("newPassword") || "");
        const confirmPassword = String(fd.get("confirmPassword") || "");
        const btn = workspace.querySelector<HTMLButtonElement>("#sec-pwd-submit")!;

        btn.disabled = true;
        btn.textContent = "Updating...";
        try {
          const res = await apiFn("/auth/change-password", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
            body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
          });
          if (res.csrfToken) { csrfToken = res.csrfToken; setCsrf(res.csrfToken); }
          adminStore.addLog("System", "UPDATE", "Administrator password changed & prior sessions rotated");
          feedback.className = "p-2.5 rounded-[3px] border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-semibold";
          feedback.textContent = res.message || "Password updated successfully.";
          form.reset();
          wireStrengthMeter(workspace, "sec-new-pwd");
          showToast("Password changed securely");
        } catch (err) {
          feedback.className = "p-2.5 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
          feedback.textContent = (err as Error).message || "Unable to update password.";
        } finally {
          btn.disabled = false;
          btn.textContent = "Update Password";
        }
      });

      workspace.querySelector("#sec-send-reset-link-btn")?.addEventListener("click", async () => {
        const btn = workspace.querySelector<HTMLButtonElement>("#sec-send-reset-link-btn")!;
        const box = workspace.querySelector<HTMLElement>("#sec-reset-link-feedback")!;
        btn.disabled = true;
        btn.textContent = "Generating reset link...";
        try {
          const res = await apiFn("/auth/send-reset-link", {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
          });
          box.className = "p-2.5 rounded-[3px] border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs space-y-1";
          box.innerHTML = `<p class="font-semibold">${esc(res.message)}</p>` +
            (res.devResetUrl ? `<p class="text-[11px]"><a href="${esc(res.devResetUrl)}" target="_blank" class="text-[#00158a] underline font-bold">${esc(res.devResetUrl)}</a></p>` : "");
          showToast("Password reset link generated");
        } catch (err) {
          box.className = "p-2.5 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
          box.textContent = (err as Error).message || "Failed to send reset link.";
        } finally {
          btn.disabled = false;
          btn.innerHTML = '<i class="fa-regular fa-envelope mr-1.5"></i> Send Password Reset Link';
        }
      });
    }
  };

  draw();
}
