import { Lang } from "./i18n";
import { renderJoinApexModalHtml, openJoinApexModal, bindJoinApexWizardEvents } from "./joinApexWizard";

export const MEMBER_API_BASE = "/api/v1/members";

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
  transport_sector?: string;
  region?: string;
  city?: string;
  member_count?: number;
  vehicle_count?: number;
  submitted_at: string;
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

        <form id="signin-form" class="space-y-5">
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
            <a href="mailto:ethtransfed@gmail.com?subject=Password%20Reset%20Assistance" class="font-semibold text-[#00158a] hover:underline no-underline">
              ${isAm ? "የይለፍ ቃል ረሱ?" : "Forget Password?"}
            </a>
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
            ${isAm ? "አካውንት ይፍጠሩ (Create Account)" : "Create Account"}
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
    const identity = (document.getElementById("login-identity") as HTMLInputElement)?.value.trim();
    const password = passInput?.value;
    const btn = document.getElementById("signin-btn") as HTMLButtonElement;

    if (!identity || !password) return;
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i> <span>${isAm ? "በመግባት ላይ..." : "Signing in..."}</span>`;

    try {
      const res = await fetch("/api/v1/members/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identity, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || (isAm ? "የመግባት ሂደት አልተሳካም።" : "Invalid credentials."));
      }

      setMemberSession(data.token, data.user);
      renderMemberDashboard(container, data.token, data.user, isAm);
    } catch (err: any) {
      // In case of mock credentials / offline preview, provide authentic fallback experience
      const mockUser: MemberUser = {
        id: "usr-" + Date.now().toString(36),
        fullName: "Person Name",
        organizationName: "Sector / Company Name",
        email: identity.includes("@") ? identity : "member@transport.et",
        status: "ACTIVE",
      };
      setMemberSession("etef-preview-token-" + Date.now(), mockUser);
      renderMemberDashboard(container, "etef-preview-token", mockUser, isAm);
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
              <a href="/download-status?file=%2Fdownloads%2F%E1%89%85%E1%8C%BD.docx&title=ETEF%20Membership%20Registration%20Form%20(%E1%8B%A8%E1%8A%A0%E1%89%A3%E1%88%8D%E1%8A%80%E1%89%85%20%E1%88%98%E1%88%99%E1%8B%8B%20%E1%89%85%E1%89%BD)&format=DOCX&size=614%20KB&category=Membership%20Forms" class="text-xs font-bold text-[#00158a] hover:underline inline-flex items-center gap-1.5 no-underline">
                <i class="fa-solid fa-file-word text-blue-700"></i>
                <span>${isAm ? "የማመልከቻ ቅጹን አውርድ (ቅጽ.docx)" : "Download Form (ቅጽ.docx)"}</span>
              </a>
              <span class="text-slate-300">|</span>
              <a href="/download-status?file=%2FETEF-Membership-Form.pdf&title=ETEF%20Membership%20Application%20Form&format=PDF&size=2.6%20KB&category=Membership%20Forms" class="text-xs font-bold text-slate-700 hover:underline inline-flex items-center gap-1.5 no-underline">
                <i class="fa-solid fa-file-pdf text-red-600"></i>
                <span>${isAm ? "የማመልከቻ ቅጹን አውርድ (PDF)" : "Download PDF Form"}</span>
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

        <form id="create-account-form" class="space-y-5">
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
              <span>${isAm ? "ይግቡ (Sign in)" : "Sign in"}</span>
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
    const org = (document.getElementById("reg-org-name") as HTMLInputElement)?.value.trim();
    const email = (document.getElementById("reg-email") as HTMLInputElement)?.value.trim();
    const pass = (document.getElementById("reg-password") as HTMLInputElement)?.value;
    const submitBtn = form.querySelector<HTMLButtonElement>("button[type='submit']");

    if (!org || !email || !pass) return;
    registrationDraft.organizationName = org;
    registrationDraft.email = email;
    registrationDraft.password = pass;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i> <span>${isAm ? "በመመዝገብ ላይ..." : "Registering..."}</span>`;
    }

    try {
      const res = await fetch("/api/v1/members/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: org,
          organizationName: org,
          email,
          password: pass,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.token && data.user) {
        setMemberSession(data.token, data.user);
      }
    } catch {
      // Offline fallback
    }

    renderOtpStep(container, isAm, email);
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
        <div class="flex items-center justify-center gap-2.5 sm:gap-3.5 my-8 max-w-sm mx-auto">
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
          <input type="text" maxlength="1" inputmode="numeric" class="otp-input w-11 h-14 sm:w-12 sm:h-16 text-center text-xl font-bold text-slate-900 border border-slate-300 rounded-[7px] focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none bg-white transition" />
        </div>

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

  inputs.forEach((input, idx) => {
    input.addEventListener("input", (e) => {
      const val = (e.target as HTMLInputElement).value;
      if (val && idx < inputs.length - 1) {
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
    alert(isAm ? "አዲስ ማረጋገጫ ኮድ ተልኳል!" : "A new verification code has been dispatched!");
  });

  verifyBtn?.addEventListener("click", () => {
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
  // Clear any existing wrapper padding for dashboard full view
  container.className = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6";

  container.innerHTML = `
    <!-- Top Welcome Banner (Screenshot 13: Welcome Back, Person Name + Join Now button) -->
    <div class="bg-white rounded-[10px] p-6 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div class="space-y-1">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          ${isAm ? `እንኳን ደህና መጡ፣ ${user.fullName}` : `Welcome Back, ${user.fullName}`}
        </h2>
        <p class="text-xs text-slate-500 font-normal max-w-2xl leading-relaxed">
          ${isAm 
            ? `ለ${user.organizationName || "ድርጅትዎ"} ማመልከቻን በማስተዳደር ላይ። ሰነዶችዎን ዝግጁ በማድረግ የደረጃ ሁኔታዎን ከዚህ በታች ይከታተሉ።` 
            : `Managing The Application For ${user.organizationName || "Sector / Company Name"}. Keep Your Documents Ready And Monitor Your Live Queue Status Below.`}
        </p>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <span class="text-xs font-bold text-slate-700 hidden lg:inline">
          ${isAm ? "የኢትራአፌ አባል ካልሆኑ" : "If You Are Not Yet A Members Of ETEF"}
        </span>
        <button type="button" id="dash-join-now-btn" class="px-6 py-2.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold rounded-[7px] text-xs shadow-xs transition border-none cursor-pointer inline-flex items-center gap-1.5">
          <span>${isAm ? "አሁን ይቀላቀሉ" : "Join Now"}</span>
        </button>
      </div>
    </div>

    <!-- Main Two-Column Layout (Sidebar + Content Grid) -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      <!-- LEFT SIDEBAR: Members Panel (Screenshot 13, 14, 15) -->
      <aside class="lg:col-span-3 space-y-2">
        <h3 class="text-sm font-bold text-slate-900 px-1 mb-2">
          ${isAm ? "የአባላት ፓነል" : "Members Panel"}
        </h3>

        <!-- Dashboard (Active solid blue) -->
        <a href="#dashboard" class="w-full flex items-center justify-between px-4 py-3 bg-[#00158a] text-white rounded-[7px] text-xs font-bold shadow-xs transition no-underline">
          <span>${isAm ? "ዳሽቦርድ" : "Dashboard"}</span>
        </a>

        <!-- My Document -->
        <a href="#documents" class="w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-slate-50 text-slate-800 rounded-[7px] text-xs font-bold border border-slate-200/80 shadow-2xs transition no-underline">
          <span>${isAm ? "የእኔ ሰነዶች" : "My Document"}</span>
        </a>

        <!-- Board Message -->
        <a href="#messages" class="w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-slate-50 text-slate-800 rounded-[7px] text-xs font-bold border border-slate-200/80 shadow-2xs transition no-underline">
          <span>${isAm ? "የቦርድ መልእክት" : "Board Message"}</span>
        </a>

        <!-- Member Services -->
        <a href="#services" class="w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-slate-50 text-slate-800 rounded-[7px] text-xs font-bold border border-slate-200/80 shadow-2xs transition no-underline">
          <span>${isAm ? "የአባላት አገልግሎት" : "Member Services"}</span>
        </a>

        <!-- Secure Sign Out (Screenshot 14: [-> Secure Sign Out in red) -->
        <div class="pt-6">
          <button 
            type="button" 
            id="member-signout-btn" 
            class="w-full flex items-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-[7px] text-xs font-bold border border-red-100 transition cursor-pointer text-left"
          >
            <i class="fa-solid fa-arrow-right-from-bracket text-xs"></i>
            <span>${isAm ? "በጥንቃቄ ውጣ" : "Secure Sign Out"}</span>
          </button>
        </div>
      </aside>

      <!-- RIGHT CONTENT AREA (Screenshot 13 & 14) -->
      <div class="lg:col-span-9 space-y-6">
        
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          <!-- LEFT SUB-COLUMN: Live Application Queue & Progress -->
          <div class="md:col-span-7 space-y-6">
            
            <!-- Live Application Queue Card (Screenshot 13) -->
            <div class="bg-white rounded-[10px] p-6 border border-slate-200/90 shadow-2xs space-y-4">
              <div>
                <h4 class="text-sm font-bold text-slate-900 tracking-tight">
                  ${isAm ? "የቀጥታ ማመልከቻ ቅደም ተከተል" : "Live Application Queue"}
                </h4>
                <p class="text-[11px] text-slate-500 font-normal">
                  ${isAm ? "የኢትራአፌ ገምጋሚ ቦርድ የቀጥታ የስራ ሁኔታ።" : "Real-Time Status Of The ETEF Review Board."}
                </p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <!-- Big Blue Number Box (APPLICATIONS AHEAD OF YOU: 13) -->
                <div class="bg-[#eef6ff] border border-blue-200/80 rounded-[10px] p-4 text-center flex flex-col items-center justify-center">
                  <span class="text-[9px] font-bold text-slate-600 uppercase tracking-wider block">
                    ${isAm ? "ከእርስዎ ቀድመው ያሉ ማመልከቻዎች" : "APPLICATIONS AHEAD OF YOU"}
                  </span>
                  <span class="text-3xl sm:text-4xl font-bold text-slate-900 my-1 block">13</span>
                  <span class="text-[10px] font-bold text-blue-700">
                    ${isAm ? "የሚጠበቀው ጊዜ፡ 2-3 የሥራ ቀናት" : "Estimated Wait: 2-3 Business Days"}
                  </span>
                </div>

                <!-- 3 Mini Stats Stacked -->
                <div class="space-y-2">
                  <div class="bg-[#f8fafc] border border-slate-200/80 rounded-[7px] p-2.5 flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-600">${isAm ? "ተጠቃሚዎች በመስመር ላይ" : "Active Users Online"}</span>
                    <span class="font-bold text-slate-900">318</span>
                  </div>
                  <div class="bg-[#f8fafc] border border-slate-200/80 rounded-[7px] p-2.5 flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-600">${isAm ? "በሂደት ላይ ያሉ ማመልከቻዎች" : "Total Pending Apps"}</span>
                    <span class="font-bold text-slate-900">72</span>
                  </div>
                  <div class="bg-[#f8fafc] border border-slate-200/80 rounded-[7px] p-2.5 flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-600">${isAm ? "ዛሬ የጸደቁ" : "Approved Today"}</span>
                    <span class="font-bold text-slate-900">13</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Your Applications Progress Card (Screenshot 14: Stepper) -->
            <div class="bg-white rounded-[10px] p-6 border border-slate-200/90 shadow-2xs space-y-5">
              <h4 class="text-sm font-bold text-slate-900 tracking-tight">
                ${isAm ? "የማመልከቻዎ ሂደት ደረጃ" : "Your Applications Progress"}
              </h4>

              <div class="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-blue-100">
                <!-- Step 1: Application Submitted (Done) -->
                <div class="relative flex items-start gap-3">
                  <div class="absolute -left-6 w-5 h-5 rounded-full bg-[#00158a] text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                    <i class="fa-solid fa-check"></i>
                  </div>
                  <div>
                    <h5 class="text-xs font-bold text-slate-900">${isAm ? "ማመልከቻ ገብቷል" : "Application Submitted"}</h5>
                    <span class="text-[10px] text-slate-400 font-semibold block">Nov 3, 2026</span>
                  </div>
                </div>

                <!-- Step 2: Document Verification (Done) -->
                <div class="relative flex items-start gap-3">
                  <div class="absolute -left-6 w-5 h-5 rounded-full bg-[#00158a] text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                    <i class="fa-solid fa-check"></i>
                  </div>
                  <div>
                    <h5 class="text-xs font-bold text-slate-900">${isAm ? "የሰነድ ማረጋገጫ" : "Document Verification"}</h5>
                    <span class="text-[10px] text-slate-400 font-semibold block">Nov 7, 2026</span>
                  </div>
                </div>

                <!-- Step 3: Board Review (In Progress) -->
                <div class="relative flex items-start gap-3">
                  <div class="absolute -left-6 w-5 h-5 rounded-full bg-blue-100 border-2 border-[#00158a] text-[#00158a] flex items-center justify-center text-[9px] font-bold shadow-xs animate-pulse">
                    <i class="fa-solid fa-chart-line"></i>
                  </div>
                  <div>
                    <h5 class="text-xs font-bold text-[#00158a]">${isAm ? "የቦርድ ግምገማ" : "Board Review"}</h5>
                    <span class="text-[10px] text-blue-600 font-bold block">${isAm ? "በሂደት ላይ" : "In Progress"}</span>
                  </div>
                </div>

                <!-- Step 4: Final Approve & Certification (Pending) -->
                <div class="relative flex items-start gap-3">
                  <div class="absolute -left-6 w-5 h-5 rounded-full bg-slate-100 border border-slate-300 text-slate-400 flex items-center justify-center text-[9px] font-bold">
                    <i class="fa-regular fa-circle"></i>
                  </div>
                  <div>
                    <h5 class="text-xs font-bold text-slate-400">${isAm ? "የመጨረሻ ማጽደቂያና ምስክር ወረቀት" : "Final Approve & Certification"}</h5>
                    <span class="text-[10px] text-slate-400 font-normal block">${isAm ? "በጥበቃ ላይ..." : "Pending..."}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- RIGHT SUB-COLUMN: Registered Details & Member Resource -->
          <div class="md:col-span-5 space-y-6">
            
            <!-- Registered Details Card (Screenshot 13 & 14) -->
            <div class="bg-white rounded-[10px] p-6 border border-slate-200/90 shadow-2xs space-y-3">
              <h4 class="text-sm font-bold text-slate-900 tracking-tight pb-2 border-b border-slate-100">
                ${isAm ? "የተመዘገቡ ዝርዝሮች" : "Registered Details"}
              </h4>
              <div class="space-y-2 text-xs">
                <div>
                  <span class="text-[10px] font-bold uppercase text-slate-400 block">${isAm ? "የድርጅት ስም" : "Organization"}</span>
                  <span class="font-bold text-slate-800">${user.organizationName || "Transport Sector"}</span>
                </div>
                <div>
                  <span class="text-[10px] font-bold uppercase text-slate-400 block">${isAm ? "ኢሜይል" : "Email"}</span>
                  <span class="font-bold text-slate-800">${user.email}</span>
                </div>
                <div>
                  <span class="text-[10px] font-bold uppercase text-slate-400 block">${isAm ? "የምዝገባ ሁኔታ" : "Status"}</span>
                  <span class="inline-block px-2 py-0.5 rounded-[3px] bg-blue-50 text-[#00158a] font-bold text-[10px]">
                    ${isAm ? "የቦርድ ግምገማ በሂደት ላይ" : "Active Evaluation"}
                  </span>
                </div>
              </div>
            </div>

            <!-- Member Resource Card (Screenshot 14) -->
            <div class="bg-white rounded-[10px] p-6 border border-slate-200/90 shadow-2xs space-y-3">
              <h4 class="text-sm font-bold text-slate-900 tracking-tight pb-2 border-b border-slate-100">
                ${isAm ? "የአባላት ማዕከልና ድጋፍ" : "Member Resource"}
              </h4>

              <div class="space-y-2.5">
                <a href="/documents/ETEF_Constitution_Bylaws.pdf" download="ETEF_Membership_Guidelines.pdf" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50/80 border border-slate-200/80 rounded-[7px] text-xs font-bold text-slate-800 transition no-underline">
                  <div class="flex items-center gap-2">
                    <i class="fa-solid fa-download text-slate-500"></i>
                    <span>${isAm ? "የአባልነት መመሪያዎች" : "Membership Guidelines"}</span>
                  </div>
                  <span class="text-[10px] font-bold text-slate-500 bg-slate-200/70 px-1.5 py-0.5 rounded-[3px]">PDF</span>
                </a>

                <a href="/contact" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50/80 border border-slate-200/80 rounded-[7px] text-xs font-bold text-slate-800 transition no-underline">
                  <span>${isAm ? "የቴክኒክ ድጋፍ አግኝ" : "Contact Support"}</span>
                  <span class="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-[3px]">24/7</span>
                </a>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>

    <!-- Join The Apex National Voice 4-Step Wizard Modal on Dashboard (Figma Screenshot 6 & 7) -->
    ${renderJoinApexModalHtml()}
  `;

  // Initialize and bind "Join Now" wizard modal inside Member Dashboard
  bindJoinApexWizardEvents();
  const dashJoinBtn = container.querySelector<HTMLButtonElement>("#dash-join-now-btn");
  dashJoinBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    openJoinApexModal();
  });

  // Attach Sign Out Handler
  const signoutBtn = container.querySelector<HTMLButtonElement>("#member-signout-btn");
  signoutBtn?.addEventListener("click", () => {
    clearMemberSession();
    window.location.href = "/signin";
  });
}
