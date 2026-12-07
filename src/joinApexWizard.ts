// ETEF Join The Apex National Voice 4-Step Wizard Modal
// Matches Figma Node 1825:4933, 1869:1086, 1898:1331 exactly

import { getCurrentLang } from "./i18n";
import { validateFormRules } from "./formValidation";
import { acquireModalLock, requestModalCloseWithGuard, showFlashToast } from "./portalUi";

let releaseApexLock: (() => void) | null = null;
let apexWizardCompleted = false;

export function renderJoinApexModalHtml(): string {
  const isAm = getCurrentLang() === "አማ";

  return `
    <div id="join-apex-modal" class="fixed inset-0 z-[100000] hidden items-center justify-center p-4 bg-slate-900/65 backdrop-blur-xs overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="apex-modal-title">
      <div class="relative bg-white rounded-[3px] shadow-2xl border border-slate-200 max-w-2xl w-full my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <!-- MODAL HEADER (ETEF Institutional Navy #00158a + 3px radius) -->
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

        <!-- 4-STEP INDICATOR (Figma Screenshot 6: 1. Organization -> 2. Contact -> 3. Documents -> 4. Review) -->
        <div class="bg-white px-6 sm:px-8 pt-6 pb-3 border-b border-slate-100">
          <div class="flex items-center justify-between max-w-md mx-auto relative">
            <div class="absolute left-6 right-6 top-3.5 h-0.5 bg-slate-200 -z-0"></div>
            
            <!-- Step 1 Indicator -->
            <div class="flex flex-col items-center gap-1 relative z-10">
              <div id="apex-step-badge-1" class="w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors">
                <i class="fa-solid fa-check text-[10px]"></i>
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

        <!-- WIZARD BODY (Figma Step Containers) -->
        <div class="p-6 sm:p-8">
          <form id="apex-wizard-form" class="space-y-6" onsubmit="return false;">
            
            <!-- STEP 1: Organization Details (Figma Screenshot 6 & 7) -->
            <div id="apex-step-pane-1" class="space-y-4">
              <div>
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "የድርጅት ዝርዝሮች" : "Organization Details"}</h3>
                <p class="text-xs text-slate-500">${isAm ? "የትራንስፖርት ድርጅትዎን ሕጋዊ የምዝገባ ዝርዝሮች ያስገቡ።" : "Provide the statutory registered details of your transport sector."}</p>
              </div>

              <div>
                <label for="wiz-org-name-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የተመዘገበው ድርጅት ስም *" : "Registered Organization Name *"}</label>
                <div class="relative">
                  <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                    <i class="fa-regular fa-building"></i>
                  </span>
                  <input type="text" id="wiz-org-name-in" required placeholder="eg. Lion City Bus Service PLC" value="Lion City Bus Service PLC" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                </div>
              </div>

              <div>
                <label for="wiz-reg-no-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የንግድ ምዝገባ ቁጥር *" : "Commercial Registration Number *"}</label>
                <div class="relative">
                  <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                    <i class="fa-regular fa-file-lines"></i>
                  </span>
                  <input type="text" id="wiz-reg-no-in" required placeholder="eg. MT/00234/2025" value="MT/00234/2025" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="wiz-region-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "ዋና የሥራ ክልል *" : "Primary Operating Region *"}</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-solid fa-location-dot"></i>
                    </span>
                    <select id="wiz-region-in" required class="w-full pl-10 pr-8 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white cursor-pointer appearance-none transition">
                      <option value="Addis Ababa" selected>Addis Ababa</option>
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
                    <select id="wiz-sector-in" required class="w-full pl-10 pr-8 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white cursor-pointer appearance-none transition">
                      <option value="Passenger Transit & Bus Fleets" selected>Passenger Transit & Bus Fleets</option>
                      <option value="Commercial Dry Freight Cargo">Commercial Dry Freight Cargo</option>
                      <option value="Liquid Cargo / Fuel Tankers">Liquid Cargo / Fuel Tankers</option>
                      <option value="City Taxi & Minibus Operators">City Taxi & Minibus Operators</option>
                      <option value="Multimodal Logistics & Cold Chain">Multimodal Logistics & Cold Chain</option>
                      <option value="Tour & Travel Transport Fleet">Tour & Travel Transport Fleet</option>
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

              <div>
                <label for="wiz-rep-name-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የተወካይ ሙሉ ስም *" : "Authorized Representative Name *"}</label>
                <div class="relative">
                  <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                    <i class="fa-regular fa-user"></i>
                  </span>
                  <input type="text" id="wiz-rep-name-in" required placeholder="Full Name" value="Ato Kebede Tadesse" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="wiz-email-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የኢሜይል አድራሻ *" : "Email Address *"}</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-regular fa-envelope"></i>
                    </span>
                    <input type="email" id="wiz-email-in" required placeholder="email@company.com" value="kebede.t@lionbus.et" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                  </div>
                </div>

                <div>
                  <label for="wiz-phone-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "የስልክ ቁጥር *" : "Phone Number *"}</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                      <i class="fa-solid fa-phone"></i>
                    </span>
                    <input type="tel" id="wiz-phone-in" required placeholder="+251900000000" value="+251911456789" class="w-full pl-10 pr-4 py-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition" />
                  </div>
                </div>
              </div>

              <div>
                <label for="wiz-address-in" class="block text-xs font-bold text-slate-700 mb-1.5">${isAm ? "ትክክለኛ የቢሮ አድራሻ *" : "Physical Office Address *"}</label>
                <textarea id="wiz-address-in" rows="2" required placeholder="Sub-city, Woreda, House no..." class="w-full p-2.5 rounded-[3px] border border-slate-300 focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] outline-none text-xs text-slate-900 bg-white placeholder-slate-400 transition">Akaki Kality Sub-City, Shager City Building, 3rd Floor, B-No: 301, Addis Ababa</textarea>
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

            <!-- STEP 3: Statutory Documents -->
            <div id="apex-step-pane-3" class="space-y-4 hidden">
              <div>
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "ሕጋዊ ሰነዶች" : "Statutory Documents"}</h3>
                <p class="text-xs text-slate-500">${isAm ? "የአባልነት መገለጫዎን ለማረጋገጥ የተረጋገጡ ቅጂዎችን ይጫኑ።" : "Upload verified copies to authorize your ETEF membership profile."}</p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <!-- Doc 1: Trade License -->
                <div class="border border-slate-200 rounded-[3px] p-4 text-center space-y-2 bg-white flex flex-col items-center justify-between">
                  <i class="fa-regular fa-file-lines text-2xl text-[#00158a]"></i>
                  <div>
                    <span class="block text-xs font-bold text-slate-900">Trade License</span>
                    <span class="block text-[10px] text-slate-500">Valid commercial transport operation license(PDF/JPG)</span>
                  </div>
                  <label class="px-4 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 rounded-[3px] cursor-pointer shadow-2xs">
                    <span id="doc-name-1">Browse File</span>
                    <input type="file" class="hidden doc-file-input" data-doc-target="doc-name-1" />
                  </label>
                </div>

                <!-- Doc 2: Official Stamp -->
                <div class="border border-slate-200 rounded-[3px] p-4 text-center space-y-2 bg-white flex flex-col items-center justify-between">
                  <i class="fa-solid fa-stamp text-2xl text-[#00158a]"></i>
                  <div>
                    <span class="block text-xs font-bold text-slate-900">Official Stamp</span>
                    <span class="block text-[10px] text-slate-500">Clear scan of the organization's official rubber stamp(PNG)</span>
                  </div>
                  <label class="px-4 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 rounded-[3px] cursor-pointer shadow-2xs">
                    <span id="doc-name-2">Browse File</span>
                    <input type="file" class="hidden doc-file-input" data-doc-target="doc-name-2" />
                  </label>
                </div>
              </div>

              <!-- Doc 3: Digital Signature -->
              <div class="border border-slate-200 rounded-[3px] p-4 text-center space-y-2 bg-[#f8fafc] flex flex-col items-center justify-between">
                <i class="fa-solid fa-signature text-2xl text-[#00158a]"></i>
                <div>
                  <span class="block text-xs font-bold text-slate-900">Digital Signature</span>
                  <span class="block text-[10px] text-slate-500">Signature of the authorized representative mentioned in step 2</span>
                </div>
                <label class="px-4 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 rounded-[3px] cursor-pointer shadow-2xs">
                  <span id="doc-name-3">Browse File</span>
                  <input type="file" class="hidden doc-file-input" data-doc-target="doc-name-3" />
                </label>
              </div>

              <!-- Amber Note Box -->
              <div class="bg-amber-50 border border-amber-300/80 text-amber-900 text-[11px] p-3 rounded-[3px] leading-relaxed">
                <strong>Note:</strong> Uploaded documents will be reviewed by the ETEF Executive Board. Falsified documents will lead to immediate rejection and reporting to the Ethiopian Ministry of Transport and Logistics.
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

              <div class="bg-slate-50 p-4 rounded-[3px] border border-slate-200 text-xs space-y-2.5">
                <div class="flex justify-between border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500">Organization:</span>
                  <span id="rev-org-val" class="font-bold text-slate-900">Lion City Bus Service PLC</span>
                </div>
                <div class="flex justify-between border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500">Commercial Reg No:</span>
                  <span id="rev-reg-val" class="font-bold text-slate-900">MT/00234/2025</span>
                </div>
                <div class="flex justify-between border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500">Region & Sector:</span>
                  <span id="rev-sec-val" class="font-bold text-slate-900">Addis Ababa • Passenger Transit</span>
                </div>
                <div class="flex justify-between border-b border-slate-200 pb-1.5">
                  <span class="text-slate-500">Representative:</span>
                  <span id="rev-rep-val" class="font-bold text-slate-900">Ato Kebede Tadesse</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-500">Contact:</span>
                  <span id="rev-con-val" class="font-bold text-slate-900">kebede.t@lionbus.et • +251911456789</span>
                </div>
              </div>

              <div class="flex items-start gap-2.5 p-3 rounded-[3px] bg-blue-50/70 border border-blue-200 text-[11px] text-slate-700">
                <input type="checkbox" id="apex-legal-decl-check" checked class="mt-0.5 rounded-[3px] text-[#00158a] cursor-pointer" />
                <label for="apex-legal-decl-check" class="cursor-pointer font-medium leading-relaxed">
                  ${isAm 
                    ? "የቀረቡት ሁሉም ዝርዝሮች እና ሰነዶች ትክክክለኛና በሕግ የተመዘገበውን የትራንስፖርት ድርጅት የሚወክሉ መሆናቸውን በይፋ አረጋግጣለሁ።" 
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
              <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl mx-auto shadow-sm">
                <i class="fa-solid fa-shield-check"></i>
              </div>
              <div>
                <h3 class="text-lg font-bold text-slate-900 mb-1">
                  ${isAm ? "ማመልከቻዎ ለኢትራአፌ ቦርድ ተልኳል!" : "Application Dispatched to Executive Board"}
                </h3>
                <p class="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  ${isAm 
                    ? "ማመልከቻዎ በተሳካ ሁኔታ ተመዝግቧል። የኢትራአፌ ስራ አስፈፃሚ ቦርድ ሰነዶችዎን መርምሮ በ3 የስራ ቀናት ውስጥ ምላሽ ይሰጣል።" 
                    : "Your membership dossier has been successfully queued for statutory vetting. The Executive Board will review credentials within 3 business days."}
                </p>
              </div>

              <div class="inline-block bg-slate-100 px-4 py-2 rounded-[3px] text-xs font-mono font-bold text-slate-800 border border-slate-200">
                REF: <span id="apex-ref-code">ETEF-APP-2026-8942</span>
              </div>

              <div class="flex items-center justify-center gap-3 pt-3">
                <a href="/signin" class="px-6 py-2.5 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs rounded-[3px] shadow-xs no-underline transition inline-block">
                  ${isAm ? "ወደ አባልነት ዳሽቦርድ ሂድ" : "Go to Member Dashboard"}
                </a>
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
  let modalEl = document.getElementById("join-apex-modal");
  if (!modalEl) {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = renderJoinApexModalHtml();
    document.body.appendChild(wrapper.firstElementChild!);
    modalEl = document.getElementById("join-apex-modal");
    bindJoinApexWizardEvents();
  } else if (modalEl.parentElement !== document.body) {
    document.body.appendChild(modalEl);
  }

  if (modalEl) {
    apexWizardCompleted = false;
    modalEl.classList.remove("hidden");
    modalEl.classList.add("flex");
    releaseApexLock?.();
    releaseApexLock = acquireModalLock(modalEl);
  }
}

function forceCloseJoinApexModal(): void {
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

export function bindJoinApexWizardEvents(): void {
  const modalEl = document.getElementById("join-apex-modal");
  if (!modalEl || (modalEl as any)._eventsBound) return;
  (modalEl as any)._eventsBound = true;

  // Close triggers ONLY via explicit Close buttons (backdrop clicks do not close)
  modalEl.querySelectorAll(".apex-cancel-btn, #close-apex-modal-btn").forEach((btn) => {
    btn.addEventListener("click", () => closeJoinApexModal());
  });

  modalEl.addEventListener("click", (e) => {
    if (e.target === modalEl) {
      const isAm = getCurrentLang() === "አማ";
      showFlashToast(
        isAm ? "መስኮቱን ለመዝጋት የመዝጊያ አዝራሩን (×) ይጠቀሙ።" : "Please use the Close button (×) inside the modal.",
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

  function setStep(step: number) {
    [pane1, pane2, pane3, pane4, paneSuccess].forEach((p) => p?.classList.add("hidden"));

    // Reset badges
    if (badge1) { badge1.className = "w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors"; badge1.innerHTML = "1"; }
    if (badge2) { badge2.className = "w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors"; badge2.innerHTML = "2"; }
    if (badge3) { badge3.className = "w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors"; badge3.innerHTML = "3"; }
    if (badge4) { badge4.className = "w-7 h-7 rounded-full bg-slate-200 text-slate-600 text-xs font-bold flex items-center justify-center transition-colors"; badge4.innerHTML = "4"; }

    [lbl1, lbl2, lbl3, lbl4].forEach((lbl) => {
      if (lbl) { lbl.className = "text-[10px] font-semibold text-slate-400 transition-colors"; }
    });

    if (step === 1) {
      pane1?.classList.remove("hidden");
      if (badge1) { badge1.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; badge1.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>'; }
      if (lbl1) { lbl1.className = "text-[10px] font-bold text-[#00158a] transition-colors"; }
    } else if (step === 2) {
      pane2?.classList.remove("hidden");
      if (badge1) { badge1.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; badge1.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>'; }
      if (badge2) { badge2.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; badge2.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>'; }
      if (lbl1) lbl1.className = "text-[10px] font-bold text-[#00158a] transition-colors";
      if (lbl2) lbl2.className = "text-[10px] font-bold text-[#00158a] transition-colors";
    } else if (step === 3) {
      pane3?.classList.remove("hidden");
      [badge1, badge2, badge3].forEach((b) => {
        if (b) { b.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; b.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>'; }
      });
      [lbl1, lbl2, lbl3].forEach((l) => { if (l) l.className = "text-[10px] font-bold text-[#00158a] transition-colors"; });
    } else if (step === 4) {
      pane4?.classList.remove("hidden");
      [badge1, badge2, badge3, badge4].forEach((b) => {
        if (b) { b.className = "w-7 h-7 rounded-full bg-[#00158a] text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; b.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>'; }
      });
      [lbl1, lbl2, lbl3, lbl4].forEach((l) => { if (l) l.className = "text-[10px] font-bold text-[#00158a] transition-colors"; });
    } else if (step === 5) {
      paneSuccess?.classList.remove("hidden");
      [badge1, badge2, badge3, badge4].forEach((b) => {
        if (b) { b.className = "w-7 h-7 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shadow-xs transition-colors"; b.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>'; }
      });
    }
  }

  // Next and Back navigation
  const wizardForm = document.getElementById("apex-wizard-form");
  const isAmNow = getCurrentLang() === "አማ";

  document.getElementById("apex-btn-to-2")?.addEventListener("click", () => {
    if (wizardForm) {
      const ok = validateFormRules(
        wizardForm,
        [
          { selector: "#wiz-org-name-in", label: "Organization Name", labelAm: "የድርጅት ስም", required: true, minLength: 2 },
          { selector: "#wiz-reg-no-in", label: "Registration Number", labelAm: "የምዝገባ ቁጥር", required: true, minLength: 2 },
        ],
        isAmNow
      );
      if (!ok) return;
    }
    setStep(2);
  });

  document.getElementById("apex-btn-back-to-1")?.addEventListener("click", () => setStep(1));

  document.getElementById("apex-btn-to-3")?.addEventListener("click", () => {
    if (wizardForm) {
      const ok = validateFormRules(
        wizardForm,
        [
          { selector: "#wiz-rep-name-in", label: "Representative Name", labelAm: "የተወካይ ስም", required: true, minLength: 2 },
          { selector: "#wiz-email-in", label: "Official Email", labelAm: "ኢሜይል", required: true, type: "email" },
          { selector: "#wiz-phone-in", label: "Phone Number", labelAm: "ስልክ ቁጥር", required: true, type: "phone" },
          { selector: "#wiz-address-in", label: "Physical Office Address", labelAm: "የቢሮ አድራሻ", required: true, minLength: 5 },
        ],
        isAmNow
      );
      if (!ok) return;
    }
    setStep(3);
  });

  document.getElementById("apex-btn-back-to-2")?.addEventListener("click", () => setStep(2));

  document.getElementById("apex-btn-to-4")?.addEventListener("click", () => {
    // Populate review summary
    const org = (document.getElementById("wiz-org-name-in") as HTMLInputElement)?.value || "Lion City Bus Service PLC";
    const reg = (document.getElementById("wiz-reg-no-in") as HTMLInputElement)?.value || "MT/00234/2025";
    const regn = (document.getElementById("wiz-region-in") as HTMLSelectElement)?.value || "Addis Ababa";
    const sec = (document.getElementById("wiz-sector-in") as HTMLSelectElement)?.value || "Passenger Transit";
    const rep = (document.getElementById("wiz-rep-name-in") as HTMLInputElement)?.value || "Ato Kebede Tadesse";
    const email = (document.getElementById("wiz-email-in") as HTMLInputElement)?.value || "kebede.t@lionbus.et";
    const phone = (document.getElementById("wiz-phone-in") as HTMLInputElement)?.value || "+251911456789";

    const elOrg = document.getElementById("rev-org-val");
    const elReg = document.getElementById("rev-reg-val");
    const elSec = document.getElementById("rev-sec-val");
    const elRep = document.getElementById("rev-rep-val");
    const elCon = document.getElementById("rev-con-val");

    if (elOrg) elOrg.textContent = org;
    if (elReg) elReg.textContent = reg;
    if (elSec) elSec.textContent = `${regn} • ${sec}`;
    if (elRep) elRep.textContent = rep;
    if (elCon) elCon.textContent = `${email} • ${phone}`;

    setStep(4);
  });

  document.getElementById("apex-btn-back-to-3")?.addEventListener("click", () => setStep(3));

  // File upload simulated feedback
  modalEl.querySelectorAll(".doc-file-input").forEach((inp) => {
    inp.addEventListener("change", (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      const targetId = (e.target as HTMLElement).getAttribute("data-doc-target");
      if (file && targetId) {
        const targetEl = document.getElementById(targetId);
        if (targetEl) targetEl.textContent = `${file.name} (Uploaded)`;
      }
    });
  });

  // Final Submit
  document.getElementById("apex-btn-submit-final")?.addEventListener("click", () => {
    const chk = document.getElementById("apex-legal-decl-check") as HTMLInputElement;
    if (chk && !chk.checked) {
      showFlashToast(
        getCurrentLang() === "አማ"
          ? "ማመልከቻውን ከማስገባትዎ በፊት እባክዎ ሕጋዊ ማረጋገጫውን ይምረጡ።"
          : "Please confirm the legal declaration before submitting.",
        "error"
      );
      chk.focus();
      return;
    }

    const btn = document.getElementById("apex-btn-submit-final") as HTMLButtonElement;
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
    }

    setTimeout(() => {
      const refCode = "ETEF-APP-2026-" + Math.floor(1000 + Math.random() * 9000);
      const codeEl = document.getElementById("apex-ref-code");
      if (codeEl) codeEl.textContent = refCode;

      try {
        const pendingApps = JSON.parse(localStorage.getItem("etef_pending_applications") || "[]");
        pendingApps.push({
          ref: refCode,
          org: (document.getElementById("wiz-org-name-in") as HTMLInputElement)?.value || "Sector",
          date: new Date().toLocaleDateString(),
          status: "Under Board Review"
        });
        localStorage.setItem("etef_pending_applications", JSON.stringify(pendingApps));
      } catch (e) {
        // LocalStorage fallback
      }

      setStep(5);
      apexWizardCompleted = true;
      showFlashToast(
        getCurrentLang() === "አማ" ? "ማመልከቻዎ በተሳካ ሁኔታ ተልኳል።" : "Membership application submitted cleanly.",
        "success"
      );
    }, 700);
  });
}
