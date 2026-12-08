// ETEF Join The Apex National Voice 4-Step Wizard Modal
// Includes strict per-step validation, 2-option digital signature (Draw or Upload),
// real backend submission, 3s auto-close & Applications redirect on success, and inline failure retention.

import { getCurrentLang } from "./i18n";
import { validateFormRules } from "./formValidation";
import { acquireModalLock, requestModalCloseWithGuard, showFlashToast, safeParseJson } from "./portalUi";
import { getMemberToken, getMemberUser, MEMBER_API_BASE } from "./memberPortal";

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

export function renderJoinApexModalHtml(): string {
  const isAm = getCurrentLang() === "አማ";
  const member = getMemberUser();
  const initialOrg = (member?.organizationName || "").replace(/"/g, "&quot;");
  const initialName = (member?.fullName || "").replace(/"/g, "&quot;");
  const initialEmail = (member?.email || "").replace(/"/g, "&quot;");
  const initialPhone = (member?.phone || "").replace(/"/g, "&quot;");

  return `
    <div id="join-apex-modal" class="fixed inset-0 z-[100000] hidden items-center justify-center p-4 bg-slate-900/65 backdrop-blur-xs overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="apex-modal-title">
      <div class="relative bg-white rounded-[3px] shadow-2xl border border-slate-200 max-w-2xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <!-- MODAL HEADER -->
        <div class="bg-[#00158a] text-white p-5 sm:p-6 relative">
          <button type="button" id="close-apex-modal-btn" class="absolute top-4 right-4 w-8 h-8 rounded-[3px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm border-0 cursor-pointer transition" aria-label="Close modal">
            <i class="fa-solid fa-xmark"></i>
          </button>
          <h2 id="apex-modal-title" class="text-xl sm:text-2xl font-bold tracking-tight mb-1">
            ${isAm ? "የዋናውን ብሔራዊ ድምፅ ይቀላቀሉ" : "Join The Apex National Voice"}
          </h2>
          <p class="text-xs text-blue-100 font-normal leading-relaxed max-w-lg">
            ${isAm 
              ? "በመላው አገሪቱ ያሉ የንግድ ትራንስፖርት አሠሪዎችን አንድ ማድረግ። ተሟጋችነትን፣ የሕግ ከለላን እና የኢንዱስትሪ ትስስርን ለማግኘት ድርጅትዎን ይመዝግቡ።" 
              : "Uniting Commercial Transport Employers Nationwide. Register Your Sector To Gain Advocacy, Legal Protection, And Industry Linkages."}
          </p>
        </div>

        <!-- 4-STEP INDICATOR -->
        <div class="bg-white px-6 sm:px-8 pt-6 pb-3 border-b border-slate-100">
          <div class="flex items-center justify-between max-w-md mx-auto relative">
            <div class="absolute left-6 right-6 top-3.5 h-0.5 bg-slate-200 -z-0"></div>
            
            <!-- Step 1 Indicator -->
            <div class="flex flex-col items-center gap-1 relative z-10">
              <div id="apex-step-badge-1" class="w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors">
                1
              </div>
              <span id="apex-step-lbl-1" class="text-[10px] font-bold text-[#00158a] transition-colors">${isAm ? "ድርጅት" : "Organization"}</span>
            </div>

            <!-- Step 2 Indicator -->
            <div class="flex flex-col items-center gap-1 relative z-10">
              <div id="apex-step-badge-2" class="w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors">
                2
              </div>
              <span id="apex-step-lbl-2" class="text-[10px] font-semibold text-slate-400 transition-colors">${isAm ? "አድራሻ" : "Contact"}</span>
            </div>

            <!-- Step 3 Indicator -->
            <div class="flex flex-col items-center gap-1 relative z-10">
              <div id="apex-step-badge-3" class="w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors">
                3
              </div>
              <span id="apex-step-lbl-3" class="text-[10px] font-semibold text-slate-400 transition-colors">${isAm ? "ሰነዶች" : "Documents"}</span>
            </div>

            <!-- Step 4 Indicator -->
            <div class="flex flex-col items-center gap-1 relative z-10">
              <div id="apex-step-badge-4" class="w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors">
                4
              </div>
              <span id="apex-step-lbl-4" class="text-[10px] font-semibold text-slate-400 transition-colors">${isAm ? "ማጠቃለያ" : "Review"}</span>
            </div>
          </div>
        </div>

        <!-- WIZARD BODY -->
        <div class="p-6 sm:p-8 max-h-[75vh] overflow-y-auto">
          <form id="apex-wizard-form" class="space-y-6" novalidate onsubmit="return false;">
            
            <!-- STEP 1: Organization Details -->
            <div id="apex-step-pane-1" class="space-y-4">
              <div>
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "የድርጅት ዝርዝሮች" : "Organization Details"}</h3>
                <p class="text-xs text-slate-500">${isAm ? "የትራንስፖርት ድርጅትዎን ሕጋዊ የምዝገባ ዝርዝሮች ያስገቡ።" : "Provide the statutory registered details of your transport sector."}</p>
              </div>

              <div id="apex-step1-error" class="hidden rounded-[3px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"></div>

              <div>
                <label for="wiz-org-name-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የተመዘገበው ድርጅት ስም *" : "Registered Organization Name *"}</label>
                <div class="relative">
                  <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                    <i class="fa-regular fa-building"></i>
                  </span>
                  <input type="text" id="wiz-org-name-in" name="organizationName" required placeholder="${isAm ? "ምሳሌ፦ አንበሳ የከተማ አውቶቡስ አገልግሎት" : "e.g. Lion City Bus Service PLC"}" value="${initialOrg}" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                </div>
              </div>

              <div>
                <label for="wiz-reg-no-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የንግድ ምዝገባ ቁጥር *" : "Commercial Registration Number *"}</label>
                <div class="relative">
                  <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                    <i class="fa-regular fa-file-lines"></i>
                  </span>
                  <input type="text" id="wiz-reg-no-in" name="commercialRegNo" required placeholder="e.g. MT/00234/2025" value="" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="wiz-region-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "ዋና የሥራ ክልል *" : "Primary Operating Region *"}</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-solid fa-location-dot"></i>
                    </span>
                    <select id="wiz-region-in" name="region" required class="w-full pl-10 pr-8 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white cursor-pointer appearance-none transition">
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
                    <i class="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none"></i>
                  </div>
                </div>

                <div>
                  <label for="wiz-sector-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የትራንስፖርት ዘርፍ ንዑስ ክፍል *" : "Transport Sub-sector *"}</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-solid fa-truck-moving"></i>
                    </span>
                    <select id="wiz-sector-in" name="sector" required class="w-full pl-10 pr-8 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white cursor-pointer appearance-none transition">
                      <option value="">${isAm ? "-- ዘርፍ ይምረጡ --" : "-- Select Sub-sector --"}</option>
                      <option value="Passenger Transit & Bus Fleets">Passenger Transit &amp; Bus Fleets</option>
                      <option value="Commercial Dry Freight Cargo">Commercial Dry Freight Cargo</option>
                      <option value="Liquid Cargo / Fuel Tankers">Liquid Cargo / Fuel Tankers</option>
                      <option value="City Taxi & Minibus Operators">City Taxi &amp; Minibus Operators</option>
                      <option value="Multimodal Logistics & Cold Chain">Multimodal Logistics &amp; Cold Chain</option>
                      <option value="Tour & Travel Transport Fleet">Tour &amp; Travel Transport Fleet</option>
                    </select>
                    <i class="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none"></i>
                  </div>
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

            <!-- STEP 2: Contact Information -->
            <div id="apex-step-pane-2" class="space-y-4 hidden">
              <div>
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "የአድራሻ መረጃ" : "Contact Information"}</h3>
                <p class="text-xs text-slate-500">${isAm ? "ይህን የአባልነት ማመልከቻ በተመለከተ ማንን ማነጋገር አለብን?" : "Who should we contact regarding this membership application?"}</p>
              </div>

              <div id="apex-step2-error" class="hidden rounded-[3px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"></div>

              <div>
                <label for="wiz-rep-name-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የተወካይ ሙሉ ስም *" : "Authorized Representative Name *"}</label>
                <div class="relative">
                  <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                    <i class="fa-regular fa-user"></i>
                  </span>
                  <input type="text" id="wiz-rep-name-in" name="representativeName" required placeholder="${isAm ? "ሙሉ ስም" : "Full Name"}" value="${initialName}" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="wiz-email-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የኢሜይል አድራሻ *" : "Email Address *"}</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-regular fa-envelope"></i>
                    </span>
                    <input type="email" id="wiz-email-in" name="email" required placeholder="email@company.com" value="${initialEmail}" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                  </div>
                </div>

                <div>
                  <label for="wiz-phone-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የስልክ ቁጥር *" : "Phone Number *"}</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-solid fa-phone"></i>
                    </span>
                    <input type="tel" id="wiz-phone-in" name="phone" required placeholder="+251900000000" value="${initialPhone}" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                  </div>
                </div>
              </div>

              <div>
                <label for="wiz-address-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "ትክክለኛ የቢሮ አድራሻ *" : "Physical Office Address *"}</label>
                <textarea id="wiz-address-in" name="address" rows="2" required placeholder="${isAm ? "ክፍለ ከተማ፣ ወረዳ፣ የቤት ቁጥር..." : "Sub-city, Woreda, Building, Office no..."}"></textarea>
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
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "ሕጋዊ ሰነዶች" : "Statutory Documents"}</h3>
                <p class="text-xs text-slate-500">${isAm ? "የአባልነት መገለጫዎን ለማረጋገጥ የተረጋገጡ ቅጂዎችን እና ፊርማ ያስገቡ።" : "Upload verified copies and authorize with a digital or uploaded signature."}</p>
              </div>

              <div id="apex-step3-error" class="hidden rounded-[3px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"></div>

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

              <!-- Doc 3: Digital Signature (2 Options: Draw Digitally OR Upload Authorized Signature Image) -->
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

            <!-- STEP 4: Review & Submit -->
            <div id="apex-step-pane-4" class="space-y-4 hidden">
              <div>
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "ማመልከቻውን ይገምግሙ" : "Review & Submit"}</h3>
                <p class="text-xs text-slate-500">${isAm ? "ለኢትራአፌ ቦርድ ከማስገባትዎ በፊት የተሞሉትን ዝርዝሮች ያረጋግጡ።" : "Confirm the statutory details before dispatching to the ETEF Executive Board."}</p>
              </div>

              <div id="apex-submit-error" class="hidden rounded-[3px] border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"></div>

              <div class="bg-slate-50 p-4 rounded-[3px] border border-slate-200 text-xs space-y-2.5">
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "ድርጅት፦" : "Organization:"}</span>
                  <span id="rev-org-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "የንግድ ምዝገባ ቁጥር፦" : "Commercial Reg No:"}</span>
                  <span id="rev-reg-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "ክልል እና ዘርፍ፦" : "Region & Sector:"}</span>
                  <span id="rev-sec-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "ተወካይ፦" : "Representative:"}</span>
                  <span id="rev-rep-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3 border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500 shrink-0">${isAm ? "መገኛ አድራሻ፦" : "Contact:"}</span>
                  <span id="rev-con-val" class="font-bold text-slate-900 text-right"></span>
                </div>
                <div class="flex justify-between gap-3">
                  <span class="text-slate-500 shrink-0">${isAm ? "ሰነዶች እና ፊርማ፦" : "Documents & Signature:"}</span>
                  <span id="rev-docs-val" class="font-bold text-[#00158a] text-right"></span>
                </div>
              </div>

              <div class="flex items-start gap-2.5 p-3 rounded-[3px] bg-blue-50/70 border border-blue-200 text-[11px] text-slate-700">
                <input type="checkbox" id="apex-legal-decl-check" class="mt-0.5 rounded-[3px] text-[#00158a] cursor-pointer" />
                <label for="apex-legal-decl-check" class="cursor-pointer font-medium leading-relaxed">
                  ${isAm 
                    ? "የቀረቡት ሁሉም ዝርዝሮች እና ሰነዶች ትክክለኛና በሕግ የተመዘገበውን የትራንስፖርት ድርጅት የሚወክሉ መሆናቸውን በይፋ አረጋግጣለሁ።" 
                    : "I solemnly declare that all statutory details and documents provided are authentic and represent the registered commercial sector."}
                </label>
              </div>

              <!-- Footer Buttons -->
              <div class="flex items-center justify-between pt-4 border-t border-slate-100">
                <button type="button" id="apex-btn-back-to-3" class="text-xs font-bold text-slate-700 hover:text-[#00158a] bg-transparent border-none cursor-pointer flex items-center gap-1">
                  <i class="fa-solid fa-chevron-left text-[10px]"></i>
                  <span>${isAm ? "ተመለስ" : "Back"}</span>
                </button>
                <button type="button" id="apex-btn-submit-final" class="px-6 py-2.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs rounded-[3px] shadow-xs flex items-center gap-1.5 border-none cursor-pointer transition">
                  <i class="fa-solid fa-paper-plane text-[10px]"></i>
                  <span>${isAm ? "ማመልከቻ አስገባ" : "Submit Application"}</span>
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
                    ? "ማመልከቻዎ ለአስተዳደር ገጽ ተልኳል፤ ማሳወቂያም ተፈጥሯል። የኢትራአፌ ሥራ አስፈፃሚ ቦርድ ሰነዶችዎን ይገመግማል።" 
                    : "Your membership application and attachments have been sent to the Admin Board and an official notification has been logged."}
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

export function openJoinApexModal(): void {
  clearWizardTimers();
  const existing = document.getElementById("join-apex-modal");
  if (existing) {
    existing.remove();
  }
  const wrapper = document.createElement("div");
  wrapper.innerHTML = renderJoinApexModalHtml();
  document.body.appendChild(wrapper.firstElementChild!);
  const modalEl = document.getElementById("join-apex-modal");
  bindJoinApexWizardEvents();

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

export function bindJoinApexWizardEvents(): void {
  const modalEl = document.getElementById("join-apex-modal");
  if (!modalEl || (modalEl as any)._eventsBound) return;
  (modalEl as any)._eventsBound = true;

  const isAmNow = () => getCurrentLang() === "አማ";

  // Close triggers ONLY via explicit Close buttons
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
  const paneSuccess = document.getElementById("apex-step-pane-success");

  const badge1 = document.getElementById("apex-step-badge-1");
  const badge2 = document.getElementById("apex-step-badge-2");
  const badge3 = document.getElementById("apex-step-badge-3");
  const badge4 = document.getElementById("apex-step-badge-4");

  const lbl1 = document.getElementById("apex-step-lbl-1");
  const lbl2 = document.getElementById("apex-step-lbl-2");
  const lbl3 = document.getElementById("apex-step-lbl-3");
  const lbl4 = document.getElementById("apex-step-lbl-4");

  const step1Err = document.getElementById("apex-step1-error");
  const step2Err = document.getElementById("apex-step2-error");
  const step3Err = document.getElementById("apex-step3-error");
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
    [pane1, pane2, pane3, pane4, paneSuccess].forEach((p) => p?.classList.add("hidden"));
    [step1Err, step2Err, step3Err, submitErr].forEach((b) => setBanner(b, null));

    if (badge1) { badge1.className = "w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors"; badge1.innerHTML = "1"; }
    if (badge2) { badge2.className = "w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors"; badge2.innerHTML = "2"; }
    if (badge3) { badge3.className = "w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors"; badge3.innerHTML = "3"; }
    if (badge4) { badge4.className = "w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors"; badge4.innerHTML = "4"; }

    [lbl1, lbl2, lbl3, lbl4].forEach((lbl) => {
      if (lbl) { lbl.className = "text-[10px] font-semibold text-slate-400 transition-colors"; }
    });

    if (step === 1) {
      pane1?.classList.remove("hidden");
      if (badge1) { badge1.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; badge1.innerHTML = "1"; }
      if (lbl1) lbl1.className = "text-[10px] font-bold text-[#00158a] transition-colors";
    } else if (step === 2) {
      pane2?.classList.remove("hidden");
      if (badge1) { badge1.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; badge1.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>'; }
      if (badge2) { badge2.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; badge2.innerHTML = "2"; }
      if (lbl1) lbl1.className = "text-[10px] font-bold text-[#00158a] transition-colors";
      if (lbl2) lbl2.className = "text-[10px] font-bold text-[#00158a] transition-colors";
    } else if (step === 3) {
      pane3?.classList.remove("hidden");
      [badge1, badge2].forEach((b) => {
        if (b) { b.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; b.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>'; }
      });
      if (badge3) { badge3.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; badge3.innerHTML = "3"; }
      [lbl1, lbl2, lbl3].forEach((l) => { if (l) l.className = "text-[10px] font-bold text-[#00158a] transition-colors"; });
    } else if (step === 4) {
      pane4?.classList.remove("hidden");
      [badge1, badge2, badge3].forEach((b) => {
        if (b) { b.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; b.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>'; }
      });
      if (badge4) { badge4.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; badge4.innerHTML = "4"; }
      [lbl1, lbl2, lbl3, lbl4].forEach((l) => { if (l) l.className = "text-[10px] font-bold text-[#00158a] transition-colors"; });
    } else if (step === 5) {
      paneSuccess?.classList.remove("hidden");
      [badge1, badge2, badge3, badge4].forEach((b) => {
        if (b) { b.className = "w-7 h-7 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; b.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>'; }
      });
    }
  }

  // Document & signature state
  let licenseFile: File | null = null;
  let stampFile: File | null = null;
  let signatureMode: "draw" | "upload" = "draw";
  let signatureDrawn = false;
  let signatureUploadFile: File | null = null;
  let signaturePreviewUrl = "";

  const cardLicense = document.getElementById("wiz-card-license");
  const cardStamp = document.getElementById("wiz-card-stamp");
  const cardSignature = document.getElementById("wiz-card-signature");

  const markCardError = (el: HTMLElement | null, hasErr: boolean) => {
    if (!el) return;
    el.classList.toggle("border-rose-500", hasErr);
    el.classList.toggle("ring-1", hasErr);
    el.classList.toggle("ring-rose-500", hasErr);
    el.classList.toggle("border-slate-200", !hasErr);
  };

  // Setup interactive Signature Canvas (Option 1: Sign Digitally)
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
    if (sigCanvas && sigCtx) {
      sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
    }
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

  // File handlers with size/type validation
  const validateFile = (file: File, allowPdf: boolean): string | null => {
    const maxBytes = 4 * 1024 * 1024;
    if (file.size <= 0) return isAmNow() ? "የተመረጠው ፋይል ባዶ ነው።" : "Selected file is empty.";
    if (file.size > maxBytes) return isAmNow() ? "ፋይሉ ከ4 MB መብለጥ የለበትም።" : "File size must be 4 MB or less.";
    const okImages = ["image/png", "image/jpeg", "image/webp"];
    const validType = okImages.includes(file.type) || (allowPdf && file.type === "application/pdf");
    if (!validType) {
      return allowPdf
        ? (isAmNow() ? "የንግድ ፈቃድ PDF፣ PNG፣ JPG ወይም WebP መሆን አለበት።" : "Trade License must be PDF, PNG, JPG, or WebP.")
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

  const wizardForm = document.getElementById("apex-wizard-form");

  // Step 1 -> Step 2 (Strict Validation)
  document.getElementById("apex-btn-to-2")?.addEventListener("click", () => {
    const isAm = isAmNow();
    setBanner(step1Err, null);
    if (wizardForm) {
      const ok = validateFormRules(
        wizardForm,
        [
          { selector: "#wiz-org-name-in", label: "Organization Name", labelAm: "የድርጅት ስም", required: true, minLength: 2 },
          { selector: "#wiz-reg-no-in", label: "Commercial Registration Number", labelAm: "የንግድ ምዝገባ ቁጥር", required: true, minLength: 3 },
          { selector: "#wiz-region-in", label: "Primary Operating Region", labelAm: "ዋና የሥራ ክልል", required: true },
          { selector: "#wiz-sector-in", label: "Transport Sub-sector", labelAm: "የትራንስፖርት ዘርፍ", required: true },
        ],
        isAm
      );
      if (!ok) {
        const msg = isAm
          ? "ወደ ቀጣዩ ገጽ ከመሄድዎ በፊት የተጠየቁትን የድርጅት መረጃዎች በሙሉ በትክክል ይሙሉ።"
          : "Please complete all required organization details correctly before proceeding.";
        setBanner(step1Err, msg);
        showFlashToast(msg, "error");
        return;
      }
    }
    setStep(2);
  });

  document.getElementById("apex-btn-back-to-1")?.addEventListener("click", () => setStep(1));

  // Step 2 -> Step 3 (Strict Validation)
  document.getElementById("apex-btn-to-3")?.addEventListener("click", () => {
    const isAm = isAmNow();
    setBanner(step2Err, null);
    if (wizardForm) {
      const ok = validateFormRules(
        wizardForm,
        [
          { selector: "#wiz-rep-name-in", label: "Authorized Representative Name", labelAm: "የተወካይ ሙሉ ስም", required: true, minLength: 2 },
          { selector: "#wiz-email-in", label: "Official Email", labelAm: "የኢሜይል አድራሻ", required: true, type: "email" },
          { selector: "#wiz-phone-in", label: "Phone Number", labelAm: "የስልክ ቁጥር", required: true, type: "phone" },
          { selector: "#wiz-address-in", label: "Physical Office Address", labelAm: "የቢሮ አድራሻ", required: true, minLength: 5 },
        ],
        isAm
      );
      if (!ok) {
        const msg = isAm
          ? "ወደ ሰነዶች ክፍል ከመሄድዎ በፊት የተወካይ እና የአድራሻ መረጃዎችን በትክክል ይሙሉ።"
          : "Please enter valid representative contact and office address details before continuing.";
        setBanner(step2Err, msg);
        showFlashToast(msg, "error");
        return;
      }
    }
    setStep(3);
  });

  document.getElementById("apex-btn-back-to-2")?.addEventListener("click", () => setStep(2));

  // Step 3 -> Step 4 (Strict Document + Digital/Uploaded Signature Validation)
  document.getElementById("apex-btn-to-4")?.addEventListener("click", () => {
    const isAm = isAmNow();
    setBanner(step3Err, null);

    const hasSig = signatureMode === "draw" ? signatureDrawn : Boolean(signatureUploadFile);
    markCardError(cardLicense, !licenseFile);
    markCardError(cardStamp, !stampFile);
    markCardError(cardSignature, !hasSig);

    const missing: string[] = [];
    if (!licenseFile) missing.push(isAm ? "የንግድ ፈቃድ" : "Trade License");
    if (!stampFile) missing.push(isAm ? "ይፋዊ የድርጅት ማኅተም" : "Official Stamp");
    if (!hasSig) {
      missing.push(
        signatureMode === "draw"
          ? (isAm ? "ዲጂታል ፊርማ (በሳጥኑ ውስጥ ይፈርሙ)" : "Digital Signature (draw on pad)")
          : (isAm ? "የተረጋገጠ የፊርማ ምስል" : "Authorized Signature Image")
      );
    }

    if (missing.length > 0) {
      const msg = isAm
        ? `ወደ ማጠቃለያ ከመሄድዎ በፊት እነዚህን ያስገቡ፦ ${missing.join("፣ ")}`
        : `Required before continuing: ${missing.join(", ")}.`;
      setBanner(step3Err, msg);
      showFlashToast(msg, "error");
      return;
    }

    const org = (document.getElementById("wiz-org-name-in") as HTMLInputElement)?.value.trim() || "";
    const reg = (document.getElementById("wiz-reg-no-in") as HTMLInputElement)?.value.trim() || "";
    const regn = (document.getElementById("wiz-region-in") as HTMLSelectElement)?.value.trim() || "";
    const sec = (document.getElementById("wiz-sector-in") as HTMLSelectElement)?.value.trim() || "";
    const rep = (document.getElementById("wiz-rep-name-in") as HTMLInputElement)?.value.trim() || "";
    const email = (document.getElementById("wiz-email-in") as HTMLInputElement)?.value.trim() || "";
    const phone = (document.getElementById("wiz-phone-in") as HTMLInputElement)?.value.trim() || "";

    const elOrg = document.getElementById("rev-org-val");
    const elReg = document.getElementById("rev-reg-val");
    const elSec = document.getElementById("rev-sec-val");
    const elRep = document.getElementById("rev-rep-val");
    const elCon = document.getElementById("rev-con-val");
    const elDocs = document.getElementById("rev-docs-val");

    if (elOrg) elOrg.textContent = org;
    if (elReg) elReg.textContent = reg;
    if (elSec) elSec.textContent = `${regn} • ${sec}`;
    if (elRep) elRep.textContent = rep;
    if (elCon) elCon.textContent = `${email} • ${phone}`;
    if (elDocs) {
      const sigDesc =
        signatureMode === "draw"
          ? (isAm ? "በዲጂታል የተፈረመ" : "Signed Digitally")
          : signatureUploadFile?.name || "Signature Image";
      elDocs.textContent = `${licenseFile!.name}, ${stampFile!.name}, ${sigDesc}`;
    }

    setStep(4);
  });

  document.getElementById("apex-btn-back-to-3")?.addEventListener("click", () => setStep(3));

  document.getElementById("apex-go-apps-now")?.addEventListener("click", navigateToApplicationsPage);

  // Final Submit -> Real API POST + Admin Sync + Notifications + 3s Auto-Redirect (or Stay Open on Failure)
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

    if (!licenseFile || !stampFile || (signatureMode === "draw" ? !signatureDrawn : !signatureUploadFile)) {
      const msg = isAm
        ? "ሁሉም የተጠየቁ ሰነዶች እና ዲጂታል ፊርማ መያዛቸውን ያረጋግጡ።"
        : "Please complete all required documents and signature before submitting.";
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
      const orgName = (document.getElementById("wiz-org-name-in") as HTMLInputElement)?.value.trim() || "";
      const regNo = (document.getElementById("wiz-reg-no-in") as HTMLInputElement)?.value.trim() || "";
      const region = (document.getElementById("wiz-region-in") as HTMLSelectElement)?.value.trim() || "";
      const sector = (document.getElementById("wiz-sector-in") as HTMLSelectElement)?.value.trim() || "";
      const repName = (document.getElementById("wiz-rep-name-in") as HTMLInputElement)?.value.trim() || "";
      const email = (document.getElementById("wiz-email-in") as HTMLInputElement)?.value.trim() || "";
      const phone = (document.getElementById("wiz-phone-in") as HTMLInputElement)?.value.trim() || "";
      const address = (document.getElementById("wiz-address-in") as HTMLTextAreaElement)?.value.trim() || "";

      let sigBlob: Blob;
      let sigFilename = "digital-signature.png";
      if (signatureMode === "draw" && sigCanvas) {
        sigBlob = await new Promise<Blob>((resolve, reject) => {
          sigCanvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error(isAm ? "ዲጂታል ፊርማውን ማዘጋጀት አልተቻለም።" : "Unable to export digital signature."))),
            "image/png"
          );
        });
      } else if (signatureUploadFile) {
        sigBlob = signatureUploadFile;
        sigFilename = signatureUploadFile.name;
      } else {
        throw new Error(isAm ? "ዲጂታል ፊርማ ያስፈልጋል።" : "Digital signature is required.");
      }

      const appPayload = {
        organizationName: orgName,
        organizationType: "Commercial Transport Sector",
        commercialRegNo: regNo,
        region,
        city: region,
        address,
        phone,
        email,
        sectors: [sector],
        members: 1,
        vehicles: 1,
        generalManagerName: repName,
        generalManagerPhone: phone,
        generalManagerEmail: email,
        representativeName: repName,
        representativePhone: phone,
        representativeEmail: email,
        signatoryName: repName,
        applicationDate: new Date().toISOString().slice(0, 10),
        declarationAccepted: true,
        signatureMode,
        tradeLicenseName: licenseFile.name,
      };

      const fd = new FormData();
      fd.append("application", JSON.stringify(appPayload));
      fd.append("signature", sigBlob, sigFilename);
      fd.append("seal", stampFile, stampFile.name);
      fd.append("tradeLicense", licenseFile, licenseFile.name);

      const response = await fetch(`${MEMBER_API_BASE}/membership/applications`, {
        method: "POST",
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

      setStep(5);
      apexWizardCompleted = true;

      showFlashToast(
        isAm ? "ማመልከቻዎ በተሳካ ሁኔታ ተልኳል! ወደ ማመልከቻዎቼ በመሄድ ላይ..." : "Membership application submitted! Opening Applications...",
        "success"
      );

      // Refresh member portal state & notifications immediately
      window.dispatchEvent(
        new CustomEvent("etef:membership-submitted", {
          detail: {
            id: result.id,
            reference: refCode,
            organization_name: orgName,
            transport_sector: sector,
            region,
            city: region,
            status: "PENDING",
            submitted_at: result.submittedAt || new Date().toISOString(),
          },
        })
      );

      // 3-second countdown + automatic modal close & navigation to Applications page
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
      // Keep modal open on failure and display clear reason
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
