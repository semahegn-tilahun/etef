import { Lang } from "./i18n";
import { validateFormRules } from "./formValidation";
import { renderFormalMemberDashboard } from "./memberDashboardView";
import { showFlashToast, safeParseJson } from "./portalUi";

const API_V1_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");
export const MEMBER_API_BASE = `${API_V1_BASE}/members`;

export interface MemberUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  organizationName?: string;
  status?: string;
}

export interface MemberApplication {
  id: string;
  reference: string;
  status: string;
  organization_name: string;
  organization_type?: string;
  email?: string;
  phone?: string;
  transport_sector?: string;
  region?: string;
  city?: string;
  sub_city?: string;
  woreda?: string;
  office_address?: string;
  member_count?: number;
  vehicle_count?: number;
  general_manager_name?: string;
  general_manager_phone?: string;
  general_manager_email?: string;
  federation_representative_name?: string;
  federation_representative_phone?: string;
  signature_path?: string | null;
  seal_path?: string | null;
  trade_license_path?: string | null;
  payment_proof_path?: string | null;
  payment_channel?: string;
  payment_reference?: string;
  payment_amount?: string;
  submitted_at: string;
  review_note?: string | null;
  form_data?: any;
}

const TOKEN_KEY = "etef_member_token";
const USER_KEY = "etef_member_user";

export function getMemberToken(): string | null {
  return typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
}

