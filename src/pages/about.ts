import { renderNavbar, renderFooter, renderMobileToc } from "../layout";
import type { Lang } from "../i18n";

export function renderAbout(lang: Lang): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("/about", lang)}

    <main class="figma-about font-sans bg-white pb-16">
      <!-- 1. HERO SECTION (Figma exact: about_hero_fleet.jpg daytime convoy + transparent blue polygon card + lavender lower strip + 4 stat cards) -->
      <section class="relative h-[210px] sm:h-[380px] lg:h-[400px] flex items-end overflow-hidden bg-slate-900">
        <!-- Mountain Winding Transit Highway Convoy Background Image (Figma exact: about_hero_fleet.jpg) -->
        <img 
          src="/images/about_hero_fleet.jpg" 
          alt="Ethiopian Transit Highway Convoy" 
          class="absolute inset-0 w-full h-full object-cover object-[center_78%] filter brightness-[1.02]" 
        />

        <!-- Horizontal light-lavender translucent accent strip below dark blue card (Figma exact) -->
        <div class="absolute left-0 bottom-0 w-[50%] md:w-[44%] lg:w-[41%] h-6 sm:h-7 bg-[#8ea4d4]/70 backdrop-blur-xs z-10 pointer-events-none hidden sm:block"></div>

        <!-- Hero Content Wrapper aligned flush with max-w-7xl container (matching user uploaded image) -->
        <div class="relative z-20 w-full pb-2.5 sm:pb-7 pointer-events-auto">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div class="relative w-full max-w-[560px] lg:max-w-[620px] h-[186px] text-white flex flex-col justify-between py-5 pr-12 sm:pr-20">
              <!-- Left Blue Translucent Chamfered Background extending from viewport left edge to right chamfer -->
              <div class="absolute inset-y-0 bg-[#00158a]/45 backdrop-blur-[1px] border-t border-r border-white/20 shadow-xl pointer-events-none"
                   style="left: -100vw; right: 0; clip-path: polygon(0 0, calc(100% - 90px) 0, 100% 50%, 100% 100%, 0 100%);"></div>

              <!-- Top Content -->
              <div class="relative z-10">
                <span class="inline-block text-[9.5px] sm:text-xs font-medium uppercase tracking-wider text-white/90 mb-0.5 sm:mb-1">
                  ${isAm ? "እኛ ማን ነን?" : "Who We Are?"}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${isAm ? "ስለ ኢትራአፌ" : "About ETEF"}
                </h1>
              </div>
              
              <!-- Social Media Icons Row (Figma exact: Telegram, Facebook, X, LinkedIn) -->
              <div class="relative z-10 flex items-center gap-4 text-white text-xs sm:text-base pb-0.5 sm:pb-1">
                <a href="https://t.me" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Telegram"><i class="fa-brands fa-telegram"></i></a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
                <a href="https://x.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="X Twitter"><i class="fa-brands fa-x-twitter"></i></a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
              </div>
            </div>
          </div>
        </div>

        <!-- 4 Stat Cards Overlapping Bottom Right of Hero (Desktop lg+ only so mobile hero stays completely unobstructed) -->
        <div class="hidden lg:block absolute inset-x-0 bottom-0 z-20 pointer-events-auto">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex justify-end pb-0">
            <div class="grid grid-cols-4 gap-3 w-auto -mb-7 relative z-30">
            <!-- Stat 1: 6,652+ -->
            <div class="bg-white rounded-[7px] shadow-2xl border border-slate-200/90 overflow-hidden flex flex-col justify-between text-center min-w-[125px] sm:min-w-[145px] lg:min-w-[155px]">
              <div class="p-3.5 sm:p-4 flex flex-col items-center justify-center">
                <div class="text-[#00158a] text-2xl mb-1.5 flex items-center justify-center">
                  <i class="fa-solid fa-users"></i>
                </div>
                <div class="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight leading-none">6,652+</div>
              </div>
              <div class="bg-[#f1f5f9] border-t border-slate-200/80 py-2 px-1.5">
                <div class="text-[9px] sm:text-[9.5px] font-semibold text-slate-700 uppercase tracking-wider">${isAm ? "የመሠረቱ አባላት" : "FOUNDATION MEMBERS"}</div>
              </div>
            </div>

            <!-- Stat 2: 17+ -->
            <div class="bg-white rounded-[7px] shadow-2xl border border-slate-200/90 overflow-hidden flex flex-col justify-between text-center min-w-[125px] sm:min-w-[145px] lg:min-w-[155px]">
              <div class="p-3.5 sm:p-4 flex flex-col items-center justify-center">
                <div class="text-[#00158a] text-2xl mb-1.5 flex items-center justify-center">
                  <i class="fa-solid fa-sitemap"></i>
                </div>
                <div class="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight leading-none">17+</div>
              </div>
              <div class="bg-[#f1f5f9] border-t border-slate-200/80 py-2 px-1.5">
                <div class="text-[9px] sm:text-[9.5px] font-semibold text-slate-700 uppercase tracking-wider">${isAm ? "የአሠሪ ማኅበራት" : "EMPLOYERS' ASSOCIATIONS"}</div>
              </div>
            </div>

            <!-- Stat 3: May 12,2018 -->
            <div class="bg-white rounded-[7px] shadow-2xl border border-slate-200/90 overflow-hidden flex flex-col justify-between text-center min-w-[125px] sm:min-w-[145px] lg:min-w-[155px]">
              <div class="p-3.5 sm:p-4 flex flex-col items-center justify-center">
                <div class="text-[#00158a] text-2xl mb-1.5 flex items-center justify-center">
                  <i class="fa-solid fa-certificate"></i>
                </div>
                <div class="text-sm sm:text-base font-bold text-slate-800 tracking-tight leading-none">May 12,2018</div>
              </div>
              <div class="bg-[#f1f5f9] border-t border-slate-200/80 py-1.5 px-1.5">
                <div class="text-[8.5px] font-semibold text-slate-700 uppercase tracking-tight leading-tight">${isAm ? "ግንቦት 4፣ 2010 እውቅና" : "GINBOT 4, 2010 E.C.<br/>CERTIFIED"}</div>
              </div>
            </div>

            <!-- Stat 4: 39+ -->
            <div class="bg-white rounded-[7px] shadow-2xl border border-slate-200/90 overflow-hidden flex flex-col justify-between text-center min-w-[125px] sm:min-w-[145px] lg:min-w-[155px]">
              <div class="p-3.5 sm:p-4 flex flex-col items-center justify-center">
                <div class="text-[#00158a] text-2xl mb-1.5 flex items-center justify-center">
                  <i class="fa-solid fa-truck"></i>
                </div>
                <div class="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight leading-none">39+</div>
              </div>
              <div class="bg-[#f1f5f9] border-t border-slate-200/80 py-2 px-1.5">
                <div class="text-[9px] sm:text-[9.5px] font-semibold text-slate-700 uppercase tracking-wider">${isAm ? "የደረቅ ጭነት ማኅበራት" : "FOUNDING CARGO UNION"}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Compact Mobile/Tablet Stat Cards Strip (below hero so hero image & card remain unobstructed) -->
      <div class="lg:hidden max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-2">
        <div class="grid grid-cols-4 gap-2 sm:gap-3">
          <div class="bg-white rounded-[6px] shadow-xs border border-slate-200/90 p-2 text-center">
            <i class="fa-solid fa-users text-[#00158a] text-sm sm:text-lg mb-0.5 block"></i>
            <div class="text-xs sm:text-base font-bold text-slate-800 leading-tight">6,652+</div>
            <div class="text-[8px] sm:text-[9px] font-semibold text-slate-600 uppercase leading-tight mt-0.5">${isAm ? "አባላት" : "Members"}</div>
          </div>
          <div class="bg-white rounded-[6px] shadow-xs border border-slate-200/90 p-2 text-center">
            <i class="fa-solid fa-sitemap text-[#00158a] text-sm sm:text-lg mb-0.5 block"></i>
            <div class="text-xs sm:text-base font-bold text-slate-800 leading-tight">17+</div>
            <div class="text-[8px] sm:text-[9px] font-semibold text-slate-600 uppercase leading-tight mt-0.5">${isAm ? "ማኅበራት" : "Associations"}</div>
          </div>
          <div class="bg-white rounded-[6px] shadow-xs border border-slate-200/90 p-2 text-center">
            <i class="fa-solid fa-certificate text-[#00158a] text-sm sm:text-lg mb-0.5 block"></i>
            <div class="text-[10px] sm:text-sm font-bold text-slate-800 leading-tight">${isAm ? "2010 ዓ.ም" : "May 2018"}</div>
            <div class="text-[8px] sm:text-[9px] font-semibold text-slate-600 uppercase leading-tight mt-0.5">${isAm ? "ምሥረታ" : "Certified"}</div>
          </div>
          <div class="bg-white rounded-[6px] shadow-xs border border-slate-200/90 p-2 text-center">
            <i class="fa-solid fa-truck text-[#00158a] text-sm sm:text-lg mb-0.5 block"></i>
            <div class="text-xs sm:text-base font-bold text-slate-800 leading-tight">39+</div>
            <div class="text-[8px] sm:text-[9px] font-semibold text-slate-600 uppercase leading-tight mt-0.5">${isAm ? "መስራቾች" : "Founders"}</div>
          </div>
        </div>
      </div>

      <!-- 2. TWO-COLUMN LAYOUT (Left Sticky Sidebar + Right Rich Content) -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-20 pb-16">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- MOBILE TABLE OF CONTENTS (Condensed button matching ILO mobile template) -->
          ${renderMobileToc(lang, [
            { href: "#history", label: isAm ? "የኢትራአፌ ታሪክ" : "ETEF History" },
            { href: "#mission", label: isAm ? "ተልዕኮ፣ ራዕይና ግብ" : "ETEF Mission, Vision, Goal" },
            { href: "#tripartism", label: isAm ? "የሶስትዮሽ ግንኙነትና አጋርነት" : "ETEF Tripartism & Partnership" },
            { href: "#directors", label: isAm ? "የዳይሬክተሮች ቦርድ" : "ETEF Board Directorates" },
            { href: "#management", label: isAm ? "የሥራ አመራር" : "ETEF Management" },
            { href: "#work-with-us", label: isAm ? "ከእኛ ጋር ይስሩ" : "Working With US" },
          ])}

          <!-- LEFT STICKY SIDEBAR (Desktop only; Figma: 6 Menu Cards with Downward Arrows) -->
          <aside class="hidden lg:block lg:col-span-3 space-y-2 sticky top-20 z-30">
            <a href="#history" class="w-full flex items-center justify-between px-4 py-3 bg-[#f8f9fa] hover:bg-blue-50/90 rounded-[4px] text-xs font-bold text-slate-900 hover:text-[#00158a] shadow-2xs transition no-underline border border-transparent hover:border-blue-100">
              <span>${isAm ? "የኢትራአፌ ታሪክ" : "ETEF History"}</span>
              <span class="text-slate-800 font-bold text-xs">↓</span>
            </a>
            <a href="#mission" class="w-full flex items-center justify-between px-4 py-3 bg-[#f8f9fa] hover:bg-blue-50/90 rounded-[4px] text-xs font-bold text-slate-900 hover:text-[#00158a] shadow-2xs transition no-underline border border-transparent hover:border-blue-100">
              <span>${isAm ? "ተልዕኮ፣ ራዕይና ግብ" : "ETEF Mission, Vision, Goal"}</span>
              <span class="text-slate-800 font-bold text-xs">↓</span>
            </a>
            <a href="#tripartism" class="w-full flex items-center justify-between px-4 py-3 bg-[#f8f9fa] hover:bg-blue-50/90 rounded-[4px] text-xs font-bold text-slate-900 hover:text-[#00158a] shadow-2xs transition no-underline border border-transparent hover:border-blue-100">
              <span>${isAm ? "የሶስትዮሽ ግንኙነትና አጋርነት" : "ETEF Tripartism & Partnership"}</span>
              <span class="text-slate-800 font-bold text-xs">↓</span>
            </a>
            <a href="#directors" class="w-full flex items-center justify-between px-4 py-3 bg-[#f8f9fa] hover:bg-blue-50/90 rounded-[4px] text-xs font-bold text-slate-900 hover:text-[#00158a] shadow-2xs transition no-underline border border-transparent hover:border-blue-100">
              <span>${isAm ? "የዳይሬክተሮች ቦርድ" : "ETEF Board Directorates"}</span>
              <span class="text-slate-800 font-bold text-xs">↓</span>
            </a>
            <a href="#management" class="w-full flex items-center justify-between px-4 py-3 bg-[#f8f9fa] hover:bg-blue-50/90 rounded-[4px] text-xs font-bold text-slate-900 hover:text-[#00158a] shadow-2xs transition no-underline border border-transparent hover:border-blue-100">
              <span>${isAm ? "የሥራ አመራር" : "ETEF Management"}</span>
              <span class="text-slate-800 font-bold text-xs">↓</span>
            </a>
            <a href="#work-with-us" class="w-full flex items-center justify-between px-4 py-3 bg-[#f8f9fa] hover:bg-blue-50/90 rounded-[4px] text-xs font-bold text-slate-900 hover:text-[#00158a] shadow-2xs transition no-underline border border-transparent hover:border-blue-100">
              <span>${isAm ? "ከእኛ ጋር ይስሩ" : "Working With US"}</span>
              <span class="text-slate-800 font-bold text-xs">↓</span>
            </a>
          </aside>

          <!-- RIGHT MAIN CONTENT AREA -->
          <div class="lg:col-span-9 space-y-14">
            <!-- SECTION 1: HISTORICAL BACKGROUND & LEGAL FOUNDATION (Figma Screenshot 1 & 2) -->
            <section id="history" class="scroll-mt-24 space-y-6">
              <div>
                <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
                  ${isAm ? "ታሪካዊ ዳራ እና ሕጋዊ መሠረት" : "HISTORICAL BACKGROUND & LEGAL FOUNDATION"}
                </span>
                <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  ${isAm ? "የኢትራአፌ አመሠራረትና ተቋማዊ እድገት" : "The Foundation and Institutional Evolution of ETEF"}
                </h2>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                <!-- Text Narrative on Left -->
                <div class="md:col-span-7 space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                  <p>
                    <strong>Background:</strong> Recognizing the need to move beyond operating individually, transporters initiated efforts to establish an organization by forming an organizing committee in 1993 E.C. Through their sustained efforts to secure government recognition, identify operational bottlenecks, and ensure their voices were heard, 39 associations founded the "Dry Cargo Associations Union" in Hidar 2009 E.C. (November 2016).
                  </p>
                  <p>
                    <strong>Establishment:</strong> The Ethiopian Transport Employers' Federation was formally established by uniting 17 employers' associations—representing over 6,652 individual members—under the constitutional right to organize enshrined in Article 31 of the FDRE Constitution, the Labor Proclamation No. 1156/2012, and international conventions ratified by Ethiopia pursuant to Article 9, Sub-article 9.4.
                  </p>
                  <p>
                    On May 12, 2018 (Ginbot 4, 2010 E.C.), the Federation received its official certificate of legal recognition from the former Ministry of Labor and Social Affairs, solidifying its role as the national employer voice.
                  </p>
                </div>

                <!-- Building Photo on Right (Figma Exact Screenshot 1: B2C Sheger building) -->
                <div class="md:col-span-5 h-full flex flex-col">
                  <div class="rounded-[10px] overflow-hidden shadow-sm border border-slate-200 flex-1 min-h-[260px] sm:min-h-[290px]">
                    <img src="/images/b2c_sheger_building.png" alt="ETEF Headquarters - B2C Sheger Building" class="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 2: VISION, MISSION & STRATEGIC GOAL + REFERENCE DOCUMENTS (Figma Screenshot 3: Deep blue container) -->
            <section id="mission" class="scroll-mt-24 bg-[#00158a] rounded-[10px] p-6 sm:p-8 space-y-8 text-white shadow-xl relative overflow-hidden">
              <!-- Elevated Large White Card -->
              <div class="bg-white text-slate-900 rounded-[10px] p-6 sm:p-8 shadow-md space-y-6">
                <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  ${isAm ? "ራዕይ፣ ተልዕኮና ስልታዊ ግብ" : "Vision, Mission & Strategic Goal"}
                </h2>

                <!-- 3 Pillar Cards in a Row -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <!-- Our Vision -->
                  <div class="bg-[#eef5fd] p-5 sm:p-6 rounded-[7px] border border-blue-100/70 flex flex-col justify-between gap-4">
                    <div class="space-y-3">
                      <div class="flex items-center gap-2.5 font-bold text-slate-900 text-sm">
                        <div class="w-7 h-7 rounded-full bg-white border border-[#00158a]/30 flex items-center justify-center text-[#00158a] text-xs shadow-2xs">
                          <i class="fa-solid fa-eye"></i>
                        </div>
                        <span>${isAm ? "ራዕያችን" : "Our Vision"}</span>
                      </div>
                      <p class="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                        "To become a strong and influential representative within Ethiopia's transport sector."
                      </p>
                    </div>
                  </div>

                  <!-- Our Mission -->
                  <div class="bg-[#eef5fd] p-5 sm:p-6 rounded-[7px] border border-blue-100/70 flex flex-col justify-between gap-4">
                    <div class="space-y-3">
                      <div class="flex items-center gap-2.5 font-bold text-slate-900 text-sm">
                        <div class="w-7 h-7 rounded-full bg-[#00158a] text-white flex items-center justify-center text-xs shadow-2xs">
                          <i class="fa-solid fa-bullseye"></i>
                        </div>
                        <span>${isAm ? "ተልዕኳችን" : "Our Mission"}</span>
                      </div>
                      <p class="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                        "To ensure industrial peace and the effectiveness and efficiency of operations, the Ethiopian Transport Employers' Federation works to safeguard the legal, economic, and other rights of its members."
                      </p>
                    </div>
                  </div>

                  <!-- Strategic Goal -->
                  <div class="bg-[#eef5fd] p-5 sm:p-6 rounded-[7px] border border-blue-100/70 flex flex-col justify-between gap-4">
                    <div class="space-y-3">
                      <div class="flex items-center gap-2.5 font-bold text-slate-900 text-sm">
                        <div class="w-7 h-7 rounded-full bg-white border border-[#00158a]/30 flex items-center justify-center text-[#00158a] text-xs shadow-2xs">
                          <i class="fa-solid fa-flag"></i>
                        </div>
                        <span>${isAm ? "ስልታዊ ግብ" : "Strategic Goal"}</span>
                      </div>
                      <p class="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                        "Beyond advocating for the rights and interests of its members, to leave a lasting mark and play a significant role in the country's economic, social, political, and historical development."
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Our Values (Centered Badge + 6 Value Cards) -->
                <div class="pt-2 space-y-4">
                  <div class="text-center">
                    <span class="inline-block bg-[#f1f5f9] text-slate-800 text-xs font-bold px-4 py-1.5 rounded-[4px]">
                      ${isAm ? "እሴቶቻችን" : "Our Values"}
                    </span>
                  </div>

                  <!-- 6 Values in Horizontal Grid -->
                  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    <div class="bg-[#edf5fe] p-3 rounded-[4px] text-center border border-blue-100/60">
                      <span class="block font-bold text-slate-900 text-xs sm:text-sm">Integrity</span>
                      <span class="block text-[10px] text-slate-500 font-medium mt-0.5">Ethical Transparency</span>
                    </div>
                    <div class="bg-[#edf5fe] p-3 rounded-[4px] text-center border border-blue-100/60">
                      <span class="block font-bold text-slate-900 text-xs sm:text-sm">Respect</span>
                      <span class="block text-[10px] text-slate-500 font-medium mt-0.5">Mutual Regard</span>
                    </div>
                    <div class="bg-[#edf5fe] p-3 rounded-[4px] text-center border border-blue-100/60">
                      <span class="block font-bold text-slate-900 text-xs sm:text-sm">Diligence</span>
                      <span class="block text-[10px] text-slate-500 font-medium mt-0.5">Commitment to Service</span>
                    </div>
                    <div class="bg-[#edf5fe] p-3 rounded-[4px] text-center border border-blue-100/60">
                      <span class="block font-bold text-slate-900 text-xs sm:text-sm">Loyalty</span>
                      <span class="block text-[10px] text-slate-500 font-medium mt-0.5">Fidelity to Members</span>
                    </div>
                    <div class="bg-[#edf5fe] p-3 rounded-[4px] text-center border border-blue-100/60">
                      <span class="block font-bold text-slate-900 text-xs sm:text-sm">Teamwork</span>
                      <span class="block text-[10px] text-slate-500 font-medium mt-0.5">Cohesive Action</span>
                    </div>
                    <div class="bg-[#edf5fe] p-3 rounded-[4px] text-center border border-blue-100/60">
                      <span class="block font-bold text-slate-900 text-xs sm:text-sm">Industrial Peace</span>
                      <span class="block text-[10px] text-slate-500 font-medium mt-0.5">Harmonious Growth</span>
                    </div>
                  </div>

                  <!-- 3 Action Chevron Link Cards -->
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <a href="#history" class="bg-white p-3.5 rounded-[4px] border border-slate-200/90 shadow-2xs flex items-center justify-between text-xs font-bold text-slate-800 hover:border-[#00158a] transition no-underline">
                      <span>Influential Sector Voice</span>
                      <span class="text-slate-400 font-bold">&gt;</span>
                    </a>
                    <a href="#mission" class="bg-white p-3.5 rounded-[4px] border border-slate-200/90 shadow-2xs flex items-center justify-between text-xs font-bold text-slate-800 hover:border-[#00158a] transition no-underline">
                      <span>Industrial Peace &amp; Member Right</span>
                      <span class="text-slate-400 font-bold">&gt;</span>
                    </a>
                    <a href="#history" class="bg-white p-3.5 rounded-[4px] border border-slate-200/90 shadow-2xs flex items-center justify-between text-xs font-bold text-slate-800 hover:border-[#00158a] transition no-underline">
                      <span>National Impact &amp; Historical Legacy</span>
                      <span class="text-slate-400 font-bold">&gt;</span>
                    </a>
                  </div>
                </div>
              </div>

              <!-- Reference Documents (Screenshot 3 & 4: 4 chamfered polygon tabs) -->
              <div class="space-y-4 pt-2">
                <h3 class="text-lg sm:text-xl font-bold text-white tracking-wide">
                  ${isAm ? "ማጣቀሻ ሰነዶችና ሕጎች" : "Reference Documents"}
                </h3>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm font-bold text-slate-900">
                  <div class="bg-[#8494a8] hover:bg-white text-slate-900 py-3.5 px-3 shadow-sm text-center font-bold transition flex items-center justify-center min-h-[50px] cursor-pointer" style="clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%);">
                    FDRE Constitution Article 31
                  </div>
                  <div class="bg-[#8494a8] hover:bg-white text-slate-900 py-3.5 px-3 shadow-sm text-center font-bold transition flex items-center justify-center min-h-[50px] cursor-pointer" style="clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%);">
                    Labor Proclamation No. 1156/2012
                  </div>
                  <div class="bg-[#8494a8] hover:bg-white text-slate-900 py-3.5 px-3 shadow-sm text-center font-bold transition flex items-center justify-center min-h-[50px] cursor-pointer" style="clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%);">
                    Constitution Article 9, Sub-Art. 9.4
                  </div>
                  <div class="bg-[#8494a8] hover:bg-white text-slate-900 py-3.5 px-3 shadow-sm text-center font-bold transition flex items-center justify-center min-h-[50px] cursor-pointer" style="clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%);">
                    Official Legal Recognition May 12, 2018
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 3: TRI-PARTISM & PARTNERSHIPS (Figma Screenshot 4: Side-by-side) -->
            <section id="tripartism" class="scroll-mt-24 space-y-6">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <!-- Tri-Partism -->
                <div class="space-y-3">
                  <h3 class="text-xl font-bold text-slate-900">${isAm ? "የሶስትዮሽ ግንኙነት" : "Tri-Partism"}</h3>
                  <div class="rounded-[10px] overflow-hidden border border-slate-200/90 shadow-sm bg-white flex flex-col justify-between">
                    <img src="/images/passenger_transit.jpg" alt="Tri-Partism" class="w-full h-52 sm:h-60 object-cover" />
                    <div class="p-5 sm:p-6 bg-white space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 class="text-base sm:text-lg font-bold text-slate-900 mb-2 leading-snug">
                          ${isAm ? "ብሔራዊ የሶስትዮሽ ማኅበራዊ ውይይትና የጋራ ስምምነት" : "National Tripartite Social Dialogue & Collective Agreements"}
                        </h4>
                        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal mb-4">
                          ${isAm 
                            ? "ኢትራአፌ በትራንስፖርት ዘርፉ አሠሪዎችን በመወከል ከሥራና ክህሎት ሚኒስቴር እና ከኢሠማኮ ጋር በመሆን የኢንዱስትሪ ሰላምን፣ የጋራ ድርድር ስምምነቶችንና የአሽከርካሪዎችን የሙያ ደህንነት ደረጃዎች በሶስትዮሽ ማዕቀፍ ያስከብራል።"
                            : "ETEF serves as the designated national transport employers' representative, partnering with the Ministry of Labor & Skills and CETU to advance industrial peace, bipartite collective bargaining agreements, and occupational transit safety standards."}
                        </p>
                      </div>
                      <div class="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                        <span class="px-2.5 py-1 rounded bg-blue-50 text-blue-700 font-semibold text-[11px]">
                          ${isAm ? "የጋራ ድርድር (CBA)" : "Collective Bargaining"}
                        </span>
                        <span class="px-2.5 py-1 rounded bg-blue-50 text-blue-700 font-semibold text-[11px]">
                          ${isAm ? "የኢንዱስትሪ ሰላም" : "Industrial Peace"}
                        </span>
                        <span class="px-2.5 py-1 rounded bg-blue-50 text-blue-700 font-semibold text-[11px]">
                          ${isAm ? "የሥራ ውዝግብ አፈታት" : "Dispute Resolution"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Partnerships -->
                <div class="space-y-3">
                  <h3 class="text-xl font-bold text-slate-900">${isAm ? "አጋርነቶች" : "Partnerships"}</h3>
                  <div class="rounded-[10px] overflow-hidden border border-slate-200/90 shadow-sm bg-white flex flex-col justify-between">
                    <img src="/images/b2c_sheger_building.png" alt="Partnerships" class="w-full h-52 sm:h-60 object-cover" />
                    <div class="p-5 sm:p-6 bg-[#f4f7fc] space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 class="text-base sm:text-lg font-bold text-slate-900 mb-2 leading-snug">
                          ${isAm ? "ስልታዊ የመንግሥትና የዘርፉ ተቋማዊ አጋርነቶች" : "Strategic Institutional & Regulatory Partnerships"}
                        </h4>
                        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal mb-4">
                          ${isAm 
                            ? "ፌዴሬሽኑ ከትራንስፖርትና ሎጂስቲክስ ሚኒስቴር፣ ከኢትዮጵያ መንገዶች አስተዳደር፣ ከጉምሩክ ኮሚሽንና ከክልል የትራንስፖርት ቢሮዎች ጋር በቅርበት በመተባበር የታሪፍ ማሻሻያዎችን፣ የድንበር መሸጋገሪያ ደህንነትንና የተሽከርካሪ ሚዛን ፍተሻዎችን በጋራ ያቀናጃል።"
                            : "Maintaining active bilateral working relations with the Ministry of Transport and Logistics (MoTL), Ethiopian Roads Administration, Customs Commission, and regional bureaus to resolve corridor bottlenecks and coordinate weighbridge standards."}
                        </p>
                      </div>
                      <div class="flex flex-wrap gap-2 pt-2 border-t border-slate-200/60">
                        <span class="px-2.5 py-1 rounded bg-white text-slate-700 font-semibold text-[11px] border border-slate-200">
                          ${isAm ? "ትራንስፖርትና ሎጂስቲክስ ሚኒስቴር" : "MoTL Collaboration"}
                        </span>
                        <span class="px-2.5 py-1 rounded bg-white text-slate-700 font-semibold text-[11px] border border-slate-200">
                          ${isAm ? "የመንገዶች አስተዳደር" : "ERA Standards"}
                        </span>
                        <span class="px-2.5 py-1 rounded bg-white text-slate-700 font-semibold text-[11px] border border-slate-200">
                          ${isAm ? "ጉምሩክ ኮሚሽን" : "Customs Clearance"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 4: EXECUTIVE BOARD OF DIRECTORS (Figma Screenshot 5: Deep Blue Banner + 3 Officer Cards) -->
            <section id="directors" class="scroll-mt-24 space-y-8">
              <!-- Blue Governance Banner -->
              <div class="bg-[#00158a] text-white p-6 sm:p-8 rounded-[10px] shadow-lg space-y-6">
                <div>
                  <h3 class="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-1.5">
                    ${isAm ? "የዳይሬክተሮች ቦርድ አመራር" : "Executive Board Of Directors"}
                  </h3>
                  <p class="text-xs sm:text-sm text-blue-100 font-normal">
                    ${isAm 
                      ? "የኢትዮጵያ የትራንስፖርት አሠሪዎችን ስትራቴጂካዊ ራዕይ የሚመሩና መብቶችን የሚያስከብሩ የተመረጡ የዘርፉ መሪዎች።" 
                      : "Elected Industry Principals Guiding The Strategic Vision And Safeguarding The Rights Of Ethiopia's Transport Employers."}
                  </p>
                </div>

                <!-- 3 Top Officers in White Cards (Figma Screenshot 5) -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-5 text-slate-900">
                  <!-- President: Mr Berehane Zeru -->
                  <div class="bg-white rounded-[10px] p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Berehane Zeru.jpg" alt="Mr Berehane Zeru" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-[4px]">
                          PRESIDENT
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Berehane Zeru</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        President of the Board of Directors. Leading executive governance and national policy advocacy.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="berehane">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Vice President: Mr Mesele Hagos -->
                  <div class="bg-white rounded-[10px] p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Mesele Hagos.jpg" alt="Mr Mesele Hagos" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-[4px]">
                          VICE PRESIDENT
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Mesele Hagos</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        Vice President of the Board of Directors. Directing collective bargaining and operational efficiency.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="mesele">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Secretary: Mr Derje Legesse -->
                  <div class="bg-white rounded-[10px] p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Derje Legesse.jpg" alt="Mr Derje Legesse" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-[4px]">
                          SECRETARY
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Derje Legesse</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        Secretary of the Board of Directors. Managing institutional governance, statutory filings, and legal records.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="derje">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Board Of Directors' Member Row (Figma Screenshot 5 & 6: 10 Members) -->
              <div class="space-y-4 pt-2">
                <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  ${isAm ? "የዳይሬክተሮች ቦርድ አባላት" : "Board Of Directors' Member"}
                </h3>

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  <!-- Member 1: Mr Dejene Luchie -->
                  <div class="bg-white rounded-[10px] p-4 shadow-xs border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Dejene Luchie.jpg" alt="Mr Dejene Luchie" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px]">
                          BOARD MEMBER
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Dejene Luchie</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        Dry Cargo Logistics &amp; Fleet Governance. Championing transport operators and cross-regional haulier interests.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="dejene">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Member 2: Mr Seid Ibrahim -->
                  <div class="bg-white rounded-[10px] p-4 shadow-xs border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Seid Ibrahim.jpg" alt="Mr Seid Ibrahim" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px]">
                          BOARD MEMBER
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Seid Ibrahim</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        ${isAm ? "የደረቅ ጭነት ትራንስፖርት ኦፕሬሽን እና የአባላት ድጋፍ። የአሠሪዎችን መብት ማስከበርና የሥራ ቅልጥፍና ማሳደግ።" : "Commercial Transport Operations & Member Support. Safeguarding employer rights, operational efficiency, and industrial peace."}
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="seid">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Member 3: Mr Tadsse Ejegu -->
                  <div class="bg-white rounded-[10px] p-4 shadow-xs border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Tadsse Ejegu.jpg" alt="Mr Tadsse Ejegu" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px]">
                          BOARD MEMBER
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Tadsse Ejegu</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        Commercial Haulier Operations &amp; Fleet Coordination. Advising on route operations and regional transport logistics.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="tadsse">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Member 4: Mr Engeda H/Maryam -->
                  <div class="bg-white rounded-[10px] p-4 shadow-xs border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Engeda H.Maryam.jpg" alt="Mr Engeda H/Maryam" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#00158a] text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px]">
                          BOARD MEMBER
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Engeda H/Maryam</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        Commercial Haulier Operations &amp; Fleet Coordination. Advising on route operations and regional transport logistics.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="engeda">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Member 5: Mr Nurdin Dtamo -->
                  <div class="bg-white rounded-[10px] p-4 shadow-xs border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Nurdin Ditamo.jpg" alt="Mr Nurdin Dtamo" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px]">
                          BOARD MEMBER
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Nurdin Dtamo</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        Commercial Haulier Operations &amp; Fleet Coordination. Advising on route operations and regional transport logistics.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="nurdin">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Member 6: Mr Mohammed Hassan -->
                  <div class="bg-white rounded-[10px] p-4 shadow-xs border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Mohammed Hassan.jpg" alt="Mr Mohammed Hassan" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px]">
                          BOARD MEMBER
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Mohammed Hassan</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        Commercial Haulier Operations &amp; Fleet Coordination. Advising on route operations and regional transport logistics.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="mohammed">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Member 7: Mr Mekonnen Workie -->
                  <div class="bg-white rounded-[10px] p-4 shadow-xs border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Mekonnen Workie.jpg" alt="Mr Mekonnen Workie" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px]">
                          BOARD MEMBER
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Mekonnen Workie</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        Transport Economics &amp; Business Planning. Spearheading market linkages, tariff models, and operator competitiveness.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="mekonnen">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Member 8: Mr Mesfin Eshetu -->
                  <div class="bg-white rounded-[10px] p-4 shadow-xs border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Msfin Eshetu.jpg" alt="Mr Mesfin Eshetu" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px]">
                          BOARD MEMBER
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Mesfin Eshetu</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        Commercial Haulier Operations &amp; Fleet Coordination. Advising on route operations and regional transport logistics.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="msfin">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Member 9: Mr Yergalem Sefani -->
                  <div class="bg-white rounded-[10px] p-4 shadow-xs border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/Ato Yergalem Sefani.jpg" alt="Mr Yergalem Sefani" class="w-20 h-24 sm:w-22 sm:h-26 object-cover rounded-[6px] border border-slate-100 shrink-0" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px]">
                          BOARD MEMBER
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mr Yergalem Sefani</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        ${isAm ? "የትራንስፖርት ኦፕሬሽን እና የሕግ ድጋፍ አስተባባሪነት። ለአባላት የሕግ ምክር፣ የክርክር አፈታት እና የፍርድ ቤት ውክልና ድጋፍ።" : "Transport Operations & Legal Defense Coordination. Coordinating legal advisory services, dispute resolution, and court representation."}
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="yergalem">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>

                  <!-- Member 10: Mrs Abeba Kasa (Figma Screenshot 6: Outline avatar) -->
                  <div class="bg-white rounded-[10px] p-4 shadow-xs border border-slate-200/80 flex flex-col justify-between">
                    <div>
                      <div class="flex items-start justify-between gap-3 mb-2.5">
                        <img src="/images/avatar_outline.svg" alt="Mrs Abeba Kasa" class="w-20 h-24 sm:w-22 sm:h-26 object-contain rounded-[6px] border border-slate-100 shrink-0 p-1" />
                        <span class="bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px]">
                          BOARD MEMBER
                        </span>
                      </div>
                      <h4 class="font-bold text-slate-900 text-sm sm:text-base">Mrs Abeba Kasa</h4>
                      <p class="text-[11px] text-slate-600 leading-relaxed mt-1 font-normal">
                        Commercial Haulier Operations &amp; Fleet Coordination. Advising on route operations and regional transport logistics.
                      </p>
                    </div>
                    <div class="pt-3 border-t border-slate-100 mt-3 text-center">
                      <button type="button" class="bio-modal-trigger text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-none p-0 outline-none" data-bio="abeba">
                        Read Full Biography &gt;&gt;
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 5: ETEF MANAGEMENT (Figma anchor) -->
            <section id="management" class="scroll-mt-24 space-y-6">
              <h3 class="text-2xl font-bold text-slate-900 tracking-tight">
                ${isAm ? "የሥራ አመራር" : "ETEF Management"}
              </h3>
              <div class="bg-[#f8fafc] border border-slate-200 rounded-[10px] p-6 space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>
                  ${isAm 
                    ? "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን ሴክሬታሪያት የዕለት ተዕለት ሥራዎችን በውጤታማነት የሚያከናውን፣ የቴክኒክ ድጋፍ የሚሰጥና የፌዴሬሽኑን ስልታዊ ውሳኔዎች ወደ ተግባር የሚቀይር ብቁ የአመራር አካል ነው።" 
                    : "The ETEF Executive Secretariat carries out day-to-day operations, administrative coordination, and technical service delivery to member transport associations across Ethiopia."}
                </p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div class="bg-white p-4 rounded-[7px] border border-slate-200/80 shadow-2xs">
                    <span class="block font-bold text-slate-900 mb-1">${isAm ? "የኦፕሬሽንና አባላት አገልግሎት አስተባባሪ" : "Operations & Member Services Coordination"}</span>
                    <span class="text-xs text-slate-600">${isAm ? "የአባላት ማኅበራት እንቅስቃሴ ድጋፍ፣ ስልጠናዎችን ማስተባበር እና የገበያ ትስስር ማመቻቸት" : "Supporting member association operations, coordinating professional trainings, and facilitating market networking."}</span>
                  </div>
                  <div class="bg-white p-4 rounded-[7px] border border-slate-200/80 shadow-2xs">
                    <span class="block font-bold text-slate-900 mb-1">${isAm ? "የሕግና ፖሊሲ ጥናት ክፍል" : "Legal Affairs & Policy Research"}</span>
                    <span class="text-xs text-slate-600">${isAm ? "የአባላት የሕግ ከለላ እና የሕግ ማሻሻያ ሀሳቦች አቅራቢ" : "Drafting statutory submissions and defending member operational rights."}</span>
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 6: WORK WITH US (Figma Screenshot 7: 4 exact photo cards with solid blue bottom bars) -->
            <section id="work-with-us" class="scroll-mt-24 space-y-6">
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                ${isAm ? "ከእኛ ጋር ይስሩ" : "Work With Us"}
              </h3>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <!-- Card 1: Advocacy & Lobby -->
                <div class="bg-white rounded-[7px] overflow-hidden border border-slate-200 shadow-2xs flex flex-col group hover:-translate-y-1 transition-transform">
                  <div class="aspect-[4/3] overflow-hidden bg-slate-100">
                    <img src="/images/news_conference.jpg" alt="Advocacy & Lobby" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                  <div class="bg-[#00158a] text-white p-3 font-bold text-xs sm:text-sm text-left">
                    Advocacy &amp; Lobby
                  </div>
                </div>

                <!-- Card 2: Employment -->
                <div class="bg-white rounded-[7px] overflow-hidden border border-slate-200 shadow-2xs flex flex-col group hover:-translate-y-1 transition-transform">
                  <div class="aspect-[4/3] overflow-hidden bg-slate-100">
                    <img src="/images/news_association_meeting.jpg" alt="Employment" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                  <div class="bg-[#00158a] text-white p-3 font-bold text-xs sm:text-sm text-left">
                    Employment
                  </div>
                </div>

                <!-- Card 3: Training -->
                <div class="bg-white rounded-[7px] overflow-hidden border border-slate-200 shadow-2xs flex flex-col group hover:-translate-y-1 transition-transform">
                  <div class="aspect-[4/3] overflow-hidden bg-slate-100">
                    <img src="/images/news_mechanic_tire.jpg" alt="Training" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                  <div class="bg-[#00158a] text-white p-3 font-bold text-xs sm:text-sm text-left">
                    Training
                  </div>
                </div>

                <!-- Card 4: Social Dialog -->
                <div class="bg-white rounded-[7px] overflow-hidden border border-slate-200 shadow-2xs flex flex-col group hover:-translate-y-1 transition-transform">
                  <div class="aspect-[4/3] overflow-hidden bg-slate-100">
                    <img src="/images/news_mountain_truck.jpg" alt="Social Dialog" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                  <div class="bg-[#00158a] text-white p-3 font-bold text-xs sm:text-sm text-left">
                    Social Dialog
                  </div>
                </div>
              </div>
            </section>

            <!-- READY TO STRENGTHEN CTA BANNER (Figma Uniform) -->
            <section class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs mt-10">
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-center sm:text-left">
                ${isAm ? "የትራንስፖርት ዘርፍዎን ለማጠናከር ዝግጁ ነዎት?" : "Ready To Strengthen<br class='hidden sm:block'/>Your Transport Sector?"}
              </h3>
              <a href="/signup" class="shrink-0 bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs sm:text-sm px-7 py-3 rounded-md shadow-xs transition no-underline tracking-wide uppercase">
                ${isAm ? "አሁኑኑ ይቀላቀሉ" : "JOIN NOW"}
              </a>
            </section>

          </div>
        </div>
      </div>
    </main>

    ${renderFooter(lang)}
  `;
}

export default {
  title: {
    ENG: "About Us | Ethiopian Transport Employers’ Federation",
    "አማ": "ስለ ፌዴሬሽኑ | የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  },
  markup: {
    ENG: renderAbout("ENG"),
    "አማ": renderAbout("አማ"),
  },
};
