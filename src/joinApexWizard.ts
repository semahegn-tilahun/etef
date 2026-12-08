// ETEF Join The Apex National Voice 5-Step Wizard Modal
// Steps: 1. Organization (synced Name & Email) -> 2. Contact -> 3. Documents & 2-Mode Signature
// -> 4. Payment Channels & Proof Image -> 5. Review & Submit -> Success (3s auto-close to Applications)

import { getCurrentLang } from "./i18n";
import { validateFormRules, isValidPhone } from "./formValidation";
import { acquireModalLock, requestModalCloseWithGuard, showFlashToast, safeParseJson } from "./portalUi";
import { getMemberToken, getMemberUser, MEMBER_API_BASE, type MemberApplication } from "./memberPortal";

const PUBLIC_API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");

export interface PaymentChannelItem {
  code: string;
  name_en: string;
  name_am?: string;
  account_name: string;
  account_number: string;
  instructions_en?: string;
  instructions_am?: string;
  fee_amount_etb: number | string;
}

const DEFAULT_PAYMENT_CHANNELS: PaymentChannelItem[] = [
  {
    code: "CBE",
    name_en: "Commercial Bank of Ethiopia (CBE)",
    name_am: "የኢትዮጵያ ንግድ ባንክ (CBE)",
    account_name: "Ethiopian Transport Employers Federation",
    account_number: "1000234567891",
    instructions_en: "Transfer the membership fee via CBE Branch, CBE Birr, or Mobile Banking and attach a photo/screenshot of your slip.",
    instructions_am: "የአባልነት ክፍያውን በCBE ቅርንጫፍ ወይም በሞባይል ባንኪንግ ያስተላልፉና የደረሰኙን ፎቶ ያያይዙ።",
    fee_amount_etb: 2500,
  },
  {
    code: "TELEBIRR",
    name_en: "Telebirr Merchant Pay",
    name_am: "ቴሌብር (Telebirr)",
    account_name: "ETEF Secretariat Finance Desk",
    account_number: "+251 980 724 573",
    instructions_en: "Send the membership fee using Telebirr and attach the confirmation receipt screenshot.",
    instructions_am: "ክፍያውን በቴሌብር ይክፈሉና የማረጋገጫ ደረሰኙን ስክሪንሾት ያያይዙ።",
    fee_amount_etb: 2500,
  },
  {
    code: "AWASH",
    name_en: "Awash Bank",
    name_am: "አዋሽ ባንክ (Awash Bank)",
    account_name: "Ethiopian Transport Employers Federation",
    account_number: "01320089451200",
    instructions_en: "Deposit or transfer to ETEF Awash Bank account and attach the receipt image.",
    instructions_am: "ወደ አዋሽ ባንክ ሂሳብ ቁጥር ገቢ ያድርጉና የደረሰኙን ፎቶ ያያይዙ።",
    fee_amount_etb: 2500,
  },
];

let releaseApexLock: (() => void) | null = null;
let apexWizardCompleted = false;
let apexRedirectTimer: number | null = null;
let apexCountdownTimer: number | null = null;

function clearWizardTimers() {
  if (apexRedirectTimer !== null) {
    window.clearTimeout(apexRedirectTimer);
    apexRedirectTimer = null;
  }
  if (apexCountdownTimer !== null) {
    window.clearInterval(apexCountdownTimer);
    apexCountdownTimer = null;
  }
}

const escHtml = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));