export function getMemberUser(): MemberUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setMemberSession(token: string, user: MemberUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearMemberSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Temporary in-memory state for registration workflow
let registrationDraft = {
  fullName: "",
  organizationName: "",
  email: "",
  password: "",
};

export async function mountMemberPortal(container: HTMLElement, lang: Lang) {
  const isAm = lang === "አማ";
  const token = getMemberToken();
  const user = getMemberUser();

  const urlParams = new URLSearchParams(window.location.search);
  const resetToken = (urlParams.get("reset_token") || "").trim();
  if (resetToken) {
    renderMemberResetPasswordStep(container, resetToken, isAm);
    return;
  }

  // Check if URL explicitly requests signup flow
  const path = window.location.pathname;
  const isSignupPath = path === "/signup" || path === "/sign-up" || path === "/register" || path === "/membership" || path === "/memberships";

  if (user && token && !isSignupPath) {
    await renderMemberDashboard(container, token, user, isAm);
  } else if (isSignupPath) {
    renderEligibilityStep(container, isAm);
  } else {
    renderSignInStep(container, isAm);
  }
}

/* ==========================================================================
   VIEW 1: SIGN IN (Figma Screenshot 1 & 2: Welcome Back, node-id=1710-844)
   ========================================================================== */
function renderSignInStep(container: HTMLElement, isAm: boolean) {
  container.innerHTML = `
    <div class="max-w-xl mx-auto">
      <!-- Chamfered White Card (Figma exact top-right chamfer: node-id=1710-844) -->
      <div class="bg-white rounded-[10px] shadow-xl p-8 sm:p-12 border border-slate-200/90 relative" style="clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%);">
        
        <div class="mb-8">
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
            ${isAm ? "እንኳን ደህና መጡ" : "Welcome Back"}
          </h1>
          <p class="text-xs sm:text-sm text-slate-500 font-normal">
            ${isAm ? "እባክዎ በይፋዊ የኢትራአፌ አካውንትዎ ይግቡ" : "Please sign in with your official ETEF account"}
          </p>
        </div>

        <div id="auth-alert" class="hidden mb-6 p-3.5 rounded-[7px] text-xs font-semibold"></div>

        <form id="signin-form" novalidate class="space-y-5">
          <!-- Email Address or Reg ID -->
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-2">
              ${isAm ? "የኢሜይል አድራሻ ወይም መለያ ቁጥር" : "Email Address or Reg ID"}
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                <i class="fa-regular fa-envelope"></i>
              </span>
              <input 
                type="text" 
                id="login-identity" 
                required 
                placeholder="${isAm ? "ኢሜይልዎን ወይም መለያዎን ያስገቡ" : "Enter your email or ID"}" 
                class="w-full pl-10 pr-4 py-3 rounded-[7px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs sm:text-sm text-slate-900 bg-white placeholder-slate-400 transition"
              />
            </div>
          </div>

          <!-- Password -->
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-2">
              ${isAm ? "የይለፍ ቃል" : "Password"}
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                <i class="fa-solid fa-lock"></i>
              </span>
              <input 
                type="password" 
                id="login-password" 
                required 
                placeholder="* * * * * *" 
                class="w-full pl-10 pr-10 py-3 rounded-[7px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs sm:text-sm text-slate-900 bg-white placeholder-slate-400 tracking-wider transition"
              />
              <button 
                type="button" 
                id="toggle-password-btn" 
                class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition bg-transparent border-none cursor-pointer"
                aria-label="Toggle password visibility"
              >
                <i class="fa-regular fa-eye text-sm"></i>
              </button>
            </div>
          </div>

          <!-- Remember me & Forget Password -->
          <div class="flex items-center justify-between text-xs pt-1">
            <label class="flex items-center gap-2 cursor-pointer select-none text-slate-600">
              <input type="checkbox" id="remember-me" checked class="rounded text-[#00158a] focus:ring-[#00158a] w-4 h-4 cursor-pointer" />
              <span>${isAm ? "አስታውሰኝ" : "Remember me"}</span>
            </label>
            <button type="button" id="member-forgot-password-btn" class="font-semibold text-[#00158a] hover:underline bg-transparent border-0 p-0 cursor-pointer">
              ${isAm ? "የይለፍ ቃል ረሱ?" : "Forget Password?"}
            </button>
          </div>

          <!-- Sign In Submit Button (Solid Deep Blue #00158a) -->
          <button 
            type="submit" 
            id="signin-btn" 
            class="w-full py-3.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold rounded-[7px] text-xs sm:text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer border-none mt-4"
          >
            <span>${isAm ? "ግባ" : "Sign in"}</span>
          </button>
        </form>

        <!-- Divider: Not a federation member? (Figma Screenshot 3: node-id=1710-844) -->
        <div class="relative flex py-5 items-center my-2">
          <div class="flex-grow border-t border-slate-300"></div>
          <span class="flex-shrink mx-4 text-xs text-slate-500 font-medium select-none">
            ${isAm ? "የፌዴሬሽኑ አባል አይደሉም?" : "Not a federation member?"}
          </span>
          <div class="flex-grow border-t border-slate-300"></div>
        </div>

        <!-- Apply for ETEF Membership (Figma Screenshot 3: Outline Button) -->
        <a 
          href="/signup" 
          id="go-to-signup-btn" 
          class="w-full py-3.5 bg-white hover:bg-slate-50 text-[#00158a] font-bold rounded-[7px] text-xs sm:text-sm transition-all border-2 border-[#00158a] flex items-center justify-center gap-2 cursor-pointer shadow-2xs no-underline block text-center"
        >
          <span>${isAm ? "ለኢትራአፌ አባልነት ያመልክቱ" : "Apply for ETEF Membership"}</span>
        </a>

        <!-- Explicit Create Account Option -->
        <div class="mt-4 text-center">
          <span class="text-xs text-slate-500">${isAm ? "አዲስ ተጠቃሚ ነዎት? " : "Don't have an account? "}</span>
          <a href="/signup" id="create-account-link" class="text-xs font-bold text-[#00158a] hover:underline no-underline">
            ${isAm ? "አካውንት ይፍጠሩ" : "Create Account"}
          </a>
        </div>

      </div>
    </div>
  `;

  // Attach Sign In Event Handlers
  const form = container.querySelector<HTMLFormElement>("#signin-form");
  const togglePassBtn = container.querySelector<HTMLButtonElement>("#toggle-password-btn");
  const passInput = container.querySelector<HTMLInputElement>("#login-password");
  const alertBox = container.querySelector<HTMLElement>("#auth-alert");
  const goToSignupBtn = container.querySelector<HTMLElement>("#go-to-signup-btn");
  const createAccountLink = container.querySelector<HTMLElement>("#create-account-link");

  const navigateToSignup = (e: Event) => {
    e.preventDefault();
    window.history.pushState({}, "", "/signup");
    renderEligibilityStep(container, isAm);
    document.title = isAm ? "ለአባልነት ይመዝገቡ | ETEF" : "Sign Up For Membership | ETEF";
  };

  goToSignupBtn?.addEventListener("click", navigateToSignup);
  createAccountLink?.addEventListener("click", navigateToSignup);

  container.querySelector<HTMLButtonElement>("#member-forgot-password-btn")?.addEventListener("click", (e) => {
    e.preventDefault();
    const prefill = (container.querySelector<HTMLInputElement>("#login-identity")?.value || "").trim();
    renderMemberForgotPasswordStep(container, isAm, prefill.includes("@") ? prefill : "");
  });

  togglePassBtn?.addEventListener("click", () => {
    if (!passInput) return;
    if (passInput.type === "password") {
      passInput.type = "text";
      togglePassBtn.innerHTML = '<i class="fa-regular fa-eye-slash text-sm"></i>';
    } else {
      passInput.type = "password";
      togglePassBtn.innerHTML = '<i class="fa-regular fa-eye text-sm"></i>';
    }
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const valid = validateFormRules(
      form,
      [
        {
          selector: "#login-identity",
          label: "Email Address",
          labelAm: "ኢሜይል አድራሻ",
          required: true,
          type: "email",
        },
        {
          selector: "#login-password",
          label: "Password",
          labelAm: "የይለፍ ቃል",
          required: true,
          minLength: 6,
        },
      ],
      isAm
    );
    if (!valid) {
      showFlashToast(isAm ? "እባክዎ ትክክለኛ ኢሜይል እና የይለፍ ቃል ያስገቡ።" : "Please enter valid sign-in credentials.", "error");
      return;
    }

    const identity = (document.getElementById("login-identity") as HTMLInputElement)?.value.trim();
    const password = passInput?.value || "";
    const btn = document.getElementById("signin-btn") as HTMLButtonElement;

    if (alertBox) {
      alertBox.className = "hidden mb-6 p-3.5 rounded-[7px] text-xs font-semibold";
      alertBox.textContent = "";
    }
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i> <span>${isAm ? "በመግባት ላይ..." : "Signing in..."}</span>`;

    try {
      const res = await fetch(`${MEMBER_API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identity, password }),
      });
      const data = await safeParseJson(res);
      if (!res.ok || !data.success) {
        const fallback =
          res.status === 404 || res.status === 405
            ? isAm
              ? "የአባላት መግቢያ አገልግሎት በአሁኑ ጊዜ በሰርቨሩ ላይ አልተገኘም (HTTP " + res.status + ")።"
              : `Member sign-in service unavailable on API host (HTTP ${res.status}).`
            : isAm
            ? "የመግባት ሂደት አልተሳካም።"
            : "Invalid email or password.";
        throw new Error(data.message && data.message !== "Route not found" ? data.message : fallback);
      }

      setMemberSession(data.token, data.user);
      showFlashToast(isAm ? "በተሳካ ሁኔታ ወደ አባላት ፖርታል ገብተዋል።" : "Signed in to ETEF Member Portal.", "success");
      await renderMemberDashboard(container, data.token, data.user, isAm);
    } catch (err: any) {
      const msg = err?.message || (isAm ? "የተሳሳተ ኢሜይል ወይም የይለፍ ቃል" : "Invalid email or password.");
      if (alertBox) {
        alertBox.className = "mb-6 p-3.5 rounded-[7px] text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200";
        alertBox.textContent = msg;
      }
      showFlashToast(msg, "error");
      btn.disabled = false;
      btn.innerHTML = `<span>${isAm ? "ግባ" : "Sign in"}</span>`;
    }
  });
}

/* ==========================================================================
   VIEW 2: SIGN UP - STEP 1: CHECK ELIGIBILITY (Figma Screenshot 4, 5, 7, node-id=1801-2974)
   ========================================================================== */
