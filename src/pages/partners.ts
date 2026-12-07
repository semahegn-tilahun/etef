import { renderNavbar, renderFooter, renderMobileToc } from "../layout";
import type { Lang } from "../i18n";

export function renderPartners(lang: Lang): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("/partners", lang)}

    <main class="figma-partners font-sans bg-slate-50/50 pb-16">
      <!-- 1. HERO SECTION (Figma uniform 789px x 186px card + lavender lower strip) -->
      <section class="relative h-[210px] sm:h-[380px] lg:h-[400px] flex items-end overflow-hidden bg-slate-900">
        <img 
          src="/images/partners_hero_torso.jpg" 
          alt="ETEF Institutional Partners" 
          class="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.90]" 
        />
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950/60 via-slate-950/20 to-transparent"></div>

        <!-- Horizontal light-lavender translucent accent strip below dark blue card (Figma exact) -->
        <div class="absolute left-0 bottom-0 w-[50%] md:w-[44%] lg:w-[41%] h-6 sm:h-7 bg-[#8ea4d4]/70 backdrop-blur-xs z-10 pointer-events-none hidden sm:block"></div>

        <!-- Hero Content Wrapper aligned flush with max-w-7xl container (matching user uploaded image) -->
        <div class="relative z-20 w-full sm:pb-7 bg-[#00158a] sm:bg-transparent pointer-events-auto">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div class="relative w-full max-w-[295px] sm:max-w-[680px] lg:max-w-[730px] h-auto sm:h-[186px] text-white flex flex-col justify-between py-2.5 sm:py-5 pr-8 sm:pr-20">
              <!-- Left Blue Translucent Chamfered Background extending from viewport left edge to right chamfer -->
              <div class="absolute inset-y-0 bg-[#00158a]/45 backdrop-blur-[1px] border-t border-r border-white/20 shadow-xl pointer-events-none"
                   style="left: -100vw; right: 0; clip-path: polygon(0 0, calc(100% - 90px) 0, 100% 50%, 100% 100%, 0 100%);"></div>

              <!-- Top Content -->
              <div class="relative z-10">
                <span class="inline-block text-[9.5px] sm:text-xs font-medium uppercase tracking-wider text-white/90 mb-0.5 sm:mb-1">
                  ${isAm ? "ስትራቴጂካዊ ጥምረትና አጋርነት" : "Strategic Institutional Network"}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${isAm ? "አጋሮችና ስፖንሰሮች" : "Partners & Sponsors"}
                </h1>
              </div>
              
              <!-- Social Icons Row (Figma exact: Telegram, Facebook, X, LinkedIn) -->
              <div class="relative z-10 flex items-center gap-4 text-white text-xs sm:text-base pb-0.5 sm:pb-1">
                <a href="https://t.me" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Telegram"><i class="fa-brands fa-telegram"></i></a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
                <a href="https://x.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="X Twitter"><i class="fa-brands fa-x-twitter"></i></a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. TWO-COLUMN LAYOUT: Left Sticky Sidebar + Right Rich Content -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          <!-- MOBILE TABLE OF CONTENTS (Condensed button matching ILO mobile template) -->
          ${renderMobileToc(lang, [
            { href: "#strategic-partners", label: isAm ? "የመንግሥትና የቁጥጥር አጋሮች" : "Strategic Partners" },
            { href: "#affiliated-associations", label: isAm ? "አባል የአሠሪ ማኅበራት" : "Affiliated Associations" },
            { href: "#commercial-sponsors", label: isAm ? "የንግድ አጋሮችና ስፖንሰሮች" : "Commercial Sponsors" },
            { href: "#become-partner", label: isAm ? "አጋር ይሁኑ" : "Become a Partner" },
          ])}

          <!-- LEFT STICKY SIDEBAR (Desktop only) -->
          <aside class="hidden lg:block lg:col-span-3 space-y-2 sticky top-24 z-30">
            <a href="#strategic-partners" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "የመንግሥትና የቁጥጥር አጋሮች" : "Strategic Partners"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#affiliated-associations" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "አባል የአሠሪ ማኅበራት" : "Affiliated Associations"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#commercial-sponsors" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "የንግድ አጋሮችና ስፖንሰሮች" : "Commercial Sponsors"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#become-partner" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "አጋር ይሁኑ" : "Become a Partner"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
          </aside>

          <!-- RIGHT MAIN CONTENT AREA -->
          <div class="lg:col-span-9 space-y-12">
            
            <!-- SECTION 1: STRATEGIC PARTNERS -->
            <section id="strategic-partners" class="scroll-mt-24 space-y-6">
              <div>
                <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
                  ${isAm ? "ተቋማዊ አጋርነት" : "INSTITUTIONAL PARTNERS"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
                  ${isAm ? "የፌዴራል ቁጥጥርና ስትራቴጂካዊ አጋሮች" : "Federal Regulatory & Strategic Partners"}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                  ${isAm 
                    ? "ኢትራአፌ በሶስትዮሽ የፖሊሲ ውይይት፣ የሕግ ማሻሻያና የትራንስፖርት የአሰራር ደረጃዎች ዙሪያ በጋራ የሚሰራባቸው ቁልፍ የመንግሥት አካላት።" 
                    : "Key government ministries and regulatory authorities with whom ETEF engages in tripartite policy dialogue, legislative review, and transport operational standards."}
                </p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Strategic Partner 1: MOTL -->
                <div class="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 hover:shadow-md transition">
                  <div class="w-20 h-20 shrink-0 bg-white shadow-xs rounded-2xl border border-slate-100 flex items-center justify-center p-2.5">
                    <img src="/images/partner_mot.png" alt="Ministry of Transport and Logistics" class="max-w-full max-h-full object-contain" />
                  </div>
                  <div class="text-center sm:text-left">
                    <h3 class="text-base font-bold text-slate-900 mb-1">
                      ${isAm ? "የትራንስፖርትና ሎጂስቲክስ ሚኒስቴር" : "Ministry of Transport and Logistics"}
                    </h3>
                    <p class="text-xs text-slate-600 mb-3 leading-relaxed font-normal">
                      ${isAm 
                        ? "ብሔራዊ የትራንስፖርት ፖሊሲን፣ የቁጥጥር አስተዳደርንና የመሠረተ ልማት ደረጃዎችን የሚመራ የፌዴራል አስፈፃሚ አካል።" 
                        : "The federal executive ministry responsible for formulating national transport policy, regulatory governance, and transport infrastructure standards."}
                    </p>
                    <a href="https://motl.gov.et" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "የትራንስፖርትና ሎጂስቲክስ ሚኒስቴር" : "Ministry of Transport and Logistics"}" class="text-[#00158a] text-xs font-bold inline-flex items-center gap-1.5 hover:underline">
                      <span>${isAm ? "ይፋዊ ፖርታልን ይጎብኙ" : "Visit Official Portal"}</span>
                      <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                    </a>
                  </div>
                </div>

                <!-- Strategic Partner 2: ERA -->
                <div class="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 hover:shadow-md transition">
                  <div class="w-20 h-20 shrink-0 bg-white shadow-xs rounded-2xl border border-slate-100 flex items-center justify-center p-2.5">
                    <img src="/images/partner_era.png" alt="Ethiopian Roads Administration" class="max-w-full max-h-full object-contain" />
                  </div>
                  <div class="text-center sm:text-left">
                    <h3 class="text-base font-bold text-slate-900 mb-1">
                      ${isAm ? "የኢትዮጵያ መንገዶች አስተዳደር (ኢመአ)" : "Ethiopian Roads Administration (ERA)"}
                    </h3>
                    <p class="text-xs text-slate-600 mb-3 leading-relaxed font-normal">
                      ${isAm 
                        ? "በሀገር አቀፍ የሀይዌይ አውታር ጥገና፣ የክብደት መቆጣጠሪያ ጣቢያዎች አሰራርና የመንገድ ደህንነት ላይ በቅርበት ይሰራል::" 
                        : "Collaborating on expressway network maintenance, freight weighbridge compliance standards, and road safety enforcement nationwide."}
                    </p>
                    <a href="https://www.era.gov.et" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "የኢትዮጵያ መንገዶች አስተዳደር" : "Ethiopian Roads Administration (ERA)"}" class="text-[#00158a] text-xs font-bold inline-flex items-center gap-1.5 hover:underline">
                      <span>${isAm ? "ይፋዊ ፖርታልን ይጎብኙ" : "Visit Official Portal"}</span>
                      <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                    </a>
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 2: AFFILIATED ASSOCIATIONS -->
            <section id="affiliated-associations" class="scroll-mt-24 space-y-6">
              <div>
                <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
                  ${isAm ? "የፌዴሬሽኑ አባላት" : "FOUNDING BASE"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
                  ${isAm ? "አባል የትራንስፖርት አሠሪዎች ማኅበራት" : "Affiliated Employers' Associations"}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                  ${isAm 
                    ? "በመላው ኢትዮጵያ የሚገኙ 17 የአሠሪ ማኅበራትን እና ከ6,652 በላይ የንግድ ተሽከርካሪ ባለንብረቶችን በአንድነት ያቀፈ ብሔራዊ አውታር።" 
                    : "Representing 17 employers' associations and over 6,652 commercial transport operators across all regions of Ethiopia."}
                </p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <!-- Association 1: Addis Ababa -->
                <div class="bg-white rounded-xl border border-slate-200/90 p-5 flex items-start gap-4 hover:shadow-sm transition">
                  <div class="w-12 h-12 shrink-0 bg-blue-50 rounded-xl flex items-center justify-center p-2">
                    <img src="/images/partner_aartb.png" alt="Addis Ababa" class="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-slate-900 mb-1">
                      ${isAm ? "የአዲስ አበባ ከተማ ትራንስፖርት አሠሪዎች ማኅበር" : "Addis Ababa City Transport Association"}
                    </h4>
                    <p class="text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "የከተማ ተሳፋሪና ስርጭት" : "Urban passenger transit & city distribution"}</p>
                    <span class="inline-block px-2 py-0.5 bg-blue-50 text-[#00158a] text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>

                <!-- Association 2: Oromia Freight -->
                <div class="bg-white rounded-xl border border-slate-200/90 p-5 flex items-start gap-4 hover:shadow-sm transition">
                  <div class="w-12 h-12 shrink-0 bg-blue-50 rounded-xl flex items-center justify-center p-2">
                    <img src="/images/partner_oromia_freight.png" alt="Oromia Freight" class="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-slate-900 mb-1">
                      ${isAm ? "የኦሮሚያ የደረቅ ጭነት አሠሪዎች ማኅበር" : "Oromia Freight Transporters Association"}
                    </h4>
                    <p class="text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "ከባድ የጅምላና የኢንዱስትሪ ካርጎ" : "Heavy dry bulk & industrial haulage"}</p>
                    <span class="inline-block px-2 py-0.5 bg-blue-50 text-[#00158a] text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>

                <!-- Association 3: Dry Cargo Transport -->
                <div class="bg-white rounded-xl border border-slate-200/90 p-5 flex items-start gap-4 hover:shadow-sm transition">
                  <div class="w-12 h-12 shrink-0 bg-blue-50 rounded-xl flex items-center justify-center font-bold text-xs text-[#00158a]">
                    <span>DCT</span>
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-slate-900 mb-1">
                      ${isAm ? "የኢትዮ-ጅቡቲ የደረቅ ጭነት ባለንብረቶች ማኅበር" : "Ethio-Djibouti Dry Cargo Operators"}
                    </h4>
                    <p class="text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "አገር አቋራጭ የኮንቴይነር ጭነት" : "Cross-border containerized haulage"}</p>
                    <span class="inline-block px-2 py-0.5 bg-blue-50 text-[#00158a] text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>

                <!-- Association 4: Passenger Transit -->
                <div class="bg-white rounded-xl border border-slate-200/90 p-5 flex items-start gap-4 hover:shadow-sm transition">
                  <div class="w-12 h-12 shrink-0 bg-blue-50 rounded-xl flex items-center justify-center font-bold text-xs text-[#00158a]">
                    <span>PTA</span>
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-slate-900 mb-1">
                      ${isAm ? "የሀገር አቋራጭ አውቶቡስ አሠሪዎች ማኅበር" : "Cross-Country Inter-City Bus Fleet"}
                    </h4>
                    <p class="text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "አገር አቀፍ የተሳፋሪ ትራንስፖርት" : "Nationwide passenger transit network"}</p>
                    <span class="inline-block px-2 py-0.5 bg-blue-50 text-[#00158a] text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>

                <!-- Association 5: Towing & Recovery -->
                <div class="bg-white rounded-xl border border-slate-200/90 p-5 flex items-start gap-4 hover:shadow-sm transition">
                  <div class="w-12 h-12 shrink-0 bg-blue-50 rounded-xl flex items-center justify-center font-bold text-xs text-[#00158a]">
                    <span>TRA</span>
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-slate-900 mb-1">
                      ${isAm ? "የተሽከርካሪ መጎተትና ማንሳት ማኅበር" : "Vehicle Towing & Recovery Association"}
                    </h4>
                    <p class="text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "24/7 የሀይዌይ ድንገተኛ አደጋ ድጋፍ" : "24/7 highway breakdown assistance"}</p>
                    <span class="inline-block px-2 py-0.5 bg-blue-50 text-[#00158a] text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>

                <!-- Association 6: Bulk & Liquid Fuel -->
                <div class="bg-white rounded-xl border border-slate-200/90 p-5 flex items-start gap-4 hover:shadow-sm transition">
                  <div class="w-12 h-12 shrink-0 bg-blue-50 rounded-xl flex items-center justify-center font-bold text-xs text-[#00158a]">
                    <span>BFA</span>
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-slate-900 mb-1">
                      ${isAm ? "የፈሳሽ ነዳጅና ጅምላ ጭነት አጓጓዦች ማኅበር" : "Bulk Liquid & Fuel Carriers Union"}
                    </h4>
                    <p class="text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "የነዳጅ ስርጭትና የደህንነት ፕሮቶኮል" : "Energy distribution & hazardous cargo safety"}</p>
                    <span class="inline-block px-2 py-0.5 bg-blue-50 text-[#00158a] text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 3: COMMERCIAL SPONSORS & ECOSYSTEM MARQUEE -->
            <section id="commercial-sponsors" class="scroll-mt-24 space-y-6 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs">
              <div>
                <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
                  ${isAm ? "የትብብር ስነ-ምህዳር" : "COLLABORATIVE ECOSYSTEM"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
                  ${isAm ? "የንግድ አጋሮችና ስፖንሰሮች" : "Commercial Partners & Sponsors"}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                  ${isAm 
                    ? "የኢትዮጵያን የትራንስፖርት ዘርፍ የሚያሳድጉ ስትራቴጂካዊ ተቋማትና የንግድ አጋሮች፣ እንዲሁም ስፖንሰሮች።" 
                    : "Strategic Institutional And Commercial Partners Driving Ethiopia's Transport Sector Forward. And Sponsors."}
                </p>
              </div>

              <!-- Auto-Spinning Partner & Sponsor Logos Marquee (Zero Scrollbar) -->
              <div class="py-2 overflow-hidden">
                <div class="etef-logo-marquee-viewport py-2" aria-label="Partner and Sponsor Logos">
                  <div class="etef-logo-marquee-track">
                    ${[0, 1]
                      .map(
                        (pass) => `
                      <div class="flex items-center gap-4 sm:gap-5 shrink-0" ${pass === 1 ? 'aria-hidden="true"' : ""}>
                        <a href="https://www.awashinsurance.com" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "አዋሽ ኢንሹራንስ ኩባንያ" : "Awash Insurance"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Awash Insurance">
                          <img src="/images/sponsors/partner_awash_ins.png" alt="Awash Insurance" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                        </a>
                        <a href="https://tsehayinsurance.com" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "ፀሐይ ኢንሹራንስ አ.ማ." : "Tsehay Insurance"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Tsehay Insurance">
                          <img src="/images/sponsors/partner_tsehay_ins.png" alt="Tsehay Insurance" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                        </a>
                        <a href="https://ebg.com.et" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "ኢኳቶሪያል ቢዝነስ ግሩፕ" : "Equatorial Business Group"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Equatorial Business Group">
                          <img src="/images/sponsors/partner_ebg.png" alt="Equatorial Business Group" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                        </a>
                        <a href="https://www.era.gov.et" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "የኢትዮጵያ መንገዶች አስተዳደር" : "Ethiopian Roads Administration"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Ethiopian Roads Administration">
                          <img src="/images/sponsors/partner_era.png" alt="Ethiopian Roads Administration" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                        </a>
                        <a href="https://nileinsurancesc.com" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "ናይል ኢንሹራንስ ኩባንያ" : "Nile Insurance"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Nile Insurance">
                          <img src="/images/sponsors/partner_nile.png" alt="Nile Insurance" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                        </a>
                        <a href="https://combanketh.et" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "የኢትዮጵያ ንግድ ባንክ" : "Commercial Bank of Ethiopia"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Commercial Bank of Ethiopia">
                          <img src="/images/sponsors/partner_cbe.png" alt="Commercial Bank of Ethiopia" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                        </a>
                        <a href="https://www.eslse.et" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "የኢትዮጵያ የባህር ትራንስፖርትና ሎጂስቲክስ" : "Ethiopian Shipping and Logistics"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Ethiopian Shipping and Logistics">
                          <img src="/images/sponsors/partner_esl.png" alt="Ethiopian Shipping and Logistics" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                        </a>
                        <a href="https://www.africainsurancesc.com" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "አፍሪካ ኢንሹራንስ ኩባንያ" : "Africa Insurance"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Africa Insurance">
                          <img src="/images/sponsors/partner_africa_ins.png" alt="Africa Insurance" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                        </a>
                        <a href="https://www.globalinsurancesc.com" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "ግሎባል ኢንሹራንስ ኩባንያ" : "Global Insurance"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Global Insurance">
                          <img src="/images/sponsors/partner_global_ins.png" alt="Global Insurance" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                        </a>
                      </div>`
                      )
                      .join("")}
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 4: BECOME A PARTNER CALLOUT -->
            <section id="become-partner" class="scroll-mt-24 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
              <div class="space-y-2 text-center sm:text-left max-w-xl">
                <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block">
                  ${isAm ? "ስትራቴጂካዊ ትብብር" : "PARTNERSHIP INQUIRY"}
                </span>
                <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  ${isAm ? "ከከፍተኛው የትራንስፖርት ፌዴሬሽን ጋር አጋር ይሁኑ" : "Partner With Ethiopia's Apex Transport Federation"}
                </h3>
                <p class="text-xs text-slate-600 font-normal leading-relaxed">
                  ${isAm 
                    ? "ኢትራአፌ ከተሽከርካሪ አምራቾች፣ ከፋይናንስና ከኢንሹራንስ ተቋማት እንዲሁም ከዓለም አቀፍ የንግድ ድርጅቶች ጋር በትብብር ይሰራል::" 
                    : "ETEF collaborates with commercial vehicle assemblers, financial institutions, insurance corporations, and international development agencies."}
                </p>
              </div>
              <a href="/contact?subject=partnership" class="shrink-0 bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-lg shadow-xs transition no-underline flex items-center gap-2">
                <span>${isAm ? "ስለ አጋርነት ያነጋግሩን" : "Inquire Partnership"}</span>
                <i class="fa-solid fa-arrow-right text-xs"></i>
              </a>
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
    ENG: "Strategic Partners - Ethiopian Transport Employers Federation",
    "አማ": "ስትራቴጂካዊ አጋሮች - የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  },
  markup: {
    ENG: renderPartners("ENG"),
    "አማ": renderPartners("አማ"),
  },
};