export function renderJoinApexModalHtml(editApp?: MemberApplication | null): string {
  const isAm = getCurrentLang() === "አማ";
  const isEdit = Boolean(editApp?.id);
  const member = getMemberUser();
  const initialOrg = escHtml(member?.organizationName || "");
  const initialOrgEmail = escHtml(member?.email || "");
  const initialName = escHtml(member?.fullName || "");
  const initialEmail = escHtml(member?.email || "");
  const initialPhone = escHtml(member?.phone || "");
  const lockOrgName = Boolean(member?.organizationName);
  const lockOrgEmail = Boolean(member?.email);
  const nowDate = new Date();
  const todayIso = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, "0")}-${String(nowDate.getDate()).padStart(2, "0")}`;
  const sectorChoices = isAm
    ? [
        { value: "ደረቅ ጭነት", label: "ደረቅ ጭነት" },
        { value: "አገር አቋ.የሕ.", label: "አገር አቋ.የሕ. (የሕዝብ ትራንስፖርት)" },
        { value: "ፈሳሽ", label: "ፈሳሽ" },
        { value: "ታክሲ", label: "ታክሲ" },
        { value: "ማንሻና መጎተቻ", label: "ማንሻና መጎተቻ" },
        { value: "ሌላ", label: "ሌላ" },
      ]
    : [
        { value: "Dry cargo", label: "Dry Cargo" },
        { value: "Cross-border passenger transport", label: "Intercity / Cross-border Public Transport" },
        { value: "Liquid cargo", label: "Liquid Cargo" },
        { value: "Taxi", label: "Taxi" },
        { value: "Lifting and towing", label: "Lifting and Towing" },
        { value: "Other", label: "Other" },
      ];
  const boardGridHtml = Array.from({ length: 7 }, (_, i) => {
    const idx = i + 1;
    const isFirst = idx === 1;
    const reqAttr = isFirst ? "required" : "";
    const reqMark = isFirst ? ' <span class="text-rose-600">*</span>' : "";
    return `
      <div data-wiz-board-row="${idx}" class="${isFirst ? "" : "hidden "}grid grid-cols-1 sm:grid-cols-[44px_1fr_1fr_1fr_28px] gap-2 items-center bg-slate-50 border border-slate-200 rounded-[3px] p-2">
        <span class="text-[11px] font-bold text-[#00158a]">4.${idx}${reqMark}</span>
        <input type="text" id="wiz-board-name-${idx}" name="wiz_board_name_${idx}" ${reqAttr} placeholder="${isAm ? "ሙሉ ስም" : "Full Name"}" class="px-2.5 py-1.5 rounded-[3px] border border-slate-300 bg-white text-xs text-slate-900 focus:border-[#00158a] outline-none" />
        <input type="text" id="wiz-board-role-${idx}" name="wiz_board_role_${idx}" ${reqAttr} placeholder="${isAm ? "የሥራ ድርሻ" : "Role / Position"}" class="px-2.5 py-1.5 rounded-[3px] border border-slate-300 bg-white text-xs text-slate-900 focus:border-[#00158a] outline-none" />
        <input type="tel" id="wiz-board-phone-${idx}" name="wiz_board_phone_${idx}" ${reqAttr} placeholder="${isAm ? "ስልክ ቁጥር" : "Phone (+251...)"}" class="px-2.5 py-1.5 rounded-[3px] border border-slate-300 bg-white text-xs text-slate-900 focus:border-[#00158a] outline-none" />
        ${isFirst
          ? '<span class="hidden sm:block w-7"></span>'
          : `<button type="button" data-wiz-remove-board="${idx}" class="w-7 h-7 rounded-[3px] border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-300 text-slate-500 hover:text-rose-600 flex items-center justify-center text-xs cursor-pointer transition" title="${isAm ? "አስወግድ" : "Remove row"}" aria-label="${isAm ? "ረድፉን አስወግድ" : "Remove board member"}"><i class="fa-solid fa-xmark"></i></button>`}
      </div>
    `;
  }).join("");

  return `
    <div id="join-apex-modal" class="fixed inset-0 z-[100000] hidden items-center justify-center p-3 sm:p-5 bg-slate-900/65 backdrop-blur-xs overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="apex-modal-title">
      <div class="relative bg-white rounded-[3px] shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <!-- MODAL HEADER -->
        <div class="bg-[#00158a] text-white p-5 sm:p-6 relative shrink-0">
          <button type="button" id="close-apex-modal-btn" class="absolute top-4 right-4 w-8 h-8 rounded-[3px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm border-0 cursor-pointer transition" aria-label="Close modal">
            <i class="fa-solid fa-xmark"></i>
          </button>
          <h2 id="apex-modal-title" class="text-xl sm:text-2xl font-bold tracking-tight mb-1">
            ${isEdit
              ? (isAm ? "የአባልነት ማመልከቻ ማስተካከያ" : "Edit &amp; Resubmit Application")
              : (isAm ? "የዋናውን ብሔራዊ ድምፅ ይቀላቀሉ" : "Join The Apex National Voice")}
          </h2>
          <p class="text-xs text-blue-100 font-normal leading-relaxed max-w-lg">
            ${isEdit
              ? (isAm
                  ? `ማጣቀሻ ${escHtml(editApp?.reference || "")} — ማንኛውንም የገባ መረጃ ያስተካክሉና እንደገና ያስገቡ።`
                  : `Reference ${escHtml(editApp?.reference || "")} — Correct any fields or attachments and resubmit for ETEF review.`)
              : (isAm
                  ? "በመላው አገሪቱ ያሉ የንግድ ትራንስፖርት አሠሪዎችን አንድ ማድረግ። ተሟጋችነትን፣ የሕግ ከለላን እና የኢንዱስትሪ ትስስርን ለማግኘት ድርጅትዎን ይመዝግቡ።"
                  : "Uniting Commercial Transport Employers Nationwide. Register Your Sector To Gain Advocacy, Legal Protection, And Industry Linkages.")}
          </p>
        </div>

        <!-- 5-STEP INDICATOR -->
        <div class="bg-white px-4 sm:px-8 pt-4 pb-3 border-b border-slate-100 shrink-0">
          <div class="flex items-center justify-between max-w-lg mx-auto relative">
            <div class="absolute left-6 right-6 top-3.5 h-0.5 bg-slate-200 -z-0"></div>
            
            <div class="flex flex-col items-center gap-1 relative z-10">
              <div id="apex-step-badge-1" class="w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors">1</div>
              <span id="apex-step-lbl-1" class="text-[10px] font-bold text-[#00158a] transition-colors">${isAm ? "ድርጅት" : "Organization"}</span>
            </div>

            <div class="flex flex-col items-center gap-1 relative z-10">
              <div id="apex-step-badge-2" class="w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors">2</div>
              <span id="apex-step-lbl-2" class="text-[10px] font-semibold text-slate-400 transition-colors">${isAm ? "ቦርድና አመራር" : "Board & Contacts"}</span>
            </div>

            <div class="flex flex-col items-center gap-1 relative z-10">
              <div id="apex-step-badge-3" class="w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors">3</div>
              <span id="apex-step-lbl-3" class="text-[10px] font-semibold text-slate-400 transition-colors">${isAm ? "ሰነዶች" : "Documents"}</span>
            </div>

            <div class="flex flex-col items-center gap-1 relative z-10">
              <div id="apex-step-badge-4" class="w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors">4</div>
              <span id="apex-step-lbl-4" class="text-[10px] font-semibold text-slate-400 transition-colors">${isAm ? "ክፍያ" : "Payment"}</span>
            </div>

            <div class="flex flex-col items-center gap-1 relative z-10">
              <div id="apex-step-badge-5" class="w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors">5</div>
              <span id="apex-step-lbl-5" class="text-[10px] font-semibold text-slate-400 transition-colors">${isAm ? "ማጠቃለያ" : "Review"}</span>
            </div>
          </div>
        </div>

        <!-- WIZARD BODY (Single Scroll Container) -->
        <div id="apex-wizard-scroll-body" class="p-5 sm:p-7 flex-1 min-h-0 overflow-y-auto overscroll-contain">
          ${
            isEdit && editApp?.review_note
              ? `<div class="mb-4 rounded-[3px] border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs text-orange-950">
                  <div class="font-extrabold uppercase tracking-wider text-[10px] text-orange-800 mb-0.5"><i class="fa-solid fa-pen-to-square mr-1"></i>${isAm ? "የአስተዳዳሪ የማሻሻያ መመሪያ" : "Admin Revision Instructions"}</div>
                  <p class="whitespace-pre-wrap leading-relaxed">${escHtml(editApp.review_note)}</p>
                </div>`
              : ""
          }
          <form id="apex-wizard-form" class="space-y-6" novalidate onsubmit="return false;">
            
            <!-- STEP 1: Organization Details (Synchronized Name & Email with Account Creation) -->
            <div id="apex-step-pane-1" class="space-y-4">
              <div>
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "የድርጅት ዝርዝሮች" : "Organization Details"}</h3>
                <p class="text-xs text-slate-500">${isAm ? "የተመዘገበው የድርጅት ስም እና ኢሜይል መለያውን ሲፈጥሩ ካስገቡት መረጃ ጋር ተመሳስሏል።" : "Registered Organization Name and Email are synchronized with your account registration details."}</p>
              </div>

              <div id="apex-step1-error" class="hidden rounded-[3px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"></div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-1.5">
                    <label for="wiz-org-name-in" class="block text-xs font-bold text-slate-700">${isAm ? "የተመዘገበው ድርጅት ስም *" : "Registered Organization Name *"}</label>
                    ${lockOrgName ? `<span class="text-[10px] font-bold text-[#00158a] bg-blue-50 px-1.5 py-0.5 rounded-[2px] border border-blue-200"><i class="fa-solid fa-link mr-0.5"></i>${isAm ? "ከመለያ የተወሰደ" : "Account Synced"}</span>` : ""}
                  </div>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-regular fa-building"></i>
                    </span>
                    <input type="text" id="wiz-org-name-in" name="organizationName" required ${lockOrgName ? "readonly" : ""} placeholder="${isAm ? "የድርጅቱ ሙሉ ስም" : "Registered organization name"}" value="${initialOrg}" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 ${lockOrgName ? "bg-slate-50 font-semibold" : "bg-white"} placeholder-slate-400 transition" />
                  </div>
                </div>

                <div>
                  <div class="flex items-center justify-between gap-2 mb-1.5">
                    <label for="wiz-org-email-in" class="block text-xs font-bold text-slate-700">${isAm ? "የተመዘገበው የድርጅት ኢሜይል *" : "Registered Organization Email *"}</label>
                    ${lockOrgEmail ? `<span class="text-[10px] font-bold text-[#00158a] bg-blue-50 px-1.5 py-0.5 rounded-[2px] border border-blue-200"><i class="fa-solid fa-link mr-0.5"></i>${isAm ? "ከመለያ የተወሰደ" : "Account Synced"}</span>` : ""}
                  </div>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-regular fa-envelope"></i>
                    </span>
                    <input type="email" id="wiz-org-email-in" name="registeredOrganizationEmail" required ${lockOrgEmail ? "readonly" : ""} placeholder="office@company.com" value="${initialOrgEmail}" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 ${lockOrgEmail ? "bg-slate-50 font-semibold" : "bg-white"} placeholder-slate-400 transition" />
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="wiz-reg-no-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የንግድ ምዝገባ ቁጥር *" : "Commercial Registration Number *"}</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-regular fa-file-lines"></i>
                    </span>
                    <input type="text" id="wiz-reg-no-in" name="commercialRegNo" required placeholder="e.g. MT/00234/2025" value="" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                  </div>
                </div>

                <div>
                  <label for="wiz-org-type-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የድርጅቱ ሕጋዊ ዓይነት *" : "Organization Legal Type *"}</label>
                  <select id="wiz-org-type-in" name="organizationType" required class="w-full px-3 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white cursor-pointer transition">
                    <option value="">${isAm ? "-- ዓይነት ይምረጡ --" : "-- Select Type --"}</option>
                    <option value="Share Company">${isAm ? "አክሲዮን ማኅበር (Share Company)" : "Share Company"}</option>
                    <option value="Private Limited Company">${isAm ? "ኃ/የተ/የግ/ማኅበር (PLC)" : "Private Limited Company (PLC)"}</option>
                    <option value="Association">${isAm ? "ማኅበር (Association)" : "Association"}</option>
                    <option value="Sole Proprietorship">${isAm ? "የግል ድርጅት (Sole Proprietorship)" : "Sole Proprietorship"}</option>
                    <option value="Other">${isAm ? "ሌላ (Other)" : "Other"}</option>
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                <div>
                  <label for="wiz-region-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "ክልል *" : "Region *"}</label>
                  <select id="wiz-region-in" name="region" required class="w-full px-3 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white cursor-pointer transition">
                    <option value="">${isAm ? "-- ክልል ይምረጡ --" : "-- Select Region --"}</option>
                    <option value="Addis Ababa">Addis Ababa</option>
                    <option value="Oromia">Oromia</option>
                    <option value="Amhara">Amhara</option>
                    <option value="Dire Dawa">Dire Dawa</option>
                    <option value="Sidama">Sidama</option>
                    <option value="Tigray">Tigray</option>
                    <option value="Somali">Somali</option>
                    <option value="Afar">Afar</option>
                    <option value="Benishangul-Gumuz">Benishangul-Gumuz</option>
                    <option value="South West Ethiopia">South West Ethiopia</option>
                    <option value="Central Ethiopia">Central Ethiopia</option>
                    <option value="National / Cross-Border">National / Cross-Border</option>
                  </select>
                </div>

                <div>
                  <label for="wiz-city-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "ከተማ *" : "City *"}</label>
                  <input type="text" id="wiz-city-in" name="city" required placeholder="${isAm ? "ለምሳሌ አዲስ አበባ" : "e.g. Addis Ababa"}" class="w-full px-3 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                </div>

                <div>
                  <label for="wiz-subcity-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "ክ/ከተማ *" : "Sub-city *"}</label>
                  <input type="text" id="wiz-subcity-in" name="subCity" required placeholder="${isAm ? "ለምሳሌ ቦሌ / ቂርቆስ" : "e.g. Bole / Kirkos"}" class="w-full px-3 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                </div>

                <div>
                  <label for="wiz-woreda-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "ወረዳ *" : "Woreda *"}</label>
                  <input type="text" id="wiz-woreda-in" name="woreda" required placeholder="${isAm ? "ለምሳሌ 03" : "e.g. 03"}" class="w-full px-3 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="wiz-org-phone-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የድርጅቱ ስልክ ቁጥር *" : "Organization Phone *"}</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-solid fa-phone"></i>
                    </span>
                    <input type="tel" id="wiz-org-phone-in" name="orgPhone" required placeholder="+251110000000" value="${initialPhone}" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                  </div>
                </div>

                <div>
                  <label for="wiz-address-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "ልዩ ቦታ / የቢሮ አድራሻ *" : "Specific Location / Office Address *"}</label>
                  <input type="text" id="wiz-address-in" name="address" required placeholder="${isAm ? "ልዩ ቦታ፣ ሕንፃ እና ቢሮ ቁጥር..." : "Landmark, Building, Office no..."}" class="w-full px-3 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                </div>
              </div>

              <!-- 2. Transport Sector Checkboxes -->
              <div class="border-t border-slate-200 pt-3">
                <label class="block text-xs font-bold text-slate-700 mb-2">${isAm ? "2. የተሰማራበት የትራንስፖርት ዘርፍ *" : "2. Engaged Transport Sector(s) *"}</label>
                <div id="wiz-sectors-box" class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  ${sectorChoices
                    .map(
                      (s) => `
                    <label class="flex items-center gap-2 rounded-[3px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 cursor-pointer hover:border-[#00158a]">
                      <input type="checkbox" name="wiz_sectors" value="${escHtml(s.value)}" class="accent-[#00158a]" />
                      <span>${escHtml(s.label)}</span>
                    </label>
                  `
                    )
                    .join("")}
                </div>
                <div id="wiz-sector-other-wrap" class="hidden mt-2.5">
                  <label for="wiz-sector-other-in" class="block text-[11px] font-bold text-slate-700 mb-1">${isAm ? "ሌላ ዘርፍ ይግለጹ *" : "Specify Other Transport Sector *"}</label>
                  <input type="text" id="wiz-sector-other-in" name="sectorOther" placeholder="${isAm ? "የትራንስፖርት ዘርፉን ይጻፉ..." : "Describe transport sector..."}" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900 bg-white" />
                </div>
              </div>

              <!-- 3. Number of Members & Vehicles -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 pt-3">
                <div>
                  <label for="wiz-members-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "3. የአባላቱ ብዛት *" : "3. Number of Members *"}</label>
                  <input type="number" id="wiz-members-in" name="members" required min="1" step="1" placeholder="e.g. 25" class="w-full px-3 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900 bg-white" />
                </div>
                <div>
                  <label for="wiz-vehicles-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የተሽከርካሪ ብዛት *" : "Number of Vehicles *"}</label>
                  <input type="number" id="wiz-vehicles-in" name="vehicles" required min="1" step="1" placeholder="e.g. 40" class="w-full px-3 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900 bg-white" />
                </div>
              </div>

              <!-- Footer Buttons -->
              <div class="flex items-center justify-between pt-4 border-t border-slate-100">
                <button type="button" class="apex-cancel-btn px-3.5 py-2 rounded-[3px] border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer flex items-center gap-1">
                  <i class="fa-solid fa-xmark text-[10px]"></i>
                  <span>${isAm ? "ዝጋ" : "Close"}</span>
                </button>
                <button type="button" id="apex-btn-to-2" class="px-6 py-2.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs rounded-[3px] shadow-xs flex items-center gap-1.5 border-none cursor-pointer transition">
                  <span>${isAm ? "ቀጥል" : "Continue"}</span>
                  <i class="fa-solid fa-chevron-right text-[10px]"></i>
                </button>
              </div>
            </div>

            <!-- STEP 2: Board of Directors (4.1-4.7), General Manager (5), & Federation Representative (6) -->
            <div id="apex-step-pane-2" class="space-y-5 hidden">
              <div>
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "4-6. የቦርድ አባላት፣ ዋና ሥራ አስኪያጅ እና የፌዴሬሽን ወኪል" : "4-6. Board of Directors, General Manager & Representative"}</h3>
                <p class="text-xs text-slate-500">${isAm ? "የዳይሬክተሮች ቦርድ አባላትን (4.1 ግዴታ)፣ የዋና ሥራ አስኪያጁን እና የወኪሉን ዝርዝር ያስገቡ።" : "Enter the Board of Directors (at least 4.1 required), General Manager, and Federation Representative details."}</p>
              </div>

              <div id="apex-step2-error" class="hidden rounded-[3px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"></div>

              <!-- 4. Board of Directors (4.1 required; add 4.2-4.7 on demand) -->
              <div class="space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-slate-800">${isAm ? "4. የድርጅቱ የዳይሬክተሮች ቦርድ አባላት ስም፣ የሥራ ድርሻና ስልክ ቁጥር" : "4. Board of Directors (Name, Role & Phone)"}</span>
                  <span id="wiz-board-count-hint" class="text-[10px] text-slate-500">${isAm ? "1 / 7 · ቢያንስ 4.1 ግዴታ ነው" : "1 / 7 · Row 4.1 required"}</span>
                </div>
                <div id="wiz-board-rows" class="space-y-1.5">
                  ${boardGridHtml}
                </div>
                <div class="pt-1 flex items-center justify-between gap-2">
                  <button type="button" id="apex-add-board-row-btn" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] border border-[#00158a]/30 bg-blue-50/70 hover:bg-blue-100/80 text-[#00158a] text-[11px] font-bold cursor-pointer transition">
                    <i class="fa-solid fa-plus text-[10px]"></i>
                    <span>${isAm ? "ተጨማሪ የቦርድ አባል ጨምር" : "Add Board Member"}</span>
                  </button>
                  <span class="text-[10px] text-slate-400">${isAm ? "አስፈላጊ ከሆነ እስከ 7 አባላት መጨመር ይችላሉ" : "Add more rows if needed (up to 7)"}</span>
                </div>
              </div>

              <!-- 5. General Manager -->
              <div class="rounded-[3px] border border-slate-200 p-3.5 space-y-3 bg-white">
                <h4 class="text-xs font-bold text-[#00158a] uppercase tracking-wider">${isAm ? "5. የዋና ሥራ አስኪያጅ መረጃ *" : "5. General Manager *"}</h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label for="wiz-gm-name-in" class="block text-[11px] font-bold text-slate-700 mb-1">${isAm ? "ስም *" : "Full Name *"}</label>
                    <input type="text" id="wiz-gm-name-in" name="generalManagerName" required placeholder="${isAm ? "የዋና ሥራ አስኪያጅ ስም" : "General Manager Name"}" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900" />
                  </div>
                  <div>
                    <label for="wiz-gm-phone-in" class="block text-[11px] font-bold text-slate-700 mb-1">${isAm ? "ስልክ *" : "Phone *"}</label>
                    <input type="tel" id="wiz-gm-phone-in" name="generalManagerPhone" required placeholder="+251900000000" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900" />
                  </div>
                  <div>
                    <label for="wiz-gm-alt-phone-in" class="block text-[11px] font-bold text-slate-700 mb-1">${isAm ? "ተለዋጭ ስልክ" : "Alternate Phone"}</label>
                    <input type="tel" id="wiz-gm-alt-phone-in" name="generalManagerAltPhone" placeholder="+251900000000" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900" />
                  </div>
                  <div>
                    <label for="wiz-gm-email-in" class="block text-[11px] font-bold text-slate-700 mb-1">${isAm ? "ኢ-ሜይል" : "Email"}</label>
                    <input type="email" id="wiz-gm-email-in" name="generalManagerEmail" placeholder="gm@company.com" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900" />
                  </div>
                </div>
              </div>

              <!-- 6. Federation Representative -->
              <div class="rounded-[3px] border border-slate-200 p-3.5 space-y-3 bg-white">
                <h4 class="text-xs font-bold text-[#00158a] uppercase tracking-wider">${isAm ? "6. በፌዴሬሽኑ የሚወክል የሥራ ኃላፊ *" : "6. Federation Representative *"}</h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label for="wiz-rep-name-in" class="block text-[11px] font-bold text-slate-700 mb-1">${isAm ? "ስም *" : "Full Name *"}</label>
                    <input type="text" id="wiz-rep-name-in" name="representativeName" required placeholder="${isAm ? "ሙሉ ስም" : "Full Name"}" value="${initialName}" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900" />
                  </div>
                  <div>
                    <label for="wiz-phone-in" class="block text-[11px] font-bold text-slate-700 mb-1">${isAm ? "ስልክ *" : "Phone *"}</label>
                    <input type="tel" id="wiz-phone-in" name="representativePhone" required placeholder="+251900000000" value="${initialPhone}" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900" />
                  </div>
                  <div>
                    <label for="wiz-rep-alt-phone-in" class="block text-[11px] font-bold text-slate-700 mb-1">${isAm ? "ተለዋጭ ስልክ" : "Alternate Phone"}</label>
                    <input type="tel" id="wiz-rep-alt-phone-in" name="representativeAltPhone" placeholder="+251900000000" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900" />
                  </div>
                  <div>
                    <label for="wiz-email-in" class="block text-[11px] font-bold text-slate-700 mb-1">${isAm ? "ኢ-ሜይል *" : "Email *"}</label>
                    <input type="email" id="wiz-email-in" name="representativeEmail" required placeholder="rep@company.com" value="${initialEmail}" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900" />
                  </div>
                </div>
              </div>

              <!-- Footer Buttons -->
              <div class="flex items-center justify-between pt-4 border-t border-slate-100">
                <button type="button" id="apex-btn-back-to-1" class="text-xs font-bold text-slate-700 hover:text-[#00158a] bg-transparent border-none cursor-pointer flex items-center gap-1">
                  <i class="fa-solid fa-chevron-left text-[10px]"></i>
                  <span>${isAm ? "ተመለስ" : "Back"}</span>
                </button>
                <button type="button" id="apex-btn-to-3" class="px-6 py-2.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs rounded-[3px] shadow-xs flex items-center gap-1.5 border-none cursor-pointer transition">
                  <span>${isAm ? "ቀጥል" : "Continue"}</span>
                  <i class="fa-solid fa-chevron-right text-[10px]"></i>
                </button>
              </div>
            </div>

            <!-- STEP 3: Statutory Documents & 2-Option Digital Signature -->
            <div id="apex-step-pane-3" class="space-y-4 hidden">
              <div>
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "7. የፊርማ ሥልጣን፣ ሰነዶች እና ማኅተም" : "7. Authorized Signatory, Statutory Documents & Signature"}</h3>
                <p class="text-xs text-slate-500">${isAm ? "የፈራሚውን ስም፣ ቀን፣ የተረጋገጡ ቅጂዎችን እና ፊርማ ያስገቡ።" : "Enter signatory name and date, upload statutory documents, and provide digital signature."}</p>
              </div>

              <div id="apex-step3-error" class="hidden rounded-[3px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"></div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="wiz-signatory-name-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የፈራሚው / የኃላፊው ሙሉ ስም *" : "Authorized Signatory Name *"}</label>
                  <input type="text" id="wiz-signatory-name-in" name="signatoryName" required value="${initialName}" placeholder="${isAm ? "ሙሉ ስም" : "Signatory full name"}" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900 bg-white" />
                </div>
                <div>
                  <label for="wiz-app-date-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "ቀን *" : "Date *"}</label>
                  <input type="date" id="wiz-app-date-in" name="applicationDate" required value="${todayIso}" class="w-full px-3 py-2 rounded-[3px] border border-slate-300 focus:border-[#00158a] outline-none text-xs text-slate-900 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <!-- Doc 1: Trade License -->
                <div id="wiz-card-license" class="border border-slate-200 rounded-[3px] p-4 text-center space-y-2 bg-white flex flex-col items-center justify-between transition">
                  <i class="fa-regular fa-file-lines text-2xl text-[#00158a]"></i>
                  <div>
                    <span class="block text-xs font-bold text-slate-900">${isAm ? "የንግድ ፈቃድ *" : "Trade License *"}</span>
                    <span class="block text-[10px] text-slate-500">${isAm ? "የፀና የንግድ ትራንስፖርት ፈቃድ (PDF/PNG/JPG)" : "Valid commercial transport operation license (PDF/JPG/PNG)"}</span>
                  </div>
                  <label class="px-4 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 rounded-[3px] cursor-pointer shadow-2xs max-w-full truncate">
                    <span id="doc-name-1">${isAm ? "ፋይል ይምረጡ" : "Browse File"}</span>
                    <input type="file" id="wiz-file-license" accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp" class="hidden" />
                  </label>
                </div>

                <!-- Doc 2: Official Stamp -->
                <div id="wiz-card-stamp" class="border border-slate-200 rounded-[3px] p-4 text-center space-y-2 bg-white flex flex-col items-center justify-between transition">
                  <i class="fa-solid fa-stamp text-2xl text-[#00158a]"></i>
                  <div>
                    <span class="block text-xs font-bold text-slate-900">${isAm ? "ይፋዊ የድርጅት ማኅተም *" : "Official Stamp *"}</span>
                    <span class="block text-[10px] text-slate-500">${isAm ? "የድርጅቱ ይፋዊ ማኅተም ግልጽ ምስል (PNG/JPG)" : "Clear scan of organization's official rubber stamp (PNG/JPG/WebP)"}</span>
                  </div>
                  <label class="px-4 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 rounded-[3px] cursor-pointer shadow-2xs max-w-full truncate">
                    <span id="doc-name-2">${isAm ? "ፋይል ይምረጡ" : "Browse File"}</span>
                    <input type="file" id="wiz-file-stamp" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" class="hidden" />
                  </label>
                </div>
              </div>

              <!-- Doc 3: Digital Signature (2 Options: Draw OR Upload Image) -->
              <div id="wiz-card-signature" class="border border-slate-200 rounded-[3px] p-4 space-y-3 bg-[#f8fafc] transition">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div class="flex items-center gap-2.5">
                    <i class="fa-solid fa-signature text-xl text-[#00158a]"></i>
                    <div>
                      <span class="block text-xs font-bold text-slate-900">${isAm ? "ዲጂታል ፊርማ *" : "Digital Signature *"}</span>
                      <span class="block text-[10px] text-slate-500">${isAm ? "በዲጂታል ይፈርሙ ወይም የተረጋገጠ የፊርማ ምስል ይጫኑ" : "Sign digitally on the pad or upload an image of the authorized signature"}</span>
                    </div>
                  </div>
                  <div class="inline-flex rounded-[3px] border border-slate-300 bg-white p-0.5 shrink-0">
                    <button type="button" id="wiz-sig-tab-draw" class="px-2.5 py-1 text-[11px] font-bold rounded-[2px] bg-[#00158a] text-white border-0 cursor-pointer transition">
                      <i class="fa-solid fa-pen-nib mr-1"></i>${isAm ? "በዲጂታል ይፈርሙ" : "Sign Digitally"}
                    </button>
                    <button type="button" id="wiz-sig-tab-upload" class="px-2.5 py-1 text-[11px] font-bold rounded-[2px] bg-transparent text-slate-700 hover:bg-slate-100 border-0 cursor-pointer transition">
                      <i class="fa-solid fa-image mr-1"></i>${isAm ? "ምስል ይጫኑ" : "Upload Image"}
                    </button>
                  </div>
                </div>

                <!-- Option A: Draw Digital Signature Canvas -->
                <div id="wiz-sig-draw-panel" class="space-y-2">
                  <canvas id="apex-sig-pad" width="600" height="150" class="block w-full h-28 bg-white border border-dashed border-slate-300 rounded-[3px] cursor-crosshair" style="touch-action: none;"></canvas>
                  <div class="flex items-center justify-between text-[11px]">
                    <span id="apex-sig-draw-status" class="text-slate-500">${isAm ? "ከላይ ባለው ሳጥን ውስጥ በመዳፊት ወይም በንክኪ ይፈርሙ" : "Draw your signature inside the box above"}</span>
                    <button type="button" id="apex-sig-clear-btn" class="px-2.5 py-1 rounded-[3px] border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-[11px] cursor-pointer">
                      <i class="fa-solid fa-eraser mr-1"></i>${isAm ? "ፊርማ አጽዳ" : "Clear"}
                    </button>
                  </div>
                </div>

                <!-- Option B: Upload Authorized Signature Image -->
                <div id="wiz-sig-upload-panel" class="hidden space-y-2.5 text-center py-2">
                  <label class="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 rounded-[3px] cursor-pointer shadow-2xs">
                    <i class="fa-solid fa-cloud-arrow-up text-[#00158a]"></i>
                    <span id="doc-name-3">${isAm ? "የተረጋገጠ የፊርማ ምስል ይምረጡ" : "Choose Authorized Signature Image"}</span>
                    <input type="file" id="wiz-file-signature" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" class="hidden" />
                  </label>
                  <div id="wiz-sig-preview-wrap" class="hidden flex items-center justify-center gap-3 bg-white border border-slate-200 rounded-[3px] p-2 max-w-xs mx-auto">
                    <img id="wiz-sig-preview-img" class="h-12 max-w-[160px] object-contain" alt="Signature preview" />
                    <span id="wiz-sig-preview-name" class="text-[11px] font-semibold text-slate-700 truncate"></span>
                  </div>
                </div>
              </div>

              <!-- Amber Note Box -->
              <div class="bg-amber-50 border border-amber-300/80 text-amber-900 text-[11px] p-3 rounded-[3px] leading-relaxed">
                <strong>${isAm ? "ማሳሰቢያ፦" : "Note:"}</strong> ${isAm ? "የቀረቡት ሰነዶች በኢትራአፌ ሥራ አስፈፃሚ ቦርድ ይገመገማሉ። ሀሰተኛ ሰነድ ማቅረብ ለውድቅ መሆን እና ለሚመለከተው አካል ሪፖርት መደረግ ያደርጋል።" : "Uploaded documents will be reviewed by the ETEF Executive Board. Falsified documents will lead to immediate rejection and reporting to the Ethiopian Ministry of Transport and Logistics."}
              </div>

              <!-- Footer Buttons -->
              <div class="flex items-center justify-between pt-4 border-t border-slate-100">
                <button type="button" id="apex-btn-back-to-2" class="text-xs font-bold text-slate-700 hover:text-[#00158a] bg-transparent border-none cursor-pointer flex items-center gap-1">
                  <i class="fa-solid fa-chevron-left text-[10px]"></i>
                  <span>${isAm ? "ተመለስ" : "Back"}</span>
                </button>
                <button type="button" id="apex-btn-to-4" class="px-6 py-2.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs rounded-[3px] shadow-xs flex items-center gap-1.5 border-none cursor-pointer transition">
                  <span>${isAm ? "ቀጥል" : "Continue"}</span>
                  <i class="fa-solid fa-chevron-right text-[10px]"></i>
                </button>
              </div>
            </div>

            <!-- STEP 4: Membership Payment Channels & Proof Upload -->
            <div id="apex-step-pane-4" class="space-y-4 hidden">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="text-sm font-bold text-slate-900">${isAm ? "የአባልነት ክፍያ እና ማረጋገጫ" : "Membership Fee Payment & Proof"}</h3>
                  <p class="text-xs text-slate-500">${isAm ? "ከተዘጋጁት የክፍያ አማራጮች በአንዱ ክፍያ ይፈጽሙና የደረሰኙን ምስል ወይም ፎቶ ያያይዙ።" : "Pay via one of the configured ETEF payment channels below and attach your payment proof image or photo."}</p>
                </div>
                <span id="wiz-payment-fee-badge" class="px-3 py-1 rounded-[3px] bg-blue-50 border border-blue-200 text-[#00158a] text-xs font-extrabold">
                  ${isAm ? "ክፍያ፦ ETB 2,500.00" : "Fee: ETB 2,500.00"}
                </span>
              </div>

              <div id="apex-step4-error" class="hidden rounded-[3px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"></div>

              <!-- Selectable Payment Method Channels -->
              <div id="wiz-payment-channels-list" class="space-y-2.5"></div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label for="wiz-payment-ref-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የክፍያ ማጣቀሻ / ደረሰኝ ቁጥር *" : "Transaction Reference / Receipt No. *"}</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-solid fa-receipt"></i>
                    </span>
                    <input type="text" id="wiz-payment-ref-in" name="paymentReference" required placeholder="e.g. FT26123AB987" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የክፍያ ማረጋገጫ ፎቶ / ምስል *" : "Payment Proof Image / Photo *"}</label>
                  <div id="wiz-card-payment-proof" class="border border-slate-300 rounded-[3px] px-3 py-2 bg-white flex items-center justify-between gap-2 transition">
                    <span id="doc-name-payment" class="text-xs text-slate-600 truncate">${isAm ? "ምስል/ፎቶ አልተመረጠም" : "No receipt uploaded"}</span>
                    <label class="px-3 py-1 bg-[#eef5fd] hover:bg-blue-100 text-[#00158a] text-[11px] font-bold rounded-[3px] cursor-pointer shrink-0">
                      <i class="fa-solid fa-camera mr-1"></i>${isAm ? "ፎቶ ይጫኑ" : "Attach Proof"}
                      <input type="file" id="wiz-file-payment-proof" accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf" class="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              <!-- Payment Proof Image Preview -->
              <div id="wiz-payment-preview-wrap" class="hidden rounded-[3px] border border-slate-200 bg-slate-50 p-3 flex items-center gap-3">
                <img id="wiz-payment-preview-img" class="h-16 w-20 rounded-[3px] border border-slate-200 bg-white object-cover" alt="Payment proof preview" />
                <div class="min-w-0">
                  <div class="text-xs font-bold text-slate-900">${isAm ? "የክፍያ ደረሰኝ ምስል ተያይዟል" : "Payment Proof Attached"}</div>
                  <div id="wiz-payment-preview-name" class="text-[11px] text-slate-600 truncate"></div>
                </div>
              </div>

              <!-- Footer Buttons -->
              <div class="flex items-center justify-between pt-4 border-t border-slate-100">
                <button type="button" id="apex-btn-back-to-3" class="text-xs font-bold text-slate-700 hover:text-[#00158a] bg-transparent border-none cursor-pointer flex items-center gap-1">
                  <i class="fa-solid fa-chevron-left text-[10px]"></i>
                  <span>${isAm ? "ተመለስ" : "Back"}</span>
                </button>
                <button type="button" id="apex-btn-to-5" class="px-6 py-2.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs rounded-[3px] shadow-xs flex items-center gap-1.5 border-none cursor-pointer transition">
                  <span>${isAm ? "ወደ ማጠቃለያ ቀጥል" : "Continue to Review"}</span>
                  <i class="fa-solid fa-chevron-right text-[10px]"></i>
                </button>
              </div>
            </div>

            <!-- STEP 5: Review & Submit -->
            <div id="apex-step-pane-5" class="space-y-4 hidden">
              <div>
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "ማመልከቻውን ይገምግሙ" : "Review & Submit"}</h3>
                <p class="text-xs text-slate-500">${isAm ? "ለኢትራአፌ ቦርድ ከማስገባትዎ በፊት የተሞሉትን ዝርዝሮች ያረጋግጡ።" : "Confirm all statutory details, documents, and payment proof before dispatching to the ETEF Executive Board."}</p>
              </div>

              <div id="apex-submit-error" class="hidden rounded-[3px] border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"></div>

              <div class="bg-slate-50 p-4 rounded-[3px] border border-slate-200 text-xs space-y-2.5">
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "የተመዘገበው ድርጅት፦" : "Registered Organization:"}</span>
                  <span id="rev-org-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "የድርጅት ኢሜይል፦" : "Organization Email:"}</span>
                  <span id="rev-org-email-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "የንግድ ምዝገባ ቁጥር፦" : "Commercial Reg No:"}</span>
                  <span id="rev-reg-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "ክልል / ከተማ / አድራሻ፦" : "Location & Address:"}</span>
                  <span id="rev-sec-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "ዘርፍ፣ አባላት እና ተሽከርካሪ፦" : "Sectors & Scale:"}</span>
                  <span id="rev-scale-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "ዋና ሥራ አስኪያጅ / ቦርድ፦" : "Manager & Board:"}</span>
                  <span id="rev-gm-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "የፌዴሬሽን ወኪል፦" : "Representative:"}</span>
                  <span id="rev-rep-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "መገኛ አድራሻ፦" : "Contact:"}</span>
                  <span id="rev-con-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "ሰነዶች እና ፊርማ፦" : "Documents & Signature:"}</span>
                  <span id="rev-docs-val" class="font-bold text-[#00158a] text-right"></span>
                </div>
                <div class="flex justify-between gap-3">
                  <span class="text-slate-500 shrink-0">${isAm ? "ክፍያ እና ማረጋገጫ፦" : "Payment & Proof:"}</span>
                  <span id="rev-pay-val" class="font-bold text-emerald-700 text-right"></span>
                </div>
              </div>

              <div class="flex items-start gap-2.5 p-3 rounded-[3px] bg-blue-50/70 border border-blue-200 text-[11px] text-slate-700">
                <input type="checkbox" id="apex-legal-decl-check" class="mt-0.5 rounded-[3px] text-[#00158a] cursor-pointer" />
                <label for="apex-legal-decl-check" class="cursor-pointer font-medium leading-relaxed">
                  ${isAm 
                    ? "የቀረቡት ሁሉም ዝርዝሮች፣ ሰነዶች እና የክፍያ ማረጋገጫ ትክክለኛና በሕግ የተመዘገበውን የትራንስፖርት ድርጅት የሚወክሉ መሆናቸውን በይፋ አረጋግጣለሁ።" 
                    : "I solemnly declare that all statutory details, documents, and payment proof provided are authentic and represent the registered commercial sector."}
                </label>
              </div>

              <!-- Footer Buttons -->
              <div class="flex items-center justify-between pt-4 border-t border-slate-100">
                <button type="button" id="apex-btn-back-to-4" class="text-xs font-bold text-slate-700 hover:text-[#00158a] bg-transparent border-none cursor-pointer flex items-center gap-1">
                  <i class="fa-solid fa-chevron-left text-[10px]"></i>
                  <span>${isAm ? "ተመለስ" : "Back"}</span>
                </button>
                <button type="button" id="apex-btn-submit-final" class="px-6 py-2.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs rounded-[3px] shadow-xs flex items-center gap-1.5 border-none cursor-pointer transition">
                  <i class="fa-solid fa-paper-plane text-[10px]"></i>
                  <span>${isEdit ? (isAm ? "ማስተካከያውን ላክ" : "Save &amp; Resubmit") : (isAm ? "ማመልከቻ አስገባ" : "Submit Application")}</span>
                </button>
              </div>
            </div>

            <!-- SUCCESS CONFIRMATION VIEW -->
            <div id="apex-step-pane-success" class="space-y-5 text-center py-4 hidden">
              <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl mx-auto shadow-sm border border-emerald-200">
                <i class="fa-solid fa-circle-check"></i>
              </div>
              <div class="bg-emerald-50 border border-emerald-200 rounded-[3px] p-4 max-w-md mx-auto">
                <h3 class="text-lg font-bold text-emerald-900 mb-1">
                  ${isAm ? "ማመልከቻዎ በተሳካ ሁኔታ ተልኳል!" : "Application Dispatched Successfully"}
                </h3>
                <p class="text-xs text-emerald-800 leading-relaxed">
                  ${isAm 
                    ? "ማመልከቻዎ እና የክፍያ ማረጋገጫዎ ለአስተዳደር ገጽ ተልኳል፤ ማሳወቂያም ተፈጥሯል።" 
                    : "Your membership application, documents, and payment proof have been sent to the Admin Board and a live notification has been created."}
                </p>
              </div>

              <div class="inline-block bg-slate-100 px-4 py-2 rounded-[3px] text-xs font-mono font-bold text-slate-800 border border-slate-200">
                REF: <span id="apex-ref-code">ETEF-2026</span>
              </div>

              <p id="apex-redirect-countdown" class="text-xs font-semibold text-[#00158a]">
                ${isAm ? "በ 3 ሰከንድ ውስጥ ወደ ማመልከቻዎቼ ገጽ ይወሰዳሉ..." : "Closing modal and opening Applications in 3 seconds..."}
              </p>

              <div class="flex items-center justify-center gap-3 pt-1">
                <button type="button" id="apex-go-apps-now" class="px-6 py-2.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs rounded-[3px] shadow-xs border-none cursor-pointer transition inline-block">
                  ${isAm ? "ወደ ማመልከቻዎቼ ሂድ" : "Go to Applications Now"}
                </button>
                <button type="button" class="apex-cancel-btn px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-[3px] border border-slate-300 cursor-pointer transition">
                  ${isAm ? "ዝጋ" : "Close"}
                </button>
              </div>
            </div>

          </form>
        </div>

      </div>
    </div>
  `;
}

export function openJoinApexModal(editApp?: MemberApplication | null): void {
  clearWizardTimers();
  const targetEditApp = editApp && typeof editApp === "object" && "id" in editApp ? editApp : null;
  const existing = document.getElementById("join-apex-modal");
  if (existing) {
    existing.remove();
  }
  const wrapper = document.createElement("div");
  wrapper.innerHTML = renderJoinApexModalHtml(targetEditApp);
  document.body.appendChild(wrapper.firstElementChild!);
  const modalEl = document.getElementById("join-apex-modal");
  bindJoinApexWizardEvents(targetEditApp);

  if (modalEl) {
    apexWizardCompleted = false;
    modalEl.classList.remove("hidden");
    modalEl.classList.add("flex");
    releaseApexLock?.();
    releaseApexLock = acquireModalLock(modalEl);
  }
}

function forceCloseJoinApexModal(): void {
  clearWizardTimers();
  const modalEl = document.getElementById("join-apex-modal");
  if (modalEl) {
    modalEl.classList.add("hidden");
    modalEl.classList.remove("flex");
  }
  releaseApexLock?.();
  releaseApexLock = null;
}

export function closeJoinApexModal(): void {
  if (apexWizardCompleted) {
    forceCloseJoinApexModal();
    return;
  }
  const isAm = getCurrentLang() === "አማ";
  requestModalCloseWithGuard({
    isAm,
    title: isAm ? "የአባልነት ማመልከቻ አልተጠናቀቀም" : "Application Not Completed",
    message: isAm
      ? "የአባልነት ማመልከቻዎ ገና አልተላከም። መስኮቱን አሁን መዝጋት ያስገቡትን መረጃ ያጠፋል። ለመዝጋት ከታች ይስማሙ ወይም መሙላትዎን ይቀጥሉ።"
      : "Your membership application has not been submitted yet. Closing before submitting will discard your entries. Tick the confirmation box to agree before closing, or continue.",
    onConfirmClose: forceCloseJoinApexModal,
  });
}

function navigateToApplicationsPage() {
  forceCloseJoinApexModal();
  const isMemberPortal = Boolean(document.getElementById("etef-member-portal-shell"));
  if (isMemberPortal) {
    window.dispatchEvent(new CustomEvent("etef:member-navigate-tab", { detail: { tab: "applications" } }));
  } else {
    window.location.href = "/signin?tab=applications";
  }
}

export function bindJoinApexWizardEvents(editApp?: MemberApplication | null): void {
  const modalEl = document.getElementById("join-apex-modal");
  if (!modalEl || (modalEl as any)._eventsBound) return;
  (modalEl as any)._eventsBound = true;
  const isEditMode = Boolean(editApp?.id);
  const editFd = editApp?.form_data && typeof editApp.form_data === "object" ? editApp.form_data : {};

  const isAmNow = () => getCurrentLang() === "አማ";

  modalEl.querySelectorAll(".apex-cancel-btn, #close-apex-modal-btn").forEach((btn) => {
    btn.addEventListener("click", () => closeJoinApexModal());
  });

  modalEl.addEventListener("click", (e) => {
    if (e.target === modalEl) {
      showFlashToast(
        isAmNow() ? "መስኮቱን ለመዝጋት የመዝጊያ አዝራሩን (×) ይጠቀሙ።" : "Please use the Close button (×) inside the modal.",
        "info"
      );
    }
  });

  const pane1 = document.getElementById("apex-step-pane-1");
  const pane2 = document.getElementById("apex-step-pane-2");
  const pane3 = document.getElementById("apex-step-pane-3");
  const pane4 = document.getElementById("apex-step-pane-4");
  const pane5 = document.getElementById("apex-step-pane-5");
  const paneSuccess = document.getElementById("apex-step-pane-success");

  const badges = [1, 2, 3, 4, 5].map((i) => document.getElementById(`apex-step-badge-${i}`));
  const lbls = [1, 2, 3, 4, 5].map((i) => document.getElementById(`apex-step-lbl-${i}`));

  const step1Err = document.getElementById("apex-step1-error");
  const step2Err = document.getElementById("apex-step2-error");
  const step3Err = document.getElementById("apex-step3-error");
  const step4Err = document.getElementById("apex-step4-error");
  const submitErr = document.getElementById("apex-submit-error");

  const setBanner = (el: HTMLElement | null, msg: string | null) => {
    if (!el) return;
    if (!msg) {
      el.textContent = "";
      el.classList.add("hidden");
    } else {
      el.textContent = msg;
      el.classList.remove("hidden");
    }
  };

  function setStep(step: number) {
    [pane1, pane2, pane3, pane4, pane5, paneSuccess].forEach((p) => p?.classList.add("hidden"));
    [step1Err, step2Err, step3Err, step4Err, submitErr].forEach((b) => setBanner(b, null));

    badges.forEach((b, idx) => {
      const n = idx + 1;
      if (!b) return;
      if (step === 6) {
        b.className = "w-7 h-7 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors";
        b.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>';
      } else if (n < step) {
        b.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors";
        b.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>';
      } else if (n === step) {
        b.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors";
        b.innerHTML = String(n);
      } else {
        b.className = "w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors";
        b.innerHTML = String(n);
      }
    });

    lbls.forEach((lbl, idx) => {
      if (!lbl) return;
      const n = idx + 1;
      lbl.className = n <= step && step !== 6
        ? "text-[10px] font-bold text-[#00158a] transition-colors"
        : "text-[10px] font-semibold text-slate-400 transition-colors";
    });

    if (step === 1) pane1?.classList.remove("hidden");
    else if (step === 2) pane2?.classList.remove("hidden");
    else if (step === 3) pane3?.classList.remove("hidden");
    else if (step === 4) pane4?.classList.remove("hidden");
    else if (step === 5) pane5?.classList.remove("hidden");
    else if (step === 6) paneSuccess?.classList.remove("hidden");

    const scrollBody = document.getElementById("apex-wizard-scroll-body");
    if (scrollBody) scrollBody.scrollTop = 0;
  }

  // Document, Signature, and Payment state
  let licenseFile: File | null = null;
  let stampFile: File | null = null;
  let signatureMode: "draw" | "upload" = editFd.signatureMode === "upload" ? "upload" : "draw";
  let signatureDrawn = false;
  let signatureUploadFile: File | null = null;
  let signaturePreviewUrl = "";

  const hasExistingLicense = Boolean(isEditMode && (editApp?.trade_license_path || editFd.tradeLicenseName));
  const hasExistingStamp = Boolean(isEditMode && editApp?.seal_path);
  const hasExistingSig = Boolean(isEditMode && editApp?.signature_path);
  const hasExistingPaymentProof = Boolean(isEditMode && (editApp?.payment_proof_path || editFd.paymentProofName));

  let paymentChannels: PaymentChannelItem[] = [...DEFAULT_PAYMENT_CHANNELS];
  const savedChannelName = String(editApp?.payment_channel || editFd.paymentChannel || "").toLowerCase();
  const initialMatchedChannel = paymentChannels.find(
    (c) => c.code.toLowerCase() === savedChannelName || c.name_en.toLowerCase() === savedChannelName
  );
  let selectedChannelCode = initialMatchedChannel?.code || DEFAULT_PAYMENT_CHANNELS[0].code;
  let paymentProofFile: File | null = null;
  let paymentProofPreviewUrl = "";

  const cardLicense = document.getElementById("wiz-card-license");
  const cardStamp = document.getElementById("wiz-card-stamp");
  const cardSignature = document.getElementById("wiz-card-signature");
  const cardPaymentProof = document.getElementById("wiz-card-payment-proof");

  const markCardError = (el: HTMLElement | null, hasErr: boolean) => {
    if (!el) return;
    el.classList.toggle("border-rose-500", hasErr);
    el.classList.toggle("ring-1", hasErr);
    el.classList.toggle("ring-rose-500", hasErr);
  };

  const renderPaymentChannels = () => {
    const listEl = document.getElementById("wiz-payment-channels-list");
    const feeBadge = document.getElementById("wiz-payment-fee-badge");
    const isAm = isAmNow();
    if (!listEl) return;

    if (!paymentChannels.some((c) => c.code === selectedChannelCode) && paymentChannels.length > 0) {
      selectedChannelCode = paymentChannels[0].code;
    }

    const active = paymentChannels.find((c) => c.code === selectedChannelCode) || paymentChannels[0];
    if (feeBadge && active) {
      const fee = Number(active.fee_amount_etb || 2500).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      feeBadge.textContent = isAm ? `ክፍያ፦ ETB ${fee}` : `Fee: ETB ${fee}`;
    }

    listEl.innerHTML = paymentChannels
      .map((ch) => {
        const checked = ch.code === selectedChannelCode;
        const chName = isAm ? ch.name_am || ch.name_en : ch.name_en;
        const instr = isAm ? ch.instructions_am || ch.instructions_en || "" : ch.instructions_en || "";
        return `
          <label class="block rounded-[3px] border p-3.5 cursor-pointer transition ${
            checked ? "border-[#00158a] bg-blue-50/60 ring-1 ring-[#00158a]" : "border-slate-200 bg-white hover:border-slate-300"
          }">
            <div class="flex items-start gap-3">
              <input type="radio" name="wizPaymentChannel" value="${escHtml(ch.code)}" ${checked ? "checked" : ""} class="mt-1 text-[#00158a] cursor-pointer" />
              <div class="min-w-0 flex-1 space-y-1">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-extrabold text-slate-900">${escHtml(chName)}</span>
                  <span class="font-mono text-[11px] font-bold text-[#00158a] bg-white px-2 py-0.5 rounded-[2px] border border-blue-200">${escHtml(ch.account_number)}</span>
                </div>
                <div class="text-[11px] text-slate-700 font-medium">${isAm ? "የሂሳብ ስም፦" : "Account Name:"} <strong>${escHtml(ch.account_name)}</strong></div>
                ${instr ? `<p class="text-[11px] text-slate-500 leading-relaxed">${escHtml(instr)}</p>` : ""}
              </div>
            </div>
          </label>`;
      })
      .join("");

    listEl.querySelectorAll<HTMLInputElement>('input[name="wizPaymentChannel"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        selectedChannelCode = radio.value;
        setBanner(step4Err, null);
        renderPaymentChannels();
      });
    });
  };

  renderPaymentChannels();
  void fetch(`${PUBLIC_API_BASE}/public/payment-methods`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (Array.isArray(data?.items) && data.items.length > 0) {
        paymentChannels = data.items;
        if (savedChannelName) {
          const found = paymentChannels.find(
            (c) => c.code.toLowerCase() === savedChannelName || c.name_en.toLowerCase() === savedChannelName
          );
          if (found) selectedChannelCode = found.code;
        }
        renderPaymentChannels();
      }
    })
    .catch(() => {});

  // Setup interactive Signature Canvas
  const sigCanvas = document.getElementById("apex-sig-pad") as HTMLCanvasElement | null;
  const sigCtx = sigCanvas?.getContext("2d") || null;
  if (sigCtx) {
    sigCtx.lineWidth = 2.6;
    sigCtx.lineCap = "round";
    sigCtx.lineJoin = "round";
    sigCtx.strokeStyle = "#00158a";
  }
  let isDrawing = false;
  if (sigCanvas && sigCtx) {
    const getPos = (ev: PointerEvent) => {
      const rect = sigCanvas.getBoundingClientRect();
      return {
        x: (ev.clientX - rect.left) * (sigCanvas.width / (rect.width || 1)),
        y: (ev.clientY - rect.top) * (sigCanvas.height / (rect.height || 1)),
      };
    };
    sigCanvas.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      isDrawing = true;
      sigCanvas.setPointerCapture(ev.pointerId);
      const pos = getPos(ev);
      sigCtx.beginPath();
      sigCtx.moveTo(pos.x, pos.y);
      markCardError(cardSignature, false);
    });
    sigCanvas.addEventListener("pointermove", (ev) => {
      if (!isDrawing) return;
      ev.preventDefault();
      const pos = getPos(ev);
      sigCtx.lineTo(pos.x, pos.y);
      sigCtx.stroke();
      signatureDrawn = true;
      const st = document.getElementById("apex-sig-draw-status");
      if (st) st.textContent = isAmNow() ? "ዲጂታል ፊርማ ተይዟል ✓" : "Digital signature captured ✓";
    });
    const endDraw = () => { isDrawing = false; };
    sigCanvas.addEventListener("pointerup", endDraw);
    sigCanvas.addEventListener("pointercancel", endDraw);
    sigCanvas.addEventListener("pointerleave", endDraw);
  }

  document.getElementById("apex-sig-clear-btn")?.addEventListener("click", () => {
    if (sigCanvas && sigCtx) sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
    signatureDrawn = false;
    const st = document.getElementById("apex-sig-draw-status");
    if (st) st.textContent = isAmNow() ? "ከላይ ባለው ሳጥን ውስጥ በመዳፊት ወይም በንክኪ ይፈርሙ" : "Draw your signature inside the box above";
  });

  // Signature mode tabs
  const tabDraw = document.getElementById("wiz-sig-tab-draw");
  const tabUpload = document.getElementById("wiz-sig-tab-upload");
  const panelDraw = document.getElementById("wiz-sig-draw-panel");
  const panelUpload = document.getElementById("wiz-sig-upload-panel");

  const setSigMode = (mode: "draw" | "upload") => {
    signatureMode = mode;
    markCardError(cardSignature, false);
    setBanner(step3Err, null);
    if (mode === "draw") {
      tabDraw?.classList.add("bg-[#00158a]", "text-white");
      tabDraw?.classList.remove("bg-transparent", "text-slate-700");
      tabUpload?.classList.remove("bg-[#00158a]", "text-white");
      tabUpload?.classList.add("bg-transparent", "text-slate-700");
      panelDraw?.classList.remove("hidden");
      panelUpload?.classList.add("hidden");
    } else {
      tabUpload?.classList.add("bg-[#00158a]", "text-white");
      tabUpload?.classList.remove("bg-transparent", "text-slate-700");
      tabDraw?.classList.remove("bg-[#00158a]", "text-white");
      tabDraw?.classList.add("bg-transparent", "text-slate-700");
      panelUpload?.classList.remove("hidden");
      panelDraw?.classList.add("hidden");
    }
  };
  tabDraw?.addEventListener("click", () => setSigMode("draw"));
  tabUpload?.addEventListener("click", () => setSigMode("upload"));

  const validateFile = (file: File, allowPdf: boolean): string | null => {
    const maxBytes = 4 * 1024 * 1024;
    if (file.size <= 0) return isAmNow() ? "የተመረጠው ፋይል ባዶ ነው።" : "Selected file is empty.";
    if (file.size > maxBytes) return isAmNow() ? "ፋይሉ ከ4 MB መብለጥ የለበትም።" : "File size must be 4 MB or less.";
    const okImages = ["image/png", "image/jpeg", "image/webp"];
    const validType = okImages.includes(file.type) || (allowPdf && file.type === "application/pdf");
    if (!validType) {
      return allowPdf
        ? (isAmNow() ? "ፋይሉ PDF፣ PNG፣ JPG ወይም WebP መሆን አለበት።" : "File must be PDF, PNG, JPG, or WebP.")
        : (isAmNow() ? "ምስሉ PNG፣ JPG ወይም WebP ብቻ መሆን አለበት።" : "Image must be PNG, JPG, or WebP.");
    }
    return null;
  };

  document.getElementById("wiz-file-license")?.addEventListener("change", (e) => {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0] || null;
    if (!f) return;
    const err = validateFile(f, true);
    if (err) {
      input.value = "";
      licenseFile = null;
      markCardError(cardLicense, true);
      setBanner(step3Err, err);
      showFlashToast(err, "error");
      return;
    }
    licenseFile = f;
    markCardError(cardLicense, false);
    setBanner(step3Err, null);
    const lbl = document.getElementById("doc-name-1");
    if (lbl) lbl.textContent = `${f.name} ✓`;
  });

  document.getElementById("wiz-file-stamp")?.addEventListener("change", (e) => {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0] || null;
    if (!f) return;
    const err = validateFile(f, false);
    if (err) {
      input.value = "";
      stampFile = null;
      markCardError(cardStamp, true);
      setBanner(step3Err, err);
      showFlashToast(err, "error");
      return;
    }
    stampFile = f;
    markCardError(cardStamp, false);
    setBanner(step3Err, null);
    const lbl = document.getElementById("doc-name-2");
    if (lbl) lbl.textContent = `${f.name} ✓`;
  });

  document.getElementById("wiz-file-signature")?.addEventListener("change", (e) => {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0] || null;
    if (!f) return;
    const err = validateFile(f, false);
    if (err) {
      input.value = "";
      signatureUploadFile = null;
      markCardError(cardSignature, true);
      setBanner(step3Err, err);
      showFlashToast(err, "error");
      return;
    }
    signatureUploadFile = f;
    markCardError(cardSignature, false);
    setBanner(step3Err, null);
    const lbl = document.getElementById("doc-name-3");
    if (lbl) lbl.textContent = `${f.name} ✓`;
    if (signaturePreviewUrl) URL.revokeObjectURL(signaturePreviewUrl);
    signaturePreviewUrl = URL.createObjectURL(f);
    const prevWrap = document.getElementById("wiz-sig-preview-wrap");
    const prevImg = document.getElementById("wiz-sig-preview-img") as HTMLImageElement | null;
    const prevName = document.getElementById("wiz-sig-preview-name");
    if (prevImg) prevImg.src = signaturePreviewUrl;
    if (prevName) prevName.textContent = f.name;
    prevWrap?.classList.remove("hidden");
  });

  document.getElementById("wiz-file-payment-proof")?.addEventListener("change", (e) => {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0] || null;
    if (!f) return;
    const err = validateFile(f, true);
    if (err) {
      input.value = "";
      paymentProofFile = null;
      markCardError(cardPaymentProof, true);
      setBanner(step4Err, err);
      showFlashToast(err, "error");
      return;
    }
    paymentProofFile = f;
    markCardError(cardPaymentProof, false);
    setBanner(step4Err, null);
    const lbl = document.getElementById("doc-name-payment");
    if (lbl) lbl.textContent = `${f.name} ✓`;

    const wrap = document.getElementById("wiz-payment-preview-wrap");
    const img = document.getElementById("wiz-payment-preview-img") as HTMLImageElement | null;
    const nameEl = document.getElementById("wiz-payment-preview-name");
    if (nameEl) nameEl.textContent = f.name;
    if (f.type.startsWith("image/") && img) {
      if (paymentProofPreviewUrl) URL.revokeObjectURL(paymentProofPreviewUrl);
      paymentProofPreviewUrl = URL.createObjectURL(f);
      img.src = paymentProofPreviewUrl;
      img.classList.remove("hidden");
    } else if (img) {
      img.classList.add("hidden");
    }
    wrap?.classList.remove("hidden");
  });

  const wizardForm = document.getElementById("apex-wizard-form");

  // Dynamic Board of Directors rows (4.1 visible by default; add/remove 4.2-4.7 on demand)
  const updateBoardControls = () => {
    const isAm = isAmNow();
    const visibleCount = Array.from(document.querySelectorAll<HTMLElement>("[data-wiz-board-row]")).filter(
      (r) => !r.classList.contains("hidden")
    ).length;
    const addBtn = document.getElementById("apex-add-board-row-btn") as HTMLButtonElement | null;
    const hint = document.getElementById("wiz-board-count-hint");
    if (addBtn) addBtn.classList.toggle("hidden", visibleCount >= 7);
    if (hint) {
      hint.textContent = isAm
        ? `${visibleCount} / 7 · ቢያንስ 4.1 ግዴታ ነው`
        : `${visibleCount} / 7 · Row 4.1 required`;
    }
  };
  document.getElementById("apex-add-board-row-btn")?.addEventListener("click", () => {
    const nextRow = Array.from(document.querySelectorAll<HTMLElement>("[data-wiz-board-row]")).find((r) =>
      r.classList.contains("hidden")
    );
    if (!nextRow) return;
    nextRow.classList.remove("hidden");
    const firstIn = nextRow.querySelector<HTMLInputElement>("input");
    firstIn?.focus();
    updateBoardControls();
  });
  document.querySelectorAll<HTMLButtonElement>("[data-wiz-remove-board]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = btn.getAttribute("data-wiz-remove-board");
      const row = document.querySelector<HTMLElement>(`[data-wiz-board-row="${idx}"]`);
      if (!row) return;
      row.querySelectorAll<HTMLInputElement>("input").forEach((inp) => {
        inp.value = "";
        inp.classList.remove("border-rose-500", "ring-1", "ring-rose-500", "etef-invalid-field");
        inp.removeAttribute("aria-invalid");
      });
      row.querySelectorAll(".etef-field-error").forEach((e) => e.remove());
      row.classList.add("hidden");
      updateBoardControls();
    });
  });

  // Toggle "Other" transport sector specification box
  const syncOtherSectorWrap = () => {
    const otherChecked = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="wiz_sectors"]:checked')).some(
      (cb) => cb.value === "Other" || cb.value === "ሌላ"
    );
    const wrap = document.getElementById("wiz-sector-other-wrap");
    const otherIn = document.getElementById("wiz-sector-other-in") as HTMLInputElement | null;
    wrap?.classList.toggle("hidden", !otherChecked);
    if (!otherChecked && otherIn) otherIn.value = "";
  };
  document.querySelectorAll<HTMLInputElement>('input[name="wiz_sectors"]').forEach((cb) => {
    cb.addEventListener("change", syncOtherSectorWrap);
  });

  // Pre-fill all fields when editing / revising an existing application
  if (isEditMode && editApp) {
    const isAm = isAmNow();
    const setIn = (id: string, val: unknown) => {
      const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
      if (el && val !== undefined && val !== null && String(val).trim() !== "") {
        el.value = String(val);
      }
    };
    setIn("wiz-reg-no-in", editFd.commercialRegNo);
    setIn("wiz-org-type-in", editApp.organization_type || editFd.organizationType);
    setIn("wiz-region-in", editApp.region || editFd.region);
    setIn("wiz-city-in", editApp.city || editFd.city);
    setIn("wiz-subcity-in", editApp.sub_city || editFd.subCity);
    setIn("wiz-woreda-in", editApp.woreda || editFd.woreda);
    setIn("wiz-org-phone-in", editApp.phone || editFd.phone);
    setIn("wiz-address-in", editApp.office_address || editFd.address);
    setIn("wiz-members-in", editApp.member_count ?? editFd.members ?? 1);
    setIn("wiz-vehicles-in", editApp.vehicle_count ?? editFd.vehicles ?? 1);

    // Pre-fill Transport Sector checkboxes + optional Other specification
    const storedSectors: string[] = Array.isArray(editFd.sectors)
      ? editFd.sectors.map(String)
      : String(editApp.transport_sector || "").split(",").map((s) => s.trim()).filter(Boolean);
    const sectorBoxes = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="wiz_sectors"]'));
    let detectedOtherText = String(editFd.sectorOther || "").trim();
    const sectorMap: Record<string, string[]> = {
      "Dry cargo": ["dry cargo", "ደረቅ ጭነት"],
      "ደረቅ ጭነት": ["dry cargo", "ደረቅ ጭነት"],
      "Cross-border passenger transport": ["cross-border", "አገር አቋ"],
      "አገር አቋ.የሕ.": ["cross-border", "አገር አቋ"],
      "Liquid cargo": ["liquid cargo", "ፈሳሽ"],
      "ፈሳሽ": ["liquid cargo", "ፈሳሽ"],
      "Taxi": ["taxi", "ታክሲ"],
      "ታክሲ": ["taxi", "ታክሲ"],
      "Lifting and towing": ["lifting", "ማንሻና መጎተቻ"],
      "ማንሻና መጎተቻ": ["lifting", "ማንሻና መጎተቻ"],
    };
    for (const rawSec of storedSectors) {
      const lower = rawSec.toLowerCase();
      if (lower.startsWith("other:") || lower.startsWith("ሌላ:")) {
        detectedOtherText = rawSec.replace(/^(other:|ሌላ:)/i, "").trim() || detectedOtherText;
        const otherCb = sectorBoxes.find((cb) => cb.value === "Other" || cb.value === "ሌላ");
        if (otherCb) otherCb.checked = true;
        continue;
      }
      if (lower === "other" || lower === "ሌላ") {
        const otherCb = sectorBoxes.find((cb) => cb.value === "Other" || cb.value === "ሌላ");
        if (otherCb) otherCb.checked = true;
        continue;
      }
      for (const cb of sectorBoxes) {
        const aliases = sectorMap[cb.value] || [cb.value.toLowerCase()];
        if (aliases.some((a) => lower.includes(a))) {
          cb.checked = true;
        }
      }
    }
    syncOtherSectorWrap();
    if (detectedOtherText) {
      const otherCb = sectorBoxes.find((cb) => cb.value === "Other" || cb.value === "ሌላ");
      if (otherCb) otherCb.checked = true;
      syncOtherSectorWrap();
      setIn("wiz-sector-other-in", detectedOtherText);
    }

    // Pre-fill Board of Directors rows 4.1..4.N
    const storedBoard: Array<{ name?: string; role?: string; phone?: string }> = Array.isArray(editFd.boardMembers)
      ? editFd.boardMembers.slice(0, 7)
      : [];
    storedBoard.forEach((b, i) => {
      const idx = i + 1;
      const row = document.querySelector<HTMLElement>(`[data-wiz-board-row="${idx}"]`);
      if (row) row.classList.remove("hidden");
      setIn(`wiz-board-name-${idx}`, b.name || "");
      setIn(`wiz-board-role-${idx}`, b.role || "");
      setIn(`wiz-board-phone-${idx}`, b.phone || "");
    });
    updateBoardControls();

    // Pre-fill General Manager & Federation Representative & Signatory
    const gm = editFd.generalManager || {};
    const rep = editFd.representative || {};
    setIn("wiz-gm-name-in", gm.name || editApp.general_manager_name);
    setIn("wiz-gm-phone-in", gm.phone || editApp.general_manager_phone);
    setIn("wiz-gm-alt-phone-in", gm.altPhone || editFd.generalManagerAltPhone);
    setIn("wiz-gm-email-in", gm.email || editApp.general_manager_email);
    setIn("wiz-rep-name-in", rep.name || editApp.federation_representative_name);
    setIn("wiz-phone-in", rep.phone || editApp.federation_representative_phone);
    setIn("wiz-rep-alt-phone-in", rep.altPhone || editFd.representativeAltPhone);
    setIn("wiz-email-in", rep.email || editApp.email);
    setIn("wiz-signatory-name-in", editFd.signatoryName || rep.name || editApp.federation_representative_name);
    setIn("wiz-app-date-in", editFd.applicationDate);
    setIn("wiz-payment-ref-in", editApp.payment_reference || editFd.paymentReference);

    // Show existing attachment indicators so user only replaces files they want to change
    if (hasExistingLicense) {
      const lbl = document.getElementById("doc-name-1");
      if (lbl) lbl.textContent = `${editFd.tradeLicenseName || (isAm ? "ያለው የንግድ ፈቃድ" : "Existing Trade License")} ✓`;
    }
    if (hasExistingStamp) {
      const lbl = document.getElementById("doc-name-2");
      if (lbl) lbl.textContent = `${isAm ? "ያለው ማኅተም (ለመቀየር ይምረጡ)" : "Existing Stamp on file"} ✓`;
    }
    if (hasExistingSig) {
      const st = document.getElementById("apex-sig-draw-status");
      if (st) st.textContent = isAm ? "ቀደም ሲል የተላከ ፊርማ ተቀምጧል (ለመቀየር እንደገና ይፈርሙ ወይም ምስል ይጫኑ)" : "Existing signature on file ✓ (draw or upload only if replacing)";
    }
    if (hasExistingPaymentProof) {
      const lbl = document.getElementById("doc-name-payment");
      if (lbl) lbl.textContent = `${editFd.paymentProofName || (isAm ? "ያለው የክፍያ ደረሰኝ" : "Existing Payment Proof")} ✓`;
    }
  }

  const getWizardFieldValues = () => {
    const val = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value.trim() || "";
    const member = getMemberUser();
    const orgName = member?.organizationName || val("wiz-org-name-in");
    const orgEmail = member?.email || val("wiz-org-email-in");
    const rawSectors = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="wiz_sectors"]:checked')).map((cb) => cb.value);
    const sectorOther = val("wiz-sector-other-in");
    const resolvedSectors = rawSectors.map((s) => ((s === "Other" || s === "ሌላ") && sectorOther ? `${s}: ${sectorOther}` : s));
    const boardMembers = Array.from({ length: 7 }, (_, i) => {
      const idx = i + 1;
      return {
        index: `4.${idx}`,
        name: val(`wiz-board-name-${idx}`),
        role: val(`wiz-board-role-${idx}`),
        phone: val(`wiz-board-phone-${idx}`),
      };
    }).filter((b) => b.name || b.role || b.phone);

    return {
      organizationName: orgName,
      registeredOrganizationName: orgName,
      registeredOrganizationEmail: orgEmail,
      commercialRegNo: val("wiz-reg-no-in"),
      organizationType: val("wiz-org-type-in") || "Share Company",
      region: val("wiz-region-in"),
      city: val("wiz-city-in"),
      subCity: val("wiz-subcity-in"),
      woreda: val("wiz-woreda-in"),
      phone: val("wiz-org-phone-in"),
      address: val("wiz-address-in"),
      landmark: val("wiz-address-in"),
      rawSectors,
      sectorOther,
      sectors: resolvedSectors,
      members: Math.max(1, Number(val("wiz-members-in")) || 1),
      vehicles: Math.max(1, Number(val("wiz-vehicles-in")) || 1),
      boardMembers,
      generalManagerName: val("wiz-gm-name-in"),
      generalManagerPhone: val("wiz-gm-phone-in"),
      generalManagerAltPhone: val("wiz-gm-alt-phone-in"),
      generalManagerEmail: val("wiz-gm-email-in"),
      representativeName: val("wiz-rep-name-in"),
      representativePhone: val("wiz-phone-in"),
      representativeAltPhone: val("wiz-rep-alt-phone-in"),
      representativeEmail: val("wiz-email-in") || orgEmail,
      signatoryName: val("wiz-signatory-name-in"),
      applicationDate: val("wiz-app-date-in") || new Date().toISOString().slice(0, 10),
    };
  };

  // Step 1 -> Step 2
  document.getElementById("apex-btn-to-2")?.addEventListener("click", () => {
    const isAm = isAmNow();
    setBanner(step1Err, null);
    if (wizardForm) {
      const checkedSectors = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="wiz_sectors"]:checked')).map((c) => c.value);
      const otherChecked = checkedSectors.some((v) => v === "Other" || v === "ሌላ");
      const rules = [
        { selector: "#wiz-org-name-in", label: "Registered Organization Name", labelAm: "የተመዘገበው ድርጅት ስም", required: true, minLength: 2 },
        { selector: "#wiz-org-email-in", label: "Registered Organization Email", labelAm: "የድርጅት ኢሜይል", required: true, type: "email" as const },
        { selector: "#wiz-reg-no-in", label: "Commercial Registration Number", labelAm: "የንግድ ምዝገባ ቁጥር", required: true, minLength: 3 },
        { selector: "#wiz-org-type-in", label: "Organization Legal Type", labelAm: "የድርጅቱ ሕጋዊ ዓይነት", required: true },
        { selector: "#wiz-region-in", label: "Region", labelAm: "ክልል", required: true },
        { selector: "#wiz-city-in", label: "City", labelAm: "ከተማ", required: true, minLength: 2 },
        { selector: "#wiz-subcity-in", label: "Sub-city", labelAm: "ክ/ከተማ", required: true, minLength: 1 },
        { selector: "#wiz-woreda-in", label: "Woreda", labelAm: "ወረዳ", required: true, minLength: 1 },
        { selector: "#wiz-org-phone-in", label: "Organization Phone", labelAm: "የድርጅቱ ስልክ", required: true, type: "phone" as const },
        { selector: "#wiz-address-in", label: "Specific Location / Address", labelAm: "ልዩ ቦታ / የቢሮ አድራሻ", required: true, minLength: 3 },
        ...(otherChecked ? [{ selector: "#wiz-sector-other-in", label: "Other Transport Sector", labelAm: "ሌላ የትራንስፖርት ዘርፍ", required: true, minLength: 2 }] : []),
        { selector: "#wiz-members-in", label: "Number of Members", labelAm: "የአባላቱ ብዛት", required: true, type: "number" as const, min: 1 },
        { selector: "#wiz-vehicles-in", label: "Number of Vehicles", labelAm: "የተሽከርካሪ ብዛት", required: true, type: "number" as const, min: 1 },
      ];
      const ok = validateFormRules(wizardForm, rules, isAm);
      if (!ok) {
        const msg = isAm
          ? "ወደ ቀጣዩ ገጽ ከመሄድዎ በፊት የተጠየቁትን የድርጅት፣ የአድራሻና የዘርፍ መረጃዎች በሙሉ በትክክል ይሙሉ።"
          : "Please complete all required organization, address, and scale details correctly before proceeding.";
        setBanner(step1Err, msg);
        showFlashToast(msg, "error");
        return;
      }
      if (checkedSectors.length === 0) {
        const msg = isAm
          ? "ቢያንስ አንድ የትራንስፖርት ዘርፍ ይምረጡ።"
          : "Please select at least one engaged transport sector.";
        setBanner(step1Err, msg);
        showFlashToast(msg, "error");
        return;
      }
    }
    setStep(2);
  });

  document.getElementById("apex-btn-back-to-1")?.addEventListener("click", () => setStep(1));

  // Step 2 -> Step 3
  document.getElementById("apex-btn-to-3")?.addEventListener("click", () => {
    const isAm = isAmNow();
    setBanner(step2Err, null);
    if (wizardForm) {
      const ok = validateFormRules(
        wizardForm,
        [
          { selector: "#wiz-board-name-1", label: "Board Member 4.1 Name", labelAm: "የቦርድ አባል 4.1 ስም", required: true, minLength: 2 },
          { selector: "#wiz-board-role-1", label: "Board Member 4.1 Role", labelAm: "የቦርድ አባል 4.1 የሥራ ድርሻ", required: true, minLength: 2 },
          { selector: "#wiz-board-phone-1", label: "Board Member 4.1 Phone", labelAm: "የቦርድ አባል 4.1 ስልክ", required: true, type: "phone" },
          { selector: "#wiz-gm-name-in", label: "General Manager Name", labelAm: "የዋና ሥራ አስኪያጅ ስም", required: true, minLength: 2 },
          { selector: "#wiz-gm-phone-in", label: "General Manager Phone", labelAm: "የዋና ሥራ አስኪያጅ ስልክ", required: true, type: "phone" },
          { selector: "#wiz-gm-alt-phone-in", label: "General Manager Alternate Phone", labelAm: "ተለዋጭ ስልክ", type: "phone" },
          { selector: "#wiz-gm-email-in", label: "General Manager Email", labelAm: "የዋና ሥራ አስኪያጅ ኢ-ሜይል", type: "email" },
          { selector: "#wiz-rep-name-in", label: "Federation Representative Name", labelAm: "የተወካይ ሙሉ ስም", required: true, minLength: 2 },
          { selector: "#wiz-phone-in", label: "Representative Phone", labelAm: "የተወካይ ስልክ", required: true, type: "phone" },
          { selector: "#wiz-rep-alt-phone-in", label: "Representative Alternate Phone", labelAm: "የተወካይ ተለዋጭ ስልክ", type: "phone" },
          { selector: "#wiz-email-in", label: "Representative Email", labelAm: "የተወካይ ኢሜይል አድራሻ", required: true, type: "email" },
        ],
        isAm
      );
      if (!ok) {
        const msg = isAm
          ? "ወደ ሰነዶች ክፍል ከመሄድዎ በፊት የቦርድ፣ የዋና ሥራ አስኪያጅ እና የተወካይ መረጃዎችን በትክክል ይሙሉ።"
          : "Please complete all required Board of Directors, General Manager, and Representative fields before continuing.";
        setBanner(step2Err, msg);
        showFlashToast(msg, "error");
        return;
      }

      for (let idx = 2; idx <= 7; idx += 1) {
        const rowEl = document.querySelector<HTMLElement>(`[data-wiz-board-row="${idx}"]`);
        const isAdded = rowEl && !rowEl.classList.contains("hidden");
        const n = (document.getElementById(`wiz-board-name-${idx}`) as HTMLInputElement | null)?.value.trim() || "";
        const r = (document.getElementById(`wiz-board-role-${idx}`) as HTMLInputElement | null)?.value.trim() || "";
        const p = (document.getElementById(`wiz-board-phone-${idx}`) as HTMLInputElement | null)?.value.trim() || "";
        if (isAdded || n || r || p) {
          if (!n || !r || !p || !isValidPhone(p)) {
            const msg = isAm
              ? `የቦርድ አባል 4.${idx} ስም፣ የሥራ ድርሻ እና ትክክለኛ ስልክ በሙሉ መሞላት አለባቸው (ወይም ረድፉን ያስወግዱ)።`
              : `Board row 4.${idx} must have Full Name, Role, and a valid Phone number (or remove the row).`;
            setBanner(step2Err, msg);
            showFlashToast(msg, "error");
            return;
          }
        }
      }
    }
    setStep(3);
  });

  document.getElementById("apex-btn-back-to-2")?.addEventListener("click", () => setStep(2));

  // Step 3 -> Step 4 (Payment Page)
  document.getElementById("apex-btn-to-4")?.addEventListener("click", () => {
    const isAm = isAmNow();
    setBanner(step3Err, null);

    if (wizardForm) {
      const okSigMeta = validateFormRules(
        wizardForm,
        [
          { selector: "#wiz-signatory-name-in", label: "Authorized Signatory Name", labelAm: "የፈራሚው ስም", required: true, minLength: 2 },
          { selector: "#wiz-app-date-in", label: "Application Date", labelAm: "ቀን", required: true, type: "date" },
        ],
        isAm
      );
      if (!okSigMeta) {
        const msg = isAm
          ? "እባክዎ የፈራሚውን ሙሉ ስም እና ቀን ያስገቡ።"
          : "Please enter the Authorized Signatory Name and Date.";
        setBanner(step3Err, msg);
        showFlashToast(msg, "error");
        return;
      }
    }

    const hasLicenseOk = Boolean(licenseFile || hasExistingLicense);
    const hasStampOk = Boolean(stampFile || hasExistingStamp);
    const hasSig = (signatureMode === "draw" ? signatureDrawn : Boolean(signatureUploadFile)) || hasExistingSig;
    markCardError(cardLicense, !hasLicenseOk);
    markCardError(cardStamp, !hasStampOk);
    markCardError(cardSignature, !hasSig);

    const missing: string[] = [];
    if (!hasLicenseOk) missing.push(isAm ? "የንግድ ፈቃድ" : "Trade License");
    if (!hasStampOk) missing.push(isAm ? "ይፋዊ የድርጅት ማኅተም" : "Official Stamp");
    if (!hasSig) {
      missing.push(
        signatureMode === "draw"
          ? (isAm ? "ዲጂታል ፊርማ (በሳጥኑ ውስጥ ይፈርሙ)" : "Digital Signature (draw on pad)")
          : (isAm ? "የተረጋገጠ የፊርማ ምስል" : "Authorized Signature Image")
      );
    }

    if (missing.length > 0) {
      const msg = isAm
        ? `ወደ ክፍያ ገጽ ከመሄድዎ በፊት እነዚህን ያስገቡ፦ ${missing.join("፣ ")}`
        : `Required before continuing to payment: ${missing.join(", ")}.`;
      setBanner(step3Err, msg);
      showFlashToast(msg, "error");
      return;
    }

    setStep(4);
  });

  document.getElementById("apex-btn-back-to-3")?.addEventListener("click", () => setStep(3));

  // Step 4 (Payment) -> Step 5 (Review & Submit)
  document.getElementById("apex-btn-to-5")?.addEventListener("click", () => {
    const isAm = isAmNow();
    setBanner(step4Err, null);

    const payRefInput = document.getElementById("wiz-payment-ref-in") as HTMLInputElement | null;
    const payRef = (payRefInput?.value || "").trim();

    if (wizardForm) {
      validateFormRules(
        wizardForm,
        [{ selector: "#wiz-payment-ref-in", label: "Transaction Reference", labelAm: "የክፍያ ማጣቀሻ ቁጥር", required: true, minLength: 3 }],
        isAm
      );
    }
    const hasProofOk = Boolean(paymentProofFile || hasExistingPaymentProof);
    markCardError(cardPaymentProof, !hasProofOk);

    if (!selectedChannelCode || payRef.length < 3 || !hasProofOk) {
      const missing: string[] = [];
      if (!selectedChannelCode) missing.push(isAm ? "የክፍያ መንገድ" : "Payment Method");
      if (payRef.length < 3) missing.push(isAm ? "የክፍያ ማጣቀሻ ቁጥር" : "Transaction Reference");
      if (!hasProofOk) missing.push(isAm ? "የክፍያ ማረጋገጫ ፎቶ/ምስል" : "Payment Proof Image");
      const msg = isAm
        ? `ወደ ማጠቃለያ ከመሄድዎ በፊት እባክዎ ያስገቡ፦ ${missing.join("፣ ")}`
        : `Please complete before proceeding: ${missing.join(", ")}.`;
      setBanner(step4Err, msg);
      showFlashToast(msg, "error");
      return;
    }

    const v = getWizardFieldValues();
    const activeCh = paymentChannels.find((c) => c.code === selectedChannelCode) || paymentChannels[0];
    const chLabel = isAm ? activeCh?.name_am || activeCh?.name_en || selectedChannelCode : activeCh?.name_en || selectedChannelCode;

    const setText = (id: string, txt: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    setText("rev-org-val", `${v.organizationName} (${v.organizationType})`);
    setText("rev-org-email-val", `${v.registeredOrganizationEmail} • ${v.phone}`);
    setText("rev-reg-val", v.commercialRegNo);
    setText("rev-sec-val", `${v.region}, ${v.city}, ${v.subCity}, Woreda ${v.woreda} (${v.address})`);
    setText("rev-scale-val", `${v.sectors.join(", ")} · ${v.members} Members · ${v.vehicles} Vehicles`);
    setText("rev-gm-val", `${v.generalManagerName} (${v.generalManagerPhone}) · ${v.boardMembers.length} Board Member(s)`);
    setText("rev-rep-val", v.representativeName);
    setText("rev-con-val", `${v.representativeEmail} • ${v.representativePhone}`);
    const sigDesc = signatureDrawn
      ? (isAm ? "በዲጂታል የተፈረመ" : "Signed Digitally")
      : signatureUploadFile?.name || (hasExistingSig ? (isAm ? "ያለው ፊርማ" : "Existing Signature") : "Signature");
    const licLabel = licenseFile?.name || editFd.tradeLicenseName || (isAm ? "ያለው የንግድ ፈቃድ" : "Existing License");
    const stampLabel = stampFile?.name || (hasExistingStamp ? (isAm ? "ያለው ማኅተም" : "Existing Stamp") : "");
    const proofLabel = paymentProofFile?.name || editFd.paymentProofName || (isAm ? "ያለው ደረሰኝ" : "Existing Proof");
    setText("rev-docs-val", `${v.signatoryName} (${v.applicationDate}) · ${licLabel}, ${stampLabel}, ${sigDesc}`);
    setText("rev-pay-val", `${chLabel} · Ref: ${payRef} (${proofLabel})`);

    setStep(5);
  });

  document.getElementById("apex-btn-back-to-4")?.addEventListener("click", () => setStep(4));
  document.getElementById("apex-go-apps-now")?.addEventListener("click", navigateToApplicationsPage);

  // Final Submit
  document.getElementById("apex-btn-submit-final")?.addEventListener("click", async () => {
    const isAm = isAmNow();
    setBanner(submitErr, null);

    const chk = document.getElementById("apex-legal-decl-check") as HTMLInputElement | null;
    if (chk && !chk.checked) {
      const msg = isAm
        ? "ማመልከቻውን ከማስገባትዎ በፊት እባክዎ ሕጋዊ ማረጋገጫውን ይምረጡ።"
        : "Please confirm the legal declaration before submitting.";
      setBanner(submitErr, msg);
      showFlashToast(msg, "error");
      chk.focus();
      return;
    }

    const token = getMemberToken();
    if (!token) {
      const msg = isAm
        ? "ማመልከቻ ለማስገባት እባክዎ መጀመሪያ በአባል መለያዎ ይግቡ።"
        : "Member sign-in session is required. Please sign in and retry.";
      setBanner(submitErr, msg);
      showFlashToast(msg, "error");
      return;
    }

    const hasLicenseOk = Boolean(licenseFile || hasExistingLicense);
    const hasStampOk = Boolean(stampFile || hasExistingStamp);
    const hasProofOk = Boolean(paymentProofFile || hasExistingPaymentProof);
    const hasSigOk = Boolean((signatureMode === "draw" ? signatureDrawn : signatureUploadFile) || hasExistingSig);
    if (!hasLicenseOk || !hasStampOk || !hasProofOk || !hasSigOk) {
      const msg = isAm
        ? "ሁሉም የተጠየቁ ሰነዶች፣ ዲጂታል ፊርማ እና የክፍያ ማረጋገጫ መያዛቸውን ያረጋግጡ።"
        : "Please complete all required documents, digital signature, and payment proof before submitting.";
      setBanner(submitErr, msg);
      showFlashToast(msg, "error");
      return;
    }

    const btn = document.getElementById("apex-btn-submit-final") as HTMLButtonElement | null;
    const origBtnHtml = btn?.innerHTML || "";
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>${isAm ? "በመላክ ላይ..." : "Submitting..."}</span>`;
    }

    try {
      const v = getWizardFieldValues();
      const orgName = v.organizationName;
      const orgEmail = v.registeredOrganizationEmail;
      const payRef = (document.getElementById("wiz-payment-ref-in") as HTMLInputElement)?.value.trim() || "";
      const activeCh = paymentChannels.find((c) => c.code === selectedChannelCode) || paymentChannels[0];
      const payChannelLabel = activeCh?.name_en || selectedChannelCode;
      const payAmountStr = `ETB ${Number(activeCh?.fee_amount_etb || 2500).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

      let sigBlob: Blob | null = null;
      let sigFilename = "digital-signature.png";
      if (signatureMode === "draw" && signatureDrawn && sigCanvas) {
        sigBlob = await new Promise<Blob>((resolve, reject) => {
          sigCanvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error(isAm ? "ዲጂታል ፊርማውን ማዘጋጀት አልተቻለም።" : "Unable to export digital signature."))),
            "image/png"
          );
        });
      } else if (signatureMode === "upload" && signatureUploadFile) {
        sigBlob = signatureUploadFile;
        sigFilename = signatureUploadFile.name;
      } else if (!hasExistingSig) {
        throw new Error(isAm ? "ዲጂታል ፊርማ ያስፈልጋል።" : "Digital signature is required.");
      }

      const appPayload = {
        organizationName: v.organizationName,
        registeredOrganizationName: v.registeredOrganizationName,
        registeredOrganizationEmail: v.registeredOrganizationEmail,
        organizationType: v.organizationType,
        commercialRegNo: v.commercialRegNo,
        region: v.region,
        city: v.city,
        subCity: v.subCity,
        woreda: v.woreda,
        address: v.address,
        landmark: v.landmark,
        phone: v.phone,
        email: v.registeredOrganizationEmail,
        sectors: v.sectors,
        sectorOther: v.sectorOther,
        members: v.members,
        vehicles: v.vehicles,
        boardMembers: v.boardMembers,
        generalManagerName: v.generalManagerName,
        generalManagerPhone: v.generalManagerPhone,
        generalManagerAltPhone: v.generalManagerAltPhone,
        generalManagerEmail: v.generalManagerEmail,
        representativeName: v.representativeName,
        representativePhone: v.representativePhone,
        representativeAltPhone: v.representativeAltPhone,
        representativeEmail: v.representativeEmail,
        signatoryName: v.signatoryName,
        applicationDate: v.applicationDate,
        declarationAccepted: true,
        signatureMode: sigBlob ? signatureMode : (editFd.signatureMode || "draw"),
        tradeLicenseName: licenseFile?.name || editFd.tradeLicenseName || "",
        paymentChannel: payChannelLabel,
        paymentReference: payRef,
        paymentAmount: payAmountStr,
        paymentProofName: paymentProofFile?.name || editFd.paymentProofName || "",
      };

      const fd = new FormData();
      fd.append("application", JSON.stringify(appPayload));
      if (sigBlob) fd.append("signature", sigBlob, sigFilename);
      if (stampFile) fd.append("seal", stampFile, stampFile.name);
      if (licenseFile) fd.append("tradeLicense", licenseFile, licenseFile.name);
      if (paymentProofFile) fd.append("paymentProof", paymentProofFile, paymentProofFile.name);

      const endpoint = isEditMode && editApp
        ? `${MEMBER_API_BASE}/membership/applications/${encodeURIComponent(editApp.id)}`
        : `${MEMBER_API_BASE}/membership/applications`;
      const response = await fetch(endpoint, {
        method: isEditMode ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const result = await safeParseJson(response).catch(() => ({} as any));

      if (!response.ok || !result?.success) {
        const failureReason =
          result?.message ||
          (response.status === 401
            ? (isAm ? "የመለያ ጊዜዎ አብቅቷል። እባክዎ በድጋሚ ይግቡ።" : "Session expired. Please sign in again.")
            : response.status === 409
            ? (isAm ? "ለዚህ መለያ ቀደም ሲል የቀረበ ማመልከቻ በሂደት ላይ ነው።" : "An application is already in progress for this account.")
            : (isAm ? "ማመልከቻውን መላክ አልተቻለም።" : `Submission failed (${response.status || "network error"}).`));
        throw new Error(failureReason);
      }

      const refCode = String(result.reference || `ETEF-${new Date().getFullYear()}`);
      const codeEl = document.getElementById("apex-ref-code");
      if (codeEl) codeEl.textContent = refCode;

      setStep(6);
      apexWizardCompleted = true;

      showFlashToast(
        isEditMode
          ? (isAm ? "ማመልከቻዎ በተሳካ ሁኔታ ተስተካክሎ ተልኳል!" : "Application updated and resubmitted! Opening Applications...")
          : (isAm ? "ማመልከቻዎና የክፍያ ማረጋገጫዎ በተሳካ ሁኔታ ተልኳል!" : "Application & payment proof submitted! Opening Applications..."),
        "success"
      );

      window.dispatchEvent(
        new CustomEvent("etef:membership-submitted", {
          detail: {
            id: result.id || editApp?.id,
            reference: refCode,
            organization_name: orgName,
            organization_type: v.organizationType,
            email: orgEmail,
            phone: v.phone,
            transport_sector: v.sectors.join(", "),
            region: v.region,
            city: v.city,
            sub_city: v.subCity,
            woreda: v.woreda,
            office_address: v.address,
            member_count: v.members,
            vehicle_count: v.vehicles,
            general_manager_name: v.generalManagerName,
            general_manager_phone: v.generalManagerPhone,
            general_manager_email: v.generalManagerEmail,
            federation_representative_name: v.representativeName,
            federation_representative_phone: v.representativePhone,
            signature_path: editApp?.signature_path || (sigBlob ? "updated" : null),
            seal_path: editApp?.seal_path || (stampFile ? "updated" : null),
            trade_license_path: editApp?.trade_license_path || (licenseFile ? "updated" : null),
            payment_proof_path: editApp?.payment_proof_path || (paymentProofFile ? "updated" : null),
            payment_channel: payChannelLabel,
            payment_reference: payRef,
            payment_amount: payAmountStr,
            review_note: null,
            form_data: appPayload,
            status: "PENDING",
            submitted_at: result.submittedAt || new Date().toISOString(),
          },
        })
      );

      clearWizardTimers();
      let remaining = 3;
      const countdownEl = document.getElementById("apex-redirect-countdown");
      const updateCountdownText = () => {
        if (!countdownEl) return;
        countdownEl.textContent = isAm
          ? `በ ${remaining} ሰከንድ ውስጥ ወደ ማመልከቻዎቼ ገጽ ይወሰዳሉ...`
          : `Closing modal and opening Applications in ${remaining} second${remaining === 1 ? "" : "s"}...`;
      };
      updateCountdownText();
      apexCountdownTimer = window.setInterval(() => {
        remaining = Math.max(0, remaining - 1);
        updateCountdownText();
      }, 1000);
      apexRedirectTimer = window.setTimeout(() => {
        navigateToApplicationsPage();
      }, 3000);
    } catch (err: any) {
      const msg = String(err?.message || (isAm ? "ማመልከቻውን መላክ አልተቻለም።" : "Failed to submit membership application."));
      setBanner(submitErr, msg);
      showFlashToast(msg, "error");
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origBtnHtml;
      }
    }
  });
}