function renderEligibilityStep(container: HTMLElement, isAm: boolean) {
  container.innerHTML = `
    <div class="max-w-xl mx-auto">
      <!-- Chamfered White Card -->
      <div class="bg-white rounded-[10px] shadow-xl p-8 sm:p-12 border border-slate-200/90 relative" style="clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%);">
        
        <!-- Back Link -->
        <button type="button" id="back-to-signin-btn" class="flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-[#00158a] transition mb-3 bg-transparent border-none cursor-pointer p-0">
          <i class="fa-solid fa-arrow-left text-xs"></i>
          <span>${isAm ? "አካውንት አለዎት? ወደ መግቢያ ይመለሱ" : "have an account back to sign in"}</span>
        </button>

        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
          ${isAm ? "ብቁነትዎን ያረጋግጡ" : "Check Eligibility"}
        </h1>
        <p class="text-xs sm:text-sm text-slate-500 font-normal leading-relaxed mb-6">
          ${isAm 
            ? "የፌዴሬሽኑን ሕጋዊ ተልዕኮና ታማኝነት ለመጠበቅ፣ የተመዘገቡ የትራንስፖርት አሠሪዎች ብቻ አካውንት መፍጠር ይችላሉ።" 
            : "To ensure the integrity of the Federation, only statutory transport employers may create an account."}
        </p>

        <!-- Eligibility Checkboxes Box (Figma exact white bordered box) -->
        <div class="border border-slate-200/90 rounded-[10px] p-6 space-y-4 mb-6">
          <label class="flex items-start gap-3 cursor-pointer text-xs sm:text-sm text-slate-700 leading-snug select-none">
            <input type="checkbox" id="eligibility-check-1" class="mt-0.5 rounded text-[#00158a] focus:ring-[#00158a] w-4 h-4 cursor-pointer" />
            <span>${isAm ? "በኢትዮጵያ ውስጥ በሕጋዊ መንገድ የሚንቀሳቀስ የንግድ ትራንስፖርት ዘርፍ ድርጅት እወክላለሁ።" : "I represent a legally registered commercial transport sector entity currently operating in Ethiopia."}</span>
          </label>
          <label class="flex items-start gap-3 cursor-pointer text-xs sm:text-sm text-slate-700 leading-snug select-none">
            <input type="checkbox" id="eligibility-check-2" class="mt-0.5 rounded text-[#00158a] focus:ring-[#00158a] w-4 h-4 cursor-pointer" />
            <span>${isAm ? "ሕጋዊ የንግድ ምዝገባ የምስክር ወረቀት እና የትራንስፖርት ንግድ ስራ ፈቃድ አለኝ።" : "I possess a valid Commercial Registration Certificate and a valid Transport Operating License."}</span>
          </label>
        </div>

        <!-- Continue Button (Disabled light blue by default, turns #00158a when both checked) -->
        <button 
          type="button" 
          id="continue-to-signup-btn" 
          disabled 
          class="w-full py-3.5 bg-[#94b4f0] text-white font-bold rounded-[7px] text-xs sm:text-sm transition-all shadow-xs cursor-not-allowed border-none flex items-center justify-center"
        >
          ${isAm ? "ምዝገባውን ቀጥል" : "Continue to Sign Up"}
        </button>

        <!-- Prefer paper application? Card (Screenshot 5) -->
        <div class="mt-6 bg-[#f0f7fe] rounded-[10px] p-5 sm:p-6 border border-blue-100/80 flex items-start gap-4">
          <div class="w-11 h-11 rounded-[7px] bg-[#dbeafe] text-[#00158a] flex items-center justify-center shrink-0 text-lg shadow-2xs">
            <i class="fa-solid fa-download"></i>
          </div>
          <div class="space-y-1">
            <h4 class="text-xs font-bold text-slate-900">
              ${isAm ? "በወረቀት ማመልከት ይመርጣሉ?" : "Prefer paper application?"}
            </h4>
            <p class="text-xs text-slate-600 leading-relaxed font-normal">
              ${isAm 
                ? "የበይነመረብ አካውንት መፍጠር ካልፈለጉ፣ አካላዊውን ቅጽ በማውረድ አትመውና ሞልተው በአዲስ አበባ ዋና መሥሪያ ቤታችን በአካል ማስገባት ይችላሉ።" 
                : "If you prefer not to create an online account, you can download the physical form, print it, and submit it manually to our Addis Ababa headquarters."}
            </p>
            <div class="pt-1.5 flex flex-wrap items-center gap-3">
              <a href="/download-status?file=%2Fdownloads%2FETEF_Membership_Registration_Form.docx&filename=ETEF-Membership-Registration-Form.docx&title=ETEF%20Membership%20Registration%20Form&format=DOCX&size=600%20KB&category=Membership%20Forms" class="text-xs font-bold text-[#00158a] hover:underline inline-flex items-center gap-1.5 no-underline">
                <i class="fa-solid fa-file-word text-blue-700"></i>
                <span>${isAm ? "የማመልከቻ ቅጹን አውርድ (form.docx)" : "Download Form (form.docx)"}</span>
              </a>
              <span class="text-slate-300">|</span>
              <a href="/download-status?file=%2FETEF-Membership-Form.pdf&filename=ETEF-Membership-Form.pdf&title=ETEF%20Membership%20Application%20Form&format=PDF&size=1.1%20MB&category=Membership%20Forms" class="text-xs font-bold text-slate-700 hover:underline inline-flex items-center gap-1.5 no-underline">
                <i class="fa-solid fa-file-pdf text-red-600"></i>
                <span>${isAm ? "የማመልከቻ ቅጹን በፒዲኤፍ አውርድ (form.pdf)" : "Download Form (form.pdf)"}</span>
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;

  // Attach Step 1 logic
  const check1 = container.querySelector<HTMLInputElement>("#eligibility-check-1");
  const check2 = container.querySelector<HTMLInputElement>("#eligibility-check-2");
  const continueBtn = container.querySelector<HTMLButtonElement>("#continue-to-signup-btn");
  const backToSigninBtn = container.querySelector<HTMLButtonElement>("#back-to-signin-btn");

  const updateBtnState = () => {
    if (!continueBtn || !check1 || !check2) return;
    const bothChecked = check1.checked && check2.checked;
    if (bothChecked) {
      continueBtn.disabled = false;
      continueBtn.className = "w-full py-3.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold rounded-[7px] text-xs sm:text-sm transition-all shadow-md cursor-pointer border-none flex items-center justify-center";
    } else {
      continueBtn.disabled = true;
      continueBtn.className = "w-full py-3.5 bg-[#94b4f0] text-white font-bold rounded-[7px] text-xs sm:text-sm transition-all shadow-xs cursor-not-allowed border-none flex items-center justify-center";
    }
  };

  check1?.addEventListener("change", updateBtnState);
  check2?.addEventListener("change", updateBtnState);

  continueBtn?.addEventListener("click", () => {
    renderCreateAccountStep(container, isAm);
  });

  backToSigninBtn?.addEventListener("click", () => {
    window.history.pushState({}, "", "/signin");
    renderSignInStep(container, isAm);
  });
}

/* ==========================================================================
   VIEW 3: SIGN UP - STEP 2: CREATE ACCOUNT (Figma Screenshot 8, node-id=1814-3268)
   ========================================================================== */
function renderCreateAccountStep(container: HTMLElement, isAm: boolean) {
  container.innerHTML = `
    <div class="max-w-xl mx-auto">
      <!-- Chamfered White Card -->
      <div class="bg-white rounded-[10px] shadow-xl p-8 sm:p-12 border border-slate-200/90 relative" style="clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%);">
        
        <!-- Back Link & Have an account? Sign in -->
        <div class="flex items-center justify-between mb-3">
          <button type="button" id="back-to-eligibility-btn" class="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#00158a] transition bg-transparent border-none cursor-pointer p-0">
            <i class="fa-solid fa-arrow-left text-xs"></i>
            <span>${isAm ? "ተመለስ" : "Back"}</span>
          </button>
          <a href="/signin" class="create-account-to-signin-link text-xs font-semibold text-[#00158a] hover:underline no-underline inline-flex items-center gap-1">
            <span>${isAm ? "አካውንት አለዎት? ይግቡ" : "Have an account? Sign in"}</span>
          </a>
        </div>

        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
          ${isAm ? "አካውንት ይፍጠሩ" : "Create Account"}
        </h1>
        <p class="text-xs sm:text-sm text-slate-500 font-normal leading-relaxed mb-6">
          ${isAm 
            ? "የአባልነት ማመልከቻዎን ለማስገባት የኢትራአፌ ፖርታል ምስክርነትዎን ያዘጋጁ።" 
            : "Set up your ETEF portal credentials to access the membership application."}
        </p>

        <div id="reg-alert" class="hidden mb-4 p-3 rounded-[7px] text-xs font-semibold"></div>
        <form id="create-account-form" novalidate class="space-y-5">
          <!-- Registered Organization Name -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">
              ${isAm ? "የተመዘገበው ድርጅት ስም *" : "Registered Organization Name *"}
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                <i class="fa-regular fa-building"></i>
              </span>
              <input 
                type="text" 
                id="reg-org-name" 
                required 
                placeholder="${isAm ? "ሕጋዊ የዘርፍ ስም" : "Legal Sector name"}" 
                value="${registrationDraft.organizationName || ""}"
                class="w-full pl-10 pr-4 py-3 rounded-[7px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs sm:text-sm text-slate-900 bg-white placeholder-slate-400 transition"
              />
            </div>
          </div>

          <!-- Official Email Address -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">
              ${isAm ? "ይፋዊ የኢሜይል አድራሻ *" : "Official Email Address *"}
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                <i class="fa-regular fa-envelope"></i>
              </span>
              <input 
                type="email" 
                id="reg-email" 
                required 
                placeholder="email@company.com" 
                value="${registrationDraft.email || ""}"
                class="w-full pl-10 pr-4 py-3 rounded-[7px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs sm:text-sm text-slate-900 bg-white placeholder-slate-400 transition"
              />
            </div>
          </div>

          <!-- Create Password -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">
              ${isAm ? "የይለፍ ቃል ፍጠር *" : "Create Password *"}
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                <i class="fa-solid fa-lock"></i>
              </span>
              <input 
                type="password" 
                id="reg-password" 
                required 
                minlength="6"
                placeholder="* * * * * *" 
                class="w-full pl-10 pr-4 py-3 rounded-[7px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs sm:text-sm text-slate-900 bg-white placeholder-slate-400 tracking-wider transition"
              />
            </div>
          </div>

          <!-- Submit Button -->
          <button 
            type="submit" 
            class="w-full py-3.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold rounded-[7px] text-xs sm:text-sm transition-all shadow-md flex items-center justify-center cursor-pointer border-none mt-6"
          >
            <span>${isAm ? "ተመዝገብ" : "Sign up"}</span>
          </button>

          <!-- Have an account? Sign in option (Figma exact) -->
          <div class="mt-5 text-center text-xs text-slate-500">
            <span>${isAm ? "አካውንት አለዎት? " : "Have an account? "}</span>
            <a href="/signin" class="create-account-to-signin-link font-bold text-[#00158a] hover:underline no-underline">
              <span>${isAm ? "ይግቡ" : "Sign in"}</span>
            </a>
          </div>
        </form>

      </div>
    </div>
  `;

  const form = container.querySelector<HTMLFormElement>("#create-account-form");
  const backBtn = container.querySelector<HTMLButtonElement>("#back-to-eligibility-btn");

  backBtn?.addEventListener("click", () => {
    renderEligibilityStep(container, isAm);
  });

  container.querySelectorAll(".create-account-to-signin-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      window.history.pushState({}, "", "/signin");
      renderSignInStep(container, isAm);
      document.title = isAm ? "የአባላት መግቢያ | ETEF" : "Member Portal & Sign In | ETEF";
    });
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const regAlert = container.querySelector<HTMLElement>("#reg-alert");
    if (regAlert) {
      regAlert.className = "hidden mb-4 p-3 rounded-[7px] text-xs font-semibold";
      regAlert.textContent = "";
    }
    const valid = validateFormRules(
      form,
      [
        {
          selector: "#reg-org-name",
          label: "Organization Name",
          labelAm: "የድርጅት ስም",
          required: true,
          minLength: 2,
          maxLength: 255,
        },
        {
          selector: "#reg-email",
          label: "Official Email Address",
          labelAm: "ይፋዊ የኢሜይል አድራሻ",
          required: true,
          type: "email",
        },
        {
          selector: "#reg-password",
          label: "Password",
          labelAm: "የይለፍ ቃል",
          required: true,
          minLength: 8,
          custom: (v) =>
            /[A-Za-z]/.test(v) && /\d/.test(v)
              ? null
              : isAm
              ? "የይለፍ ቃሉ ቢያንስ አንድ ፊደል እና አንድ ቁጥር መያዝ አለበት።"
              : "Password must include at least one letter and one number.",
        },
      ],
      isAm
    );
    if (!valid) {
      showFlashToast(isAm ? "እባክዎ የምዝገባ መስኮችን በትክክል ይሙሉ።" : "Please correct the highlighted registration fields.", "error");
      return;
    }

    const org = (document.getElementById("reg-org-name") as HTMLInputElement)?.value.trim();
    const email = (document.getElementById("reg-email") as HTMLInputElement)?.value.trim();
    const pass = (document.getElementById("reg-password") as HTMLInputElement)?.value;
    const submitBtn = form.querySelector<HTMLButtonElement>("button[type='submit']");

    registrationDraft.organizationName = org;
    registrationDraft.email = email;
    registrationDraft.password = pass;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i> <span>${isAm ? "በመመዝገብ ላይ..." : "Registering..."}</span>`;
    }

    try {
      const res = await fetch(`${MEMBER_API_BASE}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: org,
          organizationName: org,
          email,
          password: pass,
        }),
      });
      const data = await safeParseJson(res);
      if (!res.ok || !data.success) {
        throw new Error(data.message || (isAm ? "መመዝገብ አልተቻለም።" : "Unable to create account."));
      }
      if (data.token && data.user) {
        setMemberSession(data.token, data.user);
      }
      showFlashToast(isAm ? "አካውንት ተፈጥሯል፤ ኢሜይልዎን ያረጋግጡ።" : "Account created! Complete email verification.", "success");
      renderOtpStep(container, isAm, email);
    } catch (err: any) {
      const msg = err?.message || (isAm ? "ምዝገባው አልተሳካም።" : "Registration failed. Please check your details.");
      if (regAlert) {
        regAlert.className = "mb-4 p-3 rounded-[7px] text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200";
        regAlert.textContent = msg;
      }
      showFlashToast(msg, "error");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>${isAm ? "ተመዝገብ" : "Sign up"}</span>`;
      }
    }
  });
}

