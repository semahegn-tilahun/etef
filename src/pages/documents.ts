import { renderNavbar, renderFooter, renderMobileToc } from "../layout";
import type { Lang } from "../i18n";

export function renderDocuments(lang: Lang): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("/documents", lang)}

    <main class="figma-documents font-sans bg-white">
      <!-- 1. HERO SECTION (Figma uniform 789px x 186px card + lavender lower strip) -->
      <section class="relative h-[210px] sm:h-[380px] lg:h-[400px] flex items-end overflow-hidden bg-slate-900">
        <!-- Hero Background Image -->
        <img 
          src="/images/passenger_transit.jpg" 
          alt="ETEF Document Resources Center" 
          class="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.88]" 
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
                  ${isAm ? "የሚፈልጉትን ሰነድ ያግኙ" : "Get the document you looking for"}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${isAm ? "የሰነድ ማዕከል" : "Document Resources"}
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
      </section>

      <!-- 2. TWO-COLUMN LAYOUT: STICKY QUICK JUMP SIDEBAR + MAIN DOCUMENT SECTIONS -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <!-- MOBILE TABLE OF CONTENTS (Condensed button matching ILO mobile template) -->
          ${renderMobileToc(lang, [
            { href: "#latest-proclamation", label: isAm ? "አዳዲስ አዋጆች" : "Latest Proclamation" },
            { href: "#rules-command-post", label: isAm ? "መመሪያዎችና ደንቦች" : "Rules & command post" },
            { href: "#policies-statements", label: isAm ? "ፖሊሲዎችና መግለጫዎች" : "Policies & Statements" },
            { href: "#membership-rules", label: isAm ? "የአባልነት ደንቦች" : "Membership rules" },
            { href: "#contact-media", label: isAm ? "የሚዲያ ግንኙነት" : "Contact for Media" },
            { href: "#other-resources", label: isAm ? "ሌሎች ማጣቀሻዎች" : "others" },
          ])}

          <!-- LEFT SIDEBAR: Sticky Category Navigation (Desktop only; Figma node 2544:1279 Group 179) -->
          <aside class="hidden lg:block lg:col-span-3 sticky top-20 z-20">
            <div class="bg-white rounded-xl shadow-lg border border-slate-200/80 p-2 overflow-hidden">
              <div class="px-3.5 py-2.5 font-bold text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                ${isAm ? "የሰነድ ክፍሎች" : "Category Lists"}
              </div>
              <nav class="flex flex-col gap-1 mt-1 text-xs font-semibold text-slate-700" aria-label="Document Jump Links">
                <a href="#latest-proclamation" class="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#eef5fd] hover:text-[#00158a] transition no-underline group">
                  <span>${isAm ? "አዳዲስ አዋጆች" : "Latest Proclamation"}</span>
                  <i class="fa-solid fa-arrow-down text-[10px] text-slate-400 group-hover:text-[#00158a] transition-transform group-hover:translate-y-0.5"></i>
                </a>
                <a href="#rules-command-post" class="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#eef5fd] hover:text-[#00158a] transition no-underline group">
                  <span>${isAm ? "መመሪያዎችና ደንቦች" : "Rules & command post"}</span>
                  <i class="fa-solid fa-arrow-down text-[10px] text-slate-400 group-hover:text-[#00158a] transition-transform group-hover:translate-y-0.5"></i>
                </a>
                <a href="#policies-statements" class="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#eef5fd] hover:text-[#00158a] transition no-underline group">
                  <span>${isAm ? "ፖሊሲዎችና መግለጫዎች" : "Policies & Statements"}</span>
                  <i class="fa-solid fa-arrow-down text-[10px] text-slate-400 group-hover:text-[#00158a] transition-transform group-hover:translate-y-0.5"></i>
                </a>
                <a href="#membership-rules" class="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#eef5fd] hover:text-[#00158a] transition no-underline group">
                  <span>${isAm ? "የአባልነት ደንቦች" : "Membership rules"}</span>
                  <i class="fa-solid fa-arrow-down text-[10px] text-slate-400 group-hover:text-[#00158a] transition-transform group-hover:translate-y-0.5"></i>
                </a>
                <a href="#contact-media" class="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#eef5fd] hover:text-[#00158a] transition no-underline group">
                  <span>${isAm ? "የሚዲያ ግንኙነት" : "Contact for Media"}</span>
                  <i class="fa-solid fa-arrow-down text-[10px] text-slate-400 group-hover:text-[#00158a] transition-transform group-hover:translate-y-0.5"></i>
                </a>
                <a href="#other-resources" class="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#eef5fd] hover:text-[#00158a] transition no-underline group">
                  <span>${isAm ? "ሌሎች ማጣቀሻዎች" : "others"}</span>
                  <i class="fa-solid fa-arrow-down text-[10px] text-slate-400 group-hover:text-[#00158a] transition-transform group-hover:translate-y-0.5"></i>
                </a>
              </nav>
            </div>
          </aside>

          <!-- RIGHT COLUMN: MAIN DOCUMENT CONTENT (Figma node 2544:1365-1372) -->
          <div class="lg:col-span-9 flex flex-col gap-10 sm:gap-12">
            
            <!-- SECTION 1: LATEST PROCLAMATION -->
            <section id="latest-proclamation" class="scroll-mt-24">
              <div class="flex items-center justify-between mb-4 sm:mb-6 pb-2.5 sm:pb-3 border-b border-slate-200">
                <div>
                  <span class="text-[10px] sm:text-xs font-bold text-[#00158a] uppercase tracking-widest block mb-1">
                    ${isAm ? "ሕጋዊ ማዕቀፎች" : "STATUTORY FRAMEWORK"}
                  </span>
                  <h2 class="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
                    ${isAm ? "አዳዲስ አዋጆችና የሕግ ማዕቀፎች" : "Latest Proclamation"}
                  </h2>
                </div>
                <div class="text-xs text-slate-500 font-semibold hidden sm:block">
                  <i class="fa-solid fa-shield-halved text-[#00158a] mr-1"></i> ${isAm ? "የተረጋገጡ ይፋዊ ሰነዶች" : "Official Gazette Copies"}
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5 sm:gap-5">
                <!-- Proclamation 1 -->
                <div class="bg-white rounded-xl p-2.5 sm:p-5 shadow-sm border border-slate-200/90 hover:shadow-md transition flex flex-col justify-between min-w-0">
                  <div>
                    <div class="flex flex-wrap items-center justify-between gap-1 mb-2 sm:mb-3">
                      <span class="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded bg-[#eef5fd] text-[#00158a] border border-blue-200/70 font-bold text-[8.5px] sm:text-[11px] uppercase tracking-wider">
                        ${isAm ? "የፌዴራል አዋጅ" : "Federal Proclamation"}
                      </span>
                      <span class="text-[9px] sm:text-xs text-slate-400 font-medium">PDF · 3.2 MB</span>
                    </div>
                    <h3 class="text-xs sm:text-base font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2">
                      ${isAm ? "የኢትዮጵያ የሥራ አዋጅ ቁጥር 1156/2011" : "Labor Proclamation No. 1156/2019"}
                    </h3>
                    <p class="text-[9.5px] sm:text-xs text-slate-600 leading-snug sm:leading-relaxed mb-3 sm:mb-4 line-clamp-3 sm:line-clamp-none">
                      ${isAm 
                        ? "በኢፌዲሪ ሕገ-መንግሥት አንቀጽ 31 እና በአንቀጽ 9 መሠረት የአሠሪዎችን የመደራጀት መብት፣ የሶስትዮሽ ድርድርና የሥራ ውዝግብ አፈታትን የሚደነግግ መሠረታዊ አዋጅ።"
                        : "The primary statutory framework establishing transport employers' constitutional right to organize, collective bargaining, and tripartite labor dispute settlement."}
                    </p>
                  </div>
                  <a href="/download-status?file=%2Fdocuments%2FLabor_Proclamation_1156_2019.pdf&title=Labor%20Proclamation%20No.%201156%2F2019&size=3.2%20MB&format=PDF&category=Federal%20Proclamation" class="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#00158a] hover:bg-[#00106e] text-white text-[10px] sm:text-xs font-bold px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-lg transition no-underline text-center">
                    <i class="fa-solid fa-file-arrow-down"></i>
                    <span>${isAm ? "አዋጁን በፒዲኤፍ ያውርዱ" : "Download PDF"}</span>
                  </a>
                </div>

                <!-- Proclamation 2 -->
                <div class="bg-white rounded-xl p-2.5 sm:p-5 shadow-sm border border-slate-200/90 hover:shadow-md transition flex flex-col justify-between min-w-0">
                  <div>
                    <div class="flex flex-wrap items-center justify-between gap-1 mb-2 sm:mb-3">
                      <span class="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded bg-[#eef5fd] text-[#00158a] border border-blue-200/70 font-bold text-[8.5px] sm:text-[11px] uppercase tracking-wider">
                        ${isAm ? "የትራንስፖርት መመሪያ" : "Transport Directive"}
                      </span>
                      <span class="text-[9px] sm:text-xs text-slate-400 font-medium">PDF · 2.8 MB</span>
                    </div>
                    <h3 class="text-xs sm:text-base font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2">
                      ${isAm ? "የንግድ ትራንስፖርት አሰጣጥና ፈቃድ መመሪያ ቁጥር 45/2021" : "Commercial Transport Operations Directive No. 45/2021"}
                    </h3>
                    <p class="text-[9.5px] sm:text-xs text-slate-600 leading-snug sm:leading-relaxed mb-3 sm:mb-4 line-clamp-3 sm:line-clamp-none">
                      ${isAm 
                        ? "የከባድ ጭነትና የሕዝብ ትራንስፖርት ኦፕሬተሮች የብቃት ማረጋገጫ፣ የቴክኒክ ፍተሻ መስፈርቶች እና የክልል አቋራጭ ፈቃድ አሰጣጥ ደንብ።"
                        : "Mandatory fleet accreditation standards, preventative safety check protocols, and inter-regional commercial transit operating requirements."}
                    </p>
                  </div>
                  <a href="/download-status?file=%2Fdocuments%2FCommercial_Transport_Directive_45.pdf&title=Commercial%20Transport%20Operations%20Directive%20No.%2045%2F2021&size=2.8%20MB&format=PDF&category=Transport%20Directive" class="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#00158a] hover:bg-[#00106e] text-white text-[10px] sm:text-xs font-bold px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-lg transition no-underline text-center">
                    <i class="fa-solid fa-file-arrow-down"></i>
                    <span>${isAm ? "መመሪያውን በፒዲኤፍ ያውርዱ" : "Download PDF"}</span>
                  </a>
                </div>
              </div>
            </section>

            <!-- SECTION 2: RULES & COMMAND POST -->
            <section id="rules-command-post" class="scroll-mt-24">
              <div class="flex items-center justify-between mb-4 sm:mb-6 pb-2.5 sm:pb-3 border-b border-slate-200">
                <div>
                  <span class="text-[10px] sm:text-xs font-bold text-[#00158a] uppercase tracking-widest block mb-1">
                    ${isAm ? "የስራ ላይ ደህንነትና ደንቦች" : "OPERATIONAL DIRECTIVES"}
                  </span>
                  <h2 class="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
                    ${isAm ? "መመሪያዎችና የዕዝ ማዕከል ደንቦች" : "Rules & command post"}
                  </h2>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5 sm:gap-5">
                <!-- Document 1 -->
                <div class="bg-white rounded-xl p-2.5 sm:p-5 shadow-sm border border-slate-200/90 hover:shadow-md transition flex flex-col justify-between min-w-0">
                  <div>
                    <div class="flex flex-wrap items-center justify-between gap-1 mb-2 sm:mb-3">
                      <span class="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded bg-[#eef5fd] text-[#00158a] border border-blue-200/70 font-bold text-[8.5px] sm:text-[11px] uppercase tracking-wider">
                        ${isAm ? "የስራ ላይ ደህንነት" : "Occupational Safety"}
                      </span>
                      <span class="text-[9px] sm:text-xs text-slate-400 font-medium">PDF · 1.9 MB</span>
                    </div>
                    <h3 class="text-xs sm:text-base font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2">
                      ${isAm ? "የትራንስፖርት ዘርፍ የስራ ላይ ደህንነት እና ጤንነት መመሪያ" : "Transport Sector Occupational Health & Safety Directive"}
                    </h3>
                    <p class="text-[9.5px] sm:text-xs text-slate-600 leading-snug sm:leading-relaxed mb-3 sm:mb-4 line-clamp-3 sm:line-clamp-none">
                      ${isAm 
                        ? "በትራንስፖርት ድርጅቶች ውስጥ የአሽከርካሪዎች እና የሰራተኞች የስራ ላይ ደህንነት፣ የአደጋ መከላከያ እና የጤና ጥበቃ አሰራር መመሪያ።"
                        : "Occupational safety guidelines, preventative health procedures, and operational accident mitigation protocols for transport sectors."}
                    </p>
                  </div>
                  <a href="/download-status?file=%2Fdocuments%2FOccupational_Safety_Guidelines.pdf&title=Transport%20Sector%20Occupational%20Health%20%26%20Safety%20Directive&size=1.9%20MB&format=PDF&category=Occupational%20Safety" class="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#00158a] hover:bg-[#00106e] text-white text-[10px] sm:text-xs font-bold px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-lg transition no-underline text-center">
                    <i class="fa-solid fa-file-arrow-down"></i>
                    <span>${isAm ? "ሰነዱን ያውርዱ" : "Download Directive"}</span>
                  </a>
                </div>

                <!-- Document 2 -->
                <div class="bg-white rounded-xl p-2.5 sm:p-5 shadow-sm border border-slate-200/90 hover:shadow-md transition flex flex-col justify-between min-w-0">
                  <div>
                    <div class="flex flex-wrap items-center justify-between gap-1 mb-2 sm:mb-3">
                      <span class="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded bg-[#eef5fd] text-[#00158a] border border-blue-200/70 font-bold text-[8.5px] sm:text-[11px] uppercase tracking-wider">
                        ${isAm ? "የክብደት ልኬት" : "Axle Load Rules"}
                      </span>
                      <span class="text-[9px] sm:text-xs text-slate-400 font-medium">PDF · 1.4 MB</span>
                    </div>
                    <h3 class="text-xs sm:text-base font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2">
                      ${isAm ? "የተሽከርካሪዎች የክብደት ልኬትና የክብደት ማዕከላት አሰራር" : "Axle Load Limits & Weighbridge Operating Standard"}
                    </h3>
                    <p class="text-[9.5px] sm:text-xs text-slate-600 leading-snug sm:leading-relaxed mb-3 sm:mb-4 line-clamp-3 sm:line-clamp-none">
                      ${isAm 
                        ? "በሀገር አቀፍ የክብደት መቆጣጠሪያ ጣቢያዎች ላይ የሚፈጸሙ ልኬቶች፣ የተፈቀዱ የክብደት መጠኖችና ቅጣቶችን የሚመለከት መመሪያ።"
                        : "Standardized allowable gross vehicle weights, tolerance margins, and dispute redress procedures across national weighbridge stations."}
                    </p>
                  </div>
                  <a href="/download-status?file=%2Fdocuments%2FAxle_Load_Limits_Standard.pdf&title=Axle%20Load%20Limits%20%26%20Weighbridge%20Operating%20Standard&size=1.4%20MB&format=PDF&category=Axle%20Load%20Rules" class="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#00158a] hover:bg-[#00106e] text-white text-[10px] sm:text-xs font-bold px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-lg transition no-underline text-center">
                    <i class="fa-solid fa-file-arrow-down"></i>
                    <span>${isAm ? "ሰነዱን ያውርዱ" : "Download Standard"}</span>
                  </a>
                </div>
              </div>
            </section>

            <!-- SECTION 3: POLICIES & STATEMENTS -->
            <section id="policies-statements" class="scroll-mt-24">
              <div class="flex items-center justify-between mb-4 sm:mb-6 pb-2.5 sm:pb-3 border-b border-slate-200">
                <div>
                  <span class="text-[10px] sm:text-xs font-bold text-[#00158a] uppercase tracking-widest block mb-1">
                    ${isAm ? "አቋምና ምክረ-ሃሳቦች" : "POLICY BRIEFINGS"}
                  </span>
                  <h2 class="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
                    ${isAm ? "ፖሊሲዎችና ይፋዊ መግለጫዎች" : "Policies & Statements"}
                  </h2>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5 sm:gap-5">
                <!-- Policy 1 -->
                <div class="bg-white rounded-xl p-2.5 sm:p-5 shadow-sm border border-slate-200/90 hover:shadow-md transition flex flex-col justify-between min-w-0">
                  <div>
                    <div class="flex flex-wrap items-center justify-between gap-1 mb-2 sm:mb-3">
                      <span class="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded bg-[#eef5fd] text-[#00158a] border border-blue-200/70 font-bold text-[8.5px] sm:text-[11px] uppercase tracking-wider">
                        ${isAm ? "የፌዴሬሽኑ አቋም" : "Position Paper"}
                      </span>
                      <span class="text-[9px] sm:text-xs text-slate-400 font-medium">PDF · 2.1 MB</span>
                    </div>
                    <h3 class="text-xs sm:text-base font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2">
                      ${isAm ? "የነዳጅ ድጎማና የታሪፍ ማስተካከያ ምክረ-ሃሳብ ሰነድ" : "ETEF Position Paper on Fuel Subsidies and Tariff Rationalization"}
                    </h3>
                    <p class="text-[9.5px] sm:text-xs text-slate-600 leading-snug sm:leading-relaxed mb-3 sm:mb-4 line-clamp-3 sm:line-clamp-none">
                      ${isAm 
                        ? "ለትራንስፖርት ሚኒስቴር የቀረበ የተሽከርካሪ ኦፕሬሽን ወጪ፣ የመለዋወጫ ዋጋ ንረትና የዘርፉን አዋጭነት የሚያስጠብቅ የፖሊሲ ምክረ-ሃሳብ።"
                        : "Formal submission to the Ministry of Transport regarding operating costs, tire and spare parts inflation, and tariff recalibration models."}
                    </p>
                  </div>
                  <a href="/download-status?file=%2Fdocuments%2FETEF_Fuel_Tariff_Position_Paper.pdf&title=ETEF%20Position%20Paper%20on%20Fuel%20Subsidies%20and%20Tariff%20Rationalization&size=2.1%20MB&format=PDF&category=Position%20Paper" class="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#00158a] hover:bg-[#00106e] text-white text-[10px] sm:text-xs font-bold px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-lg transition no-underline text-center">
                    <i class="fa-solid fa-file-arrow-down"></i>
                    <span>${isAm ? "ሰነዱን ያውርዱ" : "Download Paper"}</span>
                  </a>
                </div>

                <!-- Policy 2 -->
                <div class="bg-white rounded-xl p-2.5 sm:p-5 shadow-sm border border-slate-200/90 hover:shadow-md transition flex flex-col justify-between min-w-0">
                  <div>
                    <div class="flex flex-wrap items-center justify-between gap-1 mb-2 sm:mb-3">
                      <span class="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded bg-[#eef5fd] text-[#00158a] border border-blue-200/70 font-bold text-[8.5px] sm:text-[11px] uppercase tracking-wider">
                        ${isAm ? "የሶስትዮሽ ስምምነት" : "Tripartite Accord"}
                      </span>
                      <span class="text-[9px] sm:text-xs text-slate-400 font-medium">PDF · 1.6 MB</span>
                    </div>
                    <h3 class="text-xs sm:text-base font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2">
                      ${isAm ? "የትራንስፖርት ዘርፍ የሶስትዮሽ ማኅበራዊ ውይይት የጋራ መግለጫ" : "Tripartite Social Dialogue Declaration on Transit Labor Peace"}
                    </h3>
                    <p class="text-[9.5px] sm:text-xs text-slate-600 leading-snug sm:leading-relaxed mb-3 sm:mb-4 line-clamp-3 sm:line-clamp-none">
                      ${isAm 
                        ? "በኢትራአፌ (ETEF)፣ በኢትዮጵያ ሠራተኛ ማኅበራት ኮንፌዴሬሽን (CETU) እና በሥራና ክህሎት ሚኒስቴር መካከል የተፈረመ የጋራ ስምምነት።"
                        : "Joint declaration between ETEF, Confederation of Ethiopian Trade Unions (CETU), and MoLS outlining workplace safety and driver welfare."}
                    </p>
                  </div>
                  <a href="/download-status?file=%2Fdocuments%2FTripartite_Social_Dialogue_Declaration.pdf&title=Tripartite%20Social%20Dialogue%20Declaration%20on%20Transit%20Labor%20Peace&size=1.6%20MB&format=PDF&category=Tripartite%20Accord" class="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#00158a] hover:bg-[#00106e] text-white text-[10px] sm:text-xs font-bold px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-lg transition no-underline text-center">
                    <i class="fa-solid fa-file-arrow-down"></i>
                    <span>${isAm ? "ሰነዱን ያውርዱ" : "Download Accord"}</span>
                  </a>
                </div>
              </div>
            </section>

            <!-- SECTION 4: MEMBERSHIP RULES & GOVERNANCE -->
            <section id="membership-rules" class="scroll-mt-24">
              <div class="flex items-center justify-between mb-4 sm:mb-6 pb-2.5 sm:pb-3 border-b border-slate-200">
                <div>
                  <span class="text-[10px] sm:text-xs font-bold text-[#00158a] uppercase tracking-widest block mb-1">
                    ${isAm ? "አባልነትና መተዳደሪያ ደንብ" : "ORGANIZATIONAL BY-LAWS"}
                  </span>
                  <h2 class="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
                    ${isAm ? "የአባልነት ደንቦችና መተዳደሪያ ሰነዶች" : "Membership rules"}
                  </h2>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5 sm:gap-5">
                <!-- Document 1 -->
                <div class="bg-white rounded-xl p-2.5 sm:p-5 shadow-sm border border-slate-200/90 hover:shadow-md transition flex flex-col justify-between min-w-0">
                  <div>
                    <div class="flex flex-wrap items-center justify-between gap-1 mb-2 sm:mb-3">
                      <span class="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded bg-[#eef5fd] text-[#00158a] border border-blue-200/70 font-bold text-[8.5px] sm:text-[11px] uppercase tracking-wider">
                        ${isAm ? "መተዳደሪያ ደንብ" : "Constitution"}
                      </span>
                      <span class="text-[9px] sm:text-xs text-slate-400 font-medium">PDF · 4.5 MB</span>
                    </div>
                    <h3 class="text-xs sm:text-base font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2">
                      ${isAm ? "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን መተዳደሪያ ደንብ" : "ETEF Constitution and Operational Charter"}
                    </h3>
                    <p class="text-[9.5px] sm:text-xs text-slate-600 leading-snug sm:leading-relaxed mb-3 sm:mb-4 line-clamp-3 sm:line-clamp-none">
                      ${isAm 
                        ? "በግንቦት 4 ቀን 2010 ዓ.ም. በ17 መሥራች ማኅበራት የጸደቀና በሠራተኛና ማኅበራዊ ጉዳይ ሚኒስቴር የተመዘገበ ይፋዊ መተዳደሪያ ደንብ።"
                        : "The certified foundational charter governing General Assembly powers, Board Directorates composition, voting rules, and member obligations."}
                    </p>
                  </div>
                  <a href="/download-status?file=%2Fdocuments%2FETEF_Constitution_Charter.pdf&title=ETEF%20Constitution%20and%20Operational%20Charter&size=4.5%20MB&format=PDF&category=Constitution" class="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#00158a] hover:bg-[#00106e] text-white text-[10px] sm:text-xs font-bold px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-lg transition no-underline text-center">
                    <i class="fa-solid fa-file-arrow-down"></i>
                    <span>${isAm ? "ደንቡን በፒዲኤፍ ያውርዱ" : "Download Charter"}</span>
                  </a>
                </div>

                <!-- Document 2 -->
                <div class="bg-white rounded-xl p-2.5 sm:p-5 shadow-sm border border-slate-200/90 hover:shadow-md transition flex flex-col justify-between min-w-0">
                  <div>
                    <div class="flex flex-wrap items-center justify-between gap-1 mb-2 sm:mb-3">
                      <span class="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded bg-[#eef5fd] text-[#00158a] border border-blue-200/70 font-bold text-[8.5px] sm:text-[11px] uppercase tracking-wider">
                        ${isAm ? "የአባልነት መስፈርት" : "Membership Criteria"}
                      </span>
                      <span class="text-[9px] sm:text-xs text-slate-400 font-medium">PDF · 1.2 MB</span>
                    </div>
                    <h3 class="text-xs sm:text-base font-bold text-slate-900 leading-snug mb-1.5 sm:mb-2">
                      ${isAm ? "የአባልነት መመሪያና የክፍያ ስነ-ስርዓት" : "Membership Eligibility Guidelines and Dues Schedule"}
                    </h3>
                    <p class="text-[9.5px] sm:text-xs text-slate-600 leading-snug sm:leading-relaxed mb-3 sm:mb-4 line-clamp-3 sm:line-clamp-none">
                      ${isAm 
                        ? "የአባልነት ምዝገባ ቅጾች፣ ማሟላት የሚገባቸው ሕጋዊ ሰነዶች፣ ዓመታዊ መዋጮ መጠንና የአባላት መብትና ግዴታዎች ዝርዝር።"
                        : "Comprehensive documentation requirements for transport associations, annual membership contribution tiers, and accreditation roadmap."}
                    </p>
                  </div>
                  <a href="/download-status?file=%2Fdocuments%2FETEF_Membership_Guidelines_Dues.pdf&title=Membership%20Eligibility%20Guidelines%20and%20Dues%20Schedule&size=1.2%20MB&format=PDF&category=Membership%20Criteria" class="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#00158a] hover:bg-[#00106e] text-white text-[10px] sm:text-xs font-bold px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-lg transition no-underline text-center">
                    <i class="fa-solid fa-file-arrow-down"></i>
                    <span>${isAm ? "መመሪያውን በፒዲኤፍ ያውርዱ" : "Download Guidelines"}</span>
                  </a>
                </div>

                <!-- Document 3: Official Membership Form (ቅጽ.docx) -->
                <div class="col-span-2 bg-[#eef5fd] rounded-xl p-4 sm:p-6 border border-blue-200/90 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
                  <div class="space-y-1.5 sm:space-y-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded bg-[#00158a] text-white font-bold text-[9.5px] sm:text-[11px] uppercase tracking-wider">
                        ${isAm ? "ይፋዊ ማመልከቻ ቅጽ" : "OFFICIAL REGISTRATION FORM"}
                      </span>
                      <span class="text-[10.5px] sm:text-xs text-slate-500 font-semibold">DOCX &amp; PDF</span>
                    </div>
                    <h3 class="text-sm sm:text-lg font-bold text-slate-900">
                      ${isAm ? "የትራንስፖርት ድርጅቶች የአባልነት መሙያ ቅጽ (ቅጽ.docx)" : "ETEF Commercial Transport Sectors Membership Registration Form"}
                    </h3>
                    <p class="text-[11px] sm:text-xs text-slate-600 leading-relaxed max-w-2xl">
                      ${isAm 
                        ? "በወረቀት ማመልከት ለሚመርጡ የትራንስፖርት አክሲዮን ማኅበራትና ድርጅቶች የተዘጋጀ ይፋዊ ራስጌና ግርጌ የያዘ የቦርድ፣ የዋና ሥራ አስኪያጅና የተወካይ መሙያ ቅጽ።"
                        : "Official paper registration template with standardized header, board roster table, executive representation, and corporate seal box for offline submission."}
                    </p>
                  </div>
                  <div class="grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto shrink-0">
                    <a href="/download-status?file=%2Fdownloads%2FETEF_Membership_Registration_Form.docx&filename=ETEF-Membership-Registration-Form.docx&title=ETEF%20Membership%20Registration%20Form&format=DOCX&size=600%20KB&category=Membership%20Forms" class="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#00158a] hover:bg-[#00106e] text-white text-[10.5px] sm:text-xs font-bold px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg shadow-xs transition no-underline">
                      <i class="fa-solid fa-file-word"></i>
                      <span>${isAm ? "ቅጹን ያውርዱ (.docx)" : "Download Form (.docx)"}</span>
                    </a>
                    <a href="/download-status?file=%2FETEF-Membership-Form.pdf&filename=ETEF-Membership-Form.pdf&title=ETEF%20Membership%20Application%20Form&format=PDF&size=1.1%20MB&category=Membership%20Forms" class="inline-flex items-center justify-center gap-1.5 sm:gap-2 border-2 border-[#00158a] bg-white hover:bg-[#eef5fd] text-[#00158a] text-[10.5px] sm:text-xs font-bold px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg shadow-xs transition no-underline">
                      <i class="fa-solid fa-file-pdf"></i>
                      <span>${isAm ? "ቅጹን በፒዲኤፍ ያውርዱ" : "Download Form (PDF)"}</span>
                    </a>
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 5: CONTACT FOR MEDIA -->
            <section id="contact-media" class="scroll-mt-24">
              <div class="flex items-center justify-between mb-4 sm:mb-6 pb-2.5 sm:pb-3 border-b border-slate-200">
                <div>
                  <span class="text-[10px] sm:text-xs font-bold text-[#00158a] uppercase tracking-widest block mb-1">
                    ${isAm ? "የሕዝብ ግንኙነት" : "COMMUNICATIONS"}
                  </span>
                  <h2 class="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
                    ${isAm ? "የሚዲያና ጋዜጣዊ ግንኙነት" : "Contact for Media"}
                  </h2>
                </div>
              </div>

              <div class="bg-[#00158a] text-white rounded-2xl p-5 sm:p-8 shadow-xl">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-center">
                  <div>
                    <h3 class="text-lg sm:text-2xl font-bold mb-2 sm:mb-3 text-white">
                      ${isAm ? "ለጋዜጣዊ መግለጫዎችና ለይፋዊ መረጃዎች" : "Press Inquiries & Official Communications"}
                    </h3>
                    <p class="text-blue-100/90 text-xs sm:text-sm leading-relaxed mb-4 sm:mb-5">
                      ${isAm 
                        ? "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን የሚዲያ ክፍል ለጋዜጠኞች፣ ተመራማሪዎችና ለሕዝብ ግንኙነት ጥያቄዎች ይፋዊ መረጃዎችን በፍጥነት ያቀርባል።"
                        : "The ETEF Press & Communications Secretariat provides verified press releases, executive interviews, and empirical transport industry data."}
                    </p>
                    <div class="flex flex-col gap-2 text-xs text-blue-100">
                      <div class="flex items-center gap-2.5">
                        <i class="fa-solid fa-envelope text-[#9bb0db] w-4"></i>
                        <span>media@etef.org.et</span>
                      </div>
                      <div class="flex items-center gap-2.5">
                        <i class="fa-solid fa-phone text-[#9bb0db] w-4"></i>
                        <span>+251 980724573 / +251935986148</span>
                      </div>
                      <div class="flex items-center gap-2.5">
                        <i class="fa-solid fa-location-dot text-[#9bb0db] w-4"></i>
                        <span>Shager City Building, 3rd Floor, B-No: 301, Akaki Kality, Addis Ababa Ethiopia</span>
                      </div>
                    </div>
                  </div>
                  <div class="grid grid-cols-2 sm:flex sm:flex-col gap-2.5 sm:gap-3 sm:items-end">
                    <a href="/contact" class="bg-white hover:bg-[#eef5fd] text-[#00158a] font-bold text-[11px] sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg shadow-md transition no-underline text-center w-full sm:w-auto">
                      <i class="fa-solid fa-paper-plane mr-1.5 sm:mr-2"></i>
                      <span>${isAm ? "መልዕክት ይላኩ" : "Send Press Inquiry"}</span>
                    </a>
                    <a href="/news" class="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold text-[11px] sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg transition no-underline text-center w-full sm:w-auto">
                      <i class="fa-solid fa-newspaper mr-1.5 sm:mr-2"></i>
                      <span>${isAm ? "የዜና ማዕከሉን ይጎብኙ" : "Visit News Room"}</span>
                    </a>
                  </div>
                </div>
              </div>
            </section>

            <!-- READY TO STRENGTHEN CTA BANNER (Figma Uniform) -->
            <section id="other-resources" class="scroll-mt-24 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs mt-10">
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
    ENG: "Document Resources | ETEF",
    "አማ": "የሰነድ ማዕከል | ኢትራአፌ",
  },
  markup: (lang: Lang) => renderDocuments(lang),
};