/* ==========================================================================
   VIEW 4: SIGN UP - STEP 3: VERIFY EMAIL OTP (Figma Screenshot 9 & 10, node-id=1814-3490)
   ========================================================================== */
function renderOtpStep(container: HTMLElement, isAm: boolean, targetEmail: string) {
  container.innerHTML = `
    <div class="max-w-xl mx-auto">
      <!-- Chamfered White Card -->
      <div class="bg-white rounded-[10px] shadow-xl p-8 sm:p-12 border border-slate-200/90 relative text-center" style="clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%);">
        
        <!-- Back Link -->
        <div class="text-left mb-3">
          <button type="button" id="back-to-account-btn" class="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#00158a] transition bg-transparent border-none cursor-pointer p-0">
            <i class="fa-solid fa-arrow-left text-xs"></i>
            <span>${isAm ? "ተመለስ" : "Back"}</span>
          </button>
        </div>

        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
          ${isAm ? "ኢሜይልዎን ያረጋግጡ" : "Verify Your Email"}
        </h1>
        <p class="text-xs sm:text-sm text-slate-500 font-normal leading-relaxed mb-6">
          ${isAm 
            ? `ባለ 6 አሃዝ ማረጋገጫ ኮድ ወደ <strong class="text-slate-800">${targetEmail}</strong> ልከናል።` 
            : `We've sent a 6-digit verification code to <strong class="text-slate-800">${targetEmail}</strong>.`}
        </p>

        <!-- 6 Digit Input Boxes (Screenshot 9 & 10) -->
        <div class="flex items-center justify-center gap-2.5 sm:gap-3.5 my-6 max-w-sm mx-auto">
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
        </div>
        <div id="otp-feedback" class="hidden mb-4 p-2.5 rounded-[7px] text-xs font-semibold"></div>

        <!-- Verify & Continue Button -->
        <button 
          type="button" 
          id="verify-otp-btn" 
          class="w-full py-3.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold rounded-[7px] text-xs sm:text-sm transition-all shadow-md flex items-center justify-center cursor-pointer border-none"
        >
          ${isAm ? "አረጋግጥና ቀጥል" : "Verify & Continue"}
        </button>

        <!-- Resend Code Link -->
        <div class="mt-6 text-xs text-slate-500">
          <span>${isAm ? "ኮዱ አልደረሰዎትም? " : "Didn't receive the code? "}</span>
          <button type="button" id="resend-otp-btn" class="font-bold text-[#00158a] hover:underline bg-transparent border-none cursor-pointer">
            ${isAm ? "ኮዱን በድጋሚ ላክ" : "Resend Code"}
          </button>
        </div>

      </div>
    </div>
  `;

  const inputs = Array.from(container.querySelectorAll<HTMLInputElement>(".otp-input"));
  const verifyBtn = container.querySelector<HTMLButtonElement>("#verify-otp-btn");
  const resendBtn = container.querySelector<HTMLButtonElement>("#resend-otp-btn");
  const backBtn = container.querySelector<HTMLButtonElement>("#back-to-account-btn");

  inputs[0]?.focus();

  const otpFeedback = container.querySelector<HTMLElement>("#otp-feedback");
  inputs.forEach((input, idx) => {
    input.addEventListener("input", (e) => {
      const target = e.target as HTMLInputElement;
      target.value = target.value.replace(/\D/g, "").slice(0, 1);
      if (otpFeedback) otpFeedback.classList.add("hidden");
      if (target.value && idx < inputs.length - 1) {
        inputs[idx + 1].focus();
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !input.value && idx > 0) {
        inputs[idx - 1].focus();
      }
    });
  });

  backBtn?.addEventListener("click", () => {
    renderCreateAccountStep(container, isAm);
  });

  resendBtn?.addEventListener("click", () => {
    const msg = isAm ? "አዲስ ማረጋገጫ ኮድ ተልኳል!" : "A new verification code has been dispatched!";
    if (otpFeedback) {
      otpFeedback.className = "mb-4 p-2.5 rounded-[7px] text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200";
      otpFeedback.textContent = msg;
    }
    showFlashToast(msg, "info");
  });

  verifyBtn?.addEventListener("click", () => {
    const code = inputs.map((i) => i.value.trim()).join("");
    if (!/^\d{6}$/.test(code)) {
      const msg = isAm ? "እባክዎ ባለ 6 አሃዝ የማረጋገጫ ኮዱን ሙሉ በሙሉ ያስገቡ።" : "Please enter the complete 6-digit numeric verification code.";
      if (otpFeedback) {
        otpFeedback.className = "mb-4 p-2.5 rounded-[7px] text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200";
        otpFeedback.textContent = msg;
      }
      showFlashToast(msg, "error");
      inputs.find((i) => !i.value.trim())?.focus();
      return;
    }
    showFlashToast(isAm ? "ኢሜይልዎ በተሳካ ሁኔታ ተረጋግጧል።" : "Verification complete.", "success");
    renderCongratsStep(container, isAm);
  });
}

/* ==========================================================================
   VIEW 5: SIGN UP - STEP 4: CONGRATULATIONS !! (Figma Screenshot 11, node-id=1814-3678)
   ========================================================================== */
function renderCongratsStep(container: HTMLElement, isAm: boolean) {
  container.innerHTML = `
    <div class="max-w-xl mx-auto">
      <!-- Chamfered White Card -->
      <div class="bg-white rounded-[10px] shadow-xl p-8 sm:p-12 border border-slate-200/90 relative text-center" style="clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%);">
        
        <!-- Header with Check Badge -->
        <div class="flex items-center justify-center gap-2 mb-2">
          <i class="fa-solid fa-shield-halved text-[#00158a] text-xl"></i>
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            ${isAm ? "እንኳን ደስ አለዎት !!" : "Congratulations !!"}
          </h1>
        </div>

        <p class="text-xs sm:text-sm text-slate-500 font-normal leading-relaxed max-w-md mx-auto mb-10">
          ${isAm 
            ? "ኢሜይልዎ በተሳካ ሁኔታ ተረጋግጧል፤ አሁን በመግባት ዳሽቦርድዎን ማየት ይችላሉ።" 
            : "Your email is successfully verified, now you can sign in and access your dashboard."}
        </p>

        <!-- Big Verified Blue Scalloped Emblem (Screenshot 11) -->
        <div class="my-10 flex items-center justify-center">
          <div class="relative w-28 h-28 flex items-center justify-center">
            <!-- 12-point scalloped star badge in solid deep blue -->
            <svg class="w-28 h-28 text-[#00158a] drop-shadow-md" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l1.6 3.1 3.5-.8.8 3.5 3.1 1.6-1.6 3.1.8 3.5-3.5.8-.8 3.5-3.1-1.6-3.1 1.6-.8-3.5-3.5-.8.8-3.5-1.6-3.1 3.1-1.6.8-3.5 3.5.8z"/>
            </svg>
            <i class="fa-solid fa-check text-white text-3xl font-bold absolute inset-0 flex items-center justify-center"></i>
          </div>
        </div>

        <!-- Continue Button -->
        <button 
          type="button" 
          id="congrats-continue-btn" 
          class="w-full py-3.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold rounded-[7px] text-xs sm:text-sm transition-all shadow-md flex items-center justify-center cursor-pointer border-none"
        >
          ${isAm ? "ወደ ዳሽቦርድ ቀጥል" : "Continue to Dashboard"}
        </button>

      </div>
    </div>
  `;

  const btn = container.querySelector<HTMLButtonElement>("#congrats-continue-btn");
  btn?.addEventListener("click", () => {
    const newUser: MemberUser = {
      id: "usr-" + Date.now().toString(36),
      fullName: registrationDraft.fullName || "Person Name",
      organizationName: registrationDraft.organizationName || "Sector / Company Name",
      email: registrationDraft.email || "email@company.com",
      status: "ACTIVE",
    };
    setMemberSession("etef-member-token-" + Date.now(), newUser);
    renderMemberDashboard(container, "etef-member-token", newUser, isAm);
  });
}

/* ==========================================================================
   VIEW 6: MEMBERS PANEL / DASHBOARD (Figma Screenshot 13, 14, 15, node-id=1819-3889)
   ========================================================================== */
async function renderMemberDashboard(container: HTMLElement, token: string, user: MemberUser, isAm: boolean) {
  await renderFormalMemberDashboard({
    container,
    token,
    user,
    isAm,
    apiBase: MEMBER_API_BASE,
    onUpdateUserSession: (nextToken, nextUser) => setMemberSession(nextToken, nextUser),
    onClearSessionOnly: () => clearMemberSession(),
    onSignOut: () => {
      clearMemberSession();
      window.location.href = "/signin";
    },
  });
}

/* ==========================================================================
   VIEW 7: MEMBER FORGOT & RESET PASSWORD FLOW
   ========================================================================== */
function renderMemberForgotPasswordStep(container: HTMLElement, isAm: boolean, prefillEmail = "") {
  const safePrefill = String(prefillEmail || "").replace(/["&<>']/g, "");
  container.innerHTML = `
    <div class="max-w-xl mx-auto">
      <div class="bg-white rounded-[10px] shadow-xl p-8 sm:p-12 border border-slate-200/90 relative" style="clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%);">
        <div class="mb-6">
          <div class="w-11 h-11 rounded-[7px] bg-[#eef5fd] text-[#00158a] flex items-center justify-center text-lg mb-4 border border-blue-200">
            <i class="fa-solid fa-key"></i>
          </div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight mb-1.5">
            ${isAm ? "የአባል የይለፍ ቃል ዳግም ማስጀመር" : "Reset Member Password"}
          </h1>
          <p class="text-xs sm:text-sm text-slate-500">
            ${isAm
              ? "በኢትራአፌ የተመዘገበውን የኢሜይል አድራሻዎን ያስገቡ፤ የይለፍ ቃል መቀየሪያ መመሪያ እንልክልዎታለን።"
              : "Enter your registered member account email address and we will send you a secure password reset link."}
          </p>
        </div>

        <form id="member-forgot-form" novalidate class="space-y-4">
          <div>
            <label for="member-forgot-email" class="block text-xs font-semibold text-slate-700 mb-2">
              ${isAm ? "የተመዘገበ የኢሜይል አድራሻ *" : "Registered Email Address *"}
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                <i class="fa-regular fa-envelope"></i>
              </span>
              <input
                type="email"
                id="member-forgot-email"
                required
                value="${safePrefill}"
                placeholder="office@company.com"
                class="w-full pl-10 pr-4 py-3 rounded-[7px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs sm:text-sm text-slate-900 bg-white placeholder-slate-400 transition"
              />
            </div>
          </div>

          <div id="member-forgot-feedback" class="hidden p-3.5 rounded-[7px] border text-xs leading-relaxed"></div>

          <button
            type="submit"
            id="member-forgot-submit"
            class="w-full py-3.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold rounded-[7px] text-xs sm:text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer border-none"
          >
            <span>${isAm ? "የማስጀመሪያ መልእክት ላክ" : "Send Password Reset Link"}</span>
          </button>

          <div class="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
            <button type="button" id="member-forgot-back-btn" class="font-bold text-[#00158a] hover:underline bg-transparent border-0 p-0 cursor-pointer flex items-center gap-1.5">
              <i class="fa-solid fa-arrow-left text-[11px]"></i>
              <span>${isAm ? "ወደ መግቢያ ተመለስ" : "Back to Sign in"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  container.querySelector("#member-forgot-back-btn")?.addEventListener("click", () => {
    renderSignInStep(container, isAm);
  });

  const form = container.querySelector<HTMLFormElement>("#member-forgot-form");
  const feedback = container.querySelector<HTMLElement>("#member-forgot-feedback");
  const submitBtn = container.querySelector<HTMLButtonElement>("#member-forgot-submit");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form || !feedback || !submitBtn) return;

    const ok = validateFormRules(
      form,
      [{ selector: "#member-forgot-email", label: "Registered Email", labelAm: "የተመዘገበ ኢሜይል", required: true, type: "email" }],
      isAm
    );
    if (!ok) {
      showFlashToast(isAm ? "እባክዎ ትክክለኛ የኢሜይል አድራሻ ያስገቡ።" : "Please enter a valid registered email address.", "error");
      return;
    }

    const email = (container.querySelector<HTMLInputElement>("#member-forgot-email")?.value || "").trim();
    const origHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i> <span>${isAm ? "በመላክ ላይ..." : "Sending..."}</span>`;
    feedback.classList.add("hidden");
    feedback.textContent = "";

    try {
      const res = await fetch(`${MEMBER_API_BASE}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await safeParseJson(res);
      if (!res.ok || !data.success) {
        throw new Error(data.message || (isAm ? "የማስጀመሪያ መልእክት መላክ አልተቻለም።" : "Could not send password reset instructions."));
      }

      feedback.className = "p-3.5 rounded-[7px] border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs space-y-2 leading-relaxed";
      const msgNode = document.createElement("p");
      msgNode.className = "font-semibold m-0";
      msgNode.textContent = data.message || (isAm ? "የይለፍ ቃል መቀየሪያ መመሪያ ወደ ኢሜይልዎ ተልኳል።" : "Password reset instructions sent.");
      feedback.appendChild(msgNode);

      if (data.devResetUrl) {
        try {
          const parsedUrl = new URL(String(data.devResetUrl), window.location.origin);
          const tok = parsedUrl.searchParams.get("reset_token") || "";
          if (tok) {
            const openBtn = document.createElement("button");
            openBtn.type = "button";
            openBtn.className = "mt-2 px-3 py-1.5 rounded-[5px] bg-[#00158a] text-white font-bold text-[11px] cursor-pointer border-0 inline-flex items-center gap-1.5";
            openBtn.innerHTML = `<i class="fa-solid fa-arrow-right"></i><span>${isAm ? "የይለፍ ቃል መቀየሪያ ክፈት" : "Open Password Reset Form"}</span>`;
            openBtn.addEventListener("click", () => {
              window.history.pushState({}, "", `/signin?reset_token=${encodeURIComponent(tok)}`);
              renderMemberResetPasswordStep(container, tok, isAm);
            });
            feedback.appendChild(openBtn);
          }
        } catch {
          // ignore malformed URL
        }
      }
      feedback.classList.remove("hidden");
      showFlashToast(msgNode.textContent, "success");
    } catch (err: any) {
      const msg = err?.message || (isAm ? "የማስጀመሪያ መልእክት መላክ አልተቻለም።" : "Unable to process password reset request.");
      feedback.className = "p-3.5 rounded-[7px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
      feedback.textContent = msg;
      feedback.classList.remove("hidden");
      showFlashToast(msg, "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHtml;
    }
  });
}

function renderMemberResetPasswordStep(container: HTMLElement, resetToken: string, isAm: boolean) {
  container.innerHTML = `
    <div class="max-w-xl mx-auto">
      <div class="bg-white rounded-[10px] shadow-xl p-8 sm:p-12 border border-slate-200/90 relative" style="clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 0 100%);">
        <div class="mb-6">
          <div class="w-11 h-11 rounded-[7px] bg-[#eef5fd] text-[#00158a] flex items-center justify-center text-lg mb-4 border border-blue-200">
            <i class="fa-solid fa-shield-halved"></i>
          </div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight mb-1.5">
            ${isAm ? "አዲስ የይለፍ ቃል ያስገቡ" : "Set New Member Password"}
          </h1>
          <p class="text-xs sm:text-sm text-slate-500">
            ${isAm
              ? "ቢያንስ 10 ቁምፊዎችን፣ አቢይ/ንዑስ ፊደል፣ ቁጥር እና ልዩ ምልክት የያዘ ጠንካራ የይለፍ ቃል ይምረጡ።"
              : "Choose a strong new password (10+ characters with upper/lowercase letters, a number, and a symbol)."}
          </p>
        </div>

        <form id="member-reset-form" novalidate class="space-y-4">
          <div>
            <label for="member-reset-password" class="block text-xs font-semibold text-slate-700 mb-2">
              ${isAm ? "አዲስ የይለፍ ቃል *" : "New Password *"}
            </label>
            <div class="relative">
              <input
                type="password"
                id="member-reset-password"
                required
                placeholder="••••••••••"
                class="w-full px-3.5 pr-10 py-3 rounded-[7px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs sm:text-sm text-slate-900 bg-white transition"
              />
              <button type="button" data-toggle-reset-pass="member-reset-password" class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer" aria-label="Toggle password">
                <i class="fa-regular fa-eye text-sm"></i>
              </button>
            </div>
          </div>

          <div>
            <label for="member-reset-confirm" class="block text-xs font-semibold text-slate-700 mb-2">
              ${isAm ? "አዲሱን የይለፍ ቃል ያረጋግጡ *" : "Confirm New Password *"}
            </label>
            <div class="relative">
              <input
                type="password"
                id="member-reset-confirm"
                required
                placeholder="••••••••••"
                class="w-full px-3.5 pr-10 py-3 rounded-[7px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs sm:text-sm text-slate-900 bg-white transition"
              />
              <button type="button" data-toggle-reset-pass="member-reset-confirm" class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer" aria-label="Toggle confirm password">
                <i class="fa-regular fa-eye text-sm"></i>
              </button>
            </div>
          </div>

          <div id="member-reset-feedback" class="hidden p-3.5 rounded-[7px] border text-xs leading-relaxed"></div>

          <button
            type="submit"
            id="member-reset-submit"
            class="w-full py-3.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold rounded-[7px] text-xs sm:text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer border-none"
          >
            <span>${isAm ? "የይለፍ ቃል አዘምን" : "Update Password"}</span>
          </button>

          <div class="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
            <button type="button" id="member-reset-back-btn" class="font-bold text-[#00158a] hover:underline bg-transparent border-0 p-0 cursor-pointer flex items-center gap-1.5">
              <i class="fa-solid fa-arrow-left text-[11px]"></i>
              <span>${isAm ? "ወደ መግቢያ ተመለስ" : "Back to Sign in"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>("[data-toggle-reset-pass]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-toggle-reset-pass") || "";
      const inp = container.querySelector<HTMLInputElement>(`#${targetId}`);
      if (!inp) return;
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      btn.innerHTML = show ? '<i class="fa-regular fa-eye-slash text-sm"></i>' : '<i class="fa-regular fa-eye text-sm"></i>';
    });
  });

  container.querySelector("#member-reset-back-btn")?.addEventListener("click", () => {
    window.history.replaceState({}, "", "/signin");
    renderSignInStep(container, isAm);
  });

  const form = container.querySelector<HTMLFormElement>("#member-reset-form");
  const feedback = container.querySelector<HTMLElement>("#member-reset-feedback");
  const submitBtn = container.querySelector<HTMLButtonElement>("#member-reset-submit");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form || !feedback || !submitBtn) return;

    const passIn = container.querySelector<HTMLInputElement>("#member-reset-password");
    const confirmIn = container.querySelector<HTMLInputElement>("#member-reset-confirm");
    const ok = validateFormRules(
      form,
      [
        {
          selector: "#member-reset-password",
          label: "New Password",
          labelAm: "አዲስ የይለፍ ቃል",
          required: true,
          minLength: 10,
          custom: (val) => {
            if (!/[A-Z]/.test(val) || !/[a-z]/.test(val) || !/\d/.test(val) || !/[^A-Za-z0-9]/.test(val)) {
              return isAm
                ? "አቢይ/ንዑስ ፊደል፣ ቁጥር እና ልዩ ምልክት ያካትቱ።"
                : "Include uppercase, lowercase, number, and symbol characters.";
            }
            return null;
          },
        },
        {
          selector: "#member-reset-confirm",
          label: "Confirm Password",
          labelAm: "የይለፍ ቃል ማረጋገጫ",
          required: true,
          custom: (val) =>
            val !== (passIn?.value || "")
              ? isAm
                ? "የይለፍ ቃሎቹ አልተመሳሰሉም።"
                : "Passwords do not match."
              : null,
        },
      ],
      isAm
    );
    if (!ok) {
      showFlashToast(isAm ? "እባክዎ የይለፍ ቃል መስፈርቶችን ያረጋግጡ።" : "Please fix the password fields.", "error");
      return;
    }

    const origHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i> <span>${isAm ? "በማዘመን ላይ..." : "Updating..."}</span>`;
    feedback.classList.add("hidden");

    try {
      const res = await fetch(`${MEMBER_API_BASE}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, password: passIn?.value || "", confirmPassword: confirmIn?.value || "" }),
      });
      const data = await safeParseJson(res);
      if (!res.ok || !data.success) {
        throw new Error(data.message || (isAm ? "የይለፍ ቃሉን ማዘመን አልተቻለም።" : "Unable to update password."));
      }

      clearMemberSession();
      const successMsg = data.message || (isAm ? "የይለፍ ቃልዎ በተሳካ ሁኔታ ተዘምኗል። አሁን መግባት ይችላሉ።" : "Password updated successfully. Redirecting to Sign in...");
      feedback.className = "p-3.5 rounded-[7px] border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-semibold";
      feedback.textContent = successMsg;
      feedback.classList.remove("hidden");
      showFlashToast(successMsg, "success");

      window.history.replaceState({}, "", "/signin");
      window.setTimeout(() => renderSignInStep(container, isAm), 2000);
    } catch (err: any) {
      const msg = err?.message || (isAm ? "የይለፍ ቃሉን ማዘመን አልተቻለም።" : "Unable to reset password.");
      feedback.className = "p-3.5 rounded-[7px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
      feedback.textContent = msg;
      feedback.classList.remove("hidden");
      showFlashToast(msg, "error");
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHtml;
    }
  });
}
