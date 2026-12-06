import { renderNavbar, renderFooter, renderMobileToc } from "../layout";
import type { Lang } from "../i18n";

export function renderFaq(lang: Lang): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("/faq", lang)}

    <main class="figma-faq font-sans bg-slate-50/50 pb-20">
      <!-- 1. HERO SECTION (Figma uniform 789px x 186px card + lavender lower strip) -->
      <section class="relative h-[210px] sm:h-[380px] lg:h-[400px] flex items-end overflow-hidden bg-slate-900">
        <img 
          src="/images/faq_hero_torso.jpg" 
          alt="ETEF Advisory and FAQ Center" 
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
                  ${isAm ? "ትክክለኛና ይፋዊ መረጃዎች" : "Find authoritative answers"}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${isAm ? "ተደጋጋሚ ጥያቄዎች" : "Frequently Asked Questions"}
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

      <!-- 2. TWO-COLUMN LAYOUT: Left Sticky Category Lists + Right FAQ Accordions -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          <!-- MOBILE TABLE OF CONTENTS (Condensed button matching ILO mobile template) -->
          ${renderMobileToc(lang, [
            { href: "#all-faq", label: isAm ? "ሁሉም ጥያቄዎች" : "All FAQ", extraClass: "faq-category-btn", attrs: 'data-cat="all"' },
            { href: "#membership-dues", label: isAm ? "አባልነትና ክፍያዎች" : "Membership & Dues", extraClass: "faq-category-btn", attrs: 'data-cat="membership"' },
            { href: "#advocacy-policy", label: isAm ? "ውትወታና ፖሊሲ" : "Advocacy & Policy", extraClass: "faq-category-btn", attrs: 'data-cat="advocacy"' },
            { href: "#partnership-policy", label: isAm ? "አጋርነትና ትብብር" : "Partnership & Poicy", extraClass: "faq-category-btn", attrs: 'data-cat="partnership"' },
            { href: "#training-network", label: isAm ? "ስልጠናና ትስስር" : "Training and Network", extraClass: "faq-category-btn", attrs: 'data-cat="training"' },
            { href: "#others-faq", label: isAm ? "ሌሎች ጥያቄዎች" : "Others", extraClass: "faq-category-btn", attrs: 'data-cat="others"' },
          ])}

          <!-- LEFT STICKY SIDEBAR (Desktop only; Exact Figma: Category Lists + Quick Links) -->
          <aside class="hidden lg:block lg:col-span-3 space-y-2 sticky top-24 z-30" aria-label="FAQ Category Lists">
            <!-- Category Header Badge -->
            <div class="p-3.5 bg-blue-50 border border-blue-200/80 rounded-xl text-xs font-bold text-[#2563eb] uppercase tracking-wider text-center shadow-2xs">
              ${isAm ? "የጥያቄዎች ምድብ ዝርዝር" : "Category Lists"}
            </div>

            <!-- Jump Links -->
            <a href="#all-faq" data-cat="all" class="faq-category-btn w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ሁሉም ጥያቄዎች" : "All FAQ"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
            <a href="#membership-dues" data-cat="membership" class="faq-category-btn w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "አባልነትና ክፍያዎች" : "Membership & Dues"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
            <a href="#advocacy-policy" data-cat="advocacy" class="faq-category-btn w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ውትወታና ፖሊሲ" : "Advocacy & Policy"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
            <a href="#partnership-policy" data-cat="partnership" class="faq-category-btn w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "አጋርነትና ትብብር" : "Partnership & Poicy"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
            <a href="#training-network" data-cat="training" class="faq-category-btn w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ስልጠናና ትስስር" : "Training and Network"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
            <a href="#others-faq" data-cat="others" class="faq-category-btn w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ሌሎች ጥያቄዎች" : "Others"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
          </aside>

          <!-- RIGHT MAIN CONTENT AREA (Figma Exact Knowledge Desk) -->
          <div class="lg:col-span-9 space-y-8">
            
            <!-- HEADER CONTAINER (Figma Group 153) -->
            <div id="all-faq" class="scroll-mt-24 space-y-2 pb-4 border-b border-slate-200/80">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span class="text-xs font-bold text-[#2563eb] uppercase tracking-wider block mb-1">
                    ${isAm ? "የኢትራአፌ የዕውቀት ማዕከል" : "Federation Knowledge Desk"}
                  </span>
                  <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    ${isAm ? "ተደጋግመው የሚጠየቁ ጥያቄዎች" : "Frequently Asked Questions"}
                  </h2>
                </div>

                <!-- Search Input -->
                <div class="relative w-full sm:w-72">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <i class="fa-solid fa-magnifying-glass text-slate-400 text-xs"></i>
                  </div>
                  <input 
                    type="text" 
                    id="faq-search-input" 
                    placeholder="${isAm ? "ጥያቄዎችን ይፈልጉ..." : "Search questions..."}" 
                    class="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] outline-none transition bg-white text-xs text-slate-800 shadow-2xs"
                  />
                </div>
              </div>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                ${isAm 
                  ? "ስለ ኢትራአፌ አባልነት መስፈርቶች፣ የፖሊሲና ሕግ ውትወታ፣ የኮሪደር እንቅስቃሴ እና የትራንስፖርት ዘርፍ አገልግሎቶች ይፋዊና አስተማማኝ መልሶችን እዚህ ያግኙ።" 
                  : "Find authoritative answers regarding ETEF membership criteria, policy and regulatory advocacy, and transport sector services"}
              </p>
            </div>

            <!-- FAQ ACCORDION LIST -->
            <div id="faq-accordion-list" class="space-y-3.5">
              
              <!-- 1. ETEF Statutory Mandate (Figma exact) -->
              <div data-category="advocacy" class="faq-item bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-all duration-200">
                <button type="button" class="faq-accordion-header w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition cursor-pointer border-none bg-transparent">
                  <span class="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    ${isAm ? "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን (ኢትራአፌ) ምንድን ነው? ሕጋዊ ስልጣኑስ?" : "What is ETEF and what is its statutory mandate?"}
                  </span>
                  <div class="faq-icon w-7 h-7 rounded-full bg-blue-50 text-[#2563eb] flex items-center justify-center shrink-0 transition-transform duration-200">
                    <i class="fa-solid fa-chevron-up text-xs"></i>
                  </div>
                </button>
                <div class="faq-accordion-content px-4 sm:px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
                  ${isAm 
                    ? "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን (ኢትራአፌ) በኢፌዴሪ ሕገ-መንግሥት አንቀጽ 31 እና በአሠሪና ሠራተኛ አዋጅ ቁጥር 1156/2012 መሠረት ግንቦት 4 ቀን 2010 ዓ.ም. በይፋ የተመዘገበ ብሔራዊ የከፍተኛ አሠሪዎች ፌዴሬሽን ነው። በ17 አባል ማኅበራትና ከ6,652 በላይ የትራንስፖርት አሠሪዎች የተመሰረተ ሲሆን፣ ከመንግሥትና ከሠራተኞች ማኅበራት ጋር በሚደረጉ የሦስትዮሽ ውይይቶች የትራንስፖርት አሠሪዎችን ብቸኛ ሕጋዊ ድምፅ ሆኖ ይወክላል።" 
                    : "The Ethiopian Transport Employers Federation (ETEF) is the statutory apex federation representing commercial transport employers, freight carriers, passenger transit operators, and regional associations across Ethiopia. Certified under FDRE Constitution Article 31 and Labor Proclamation No. 1156/2012, ETEF is the sole official voice for transport employers in tripartite social dialogue with the Ethiopian government and labor syndicates."}
                </div>
              </div>

              <!-- 2. Eligibility (Figma exact) -->
              <div id="membership-dues" data-category="membership" class="faq-item bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-all duration-200">
                <button type="button" class="faq-accordion-header w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition cursor-pointer border-none bg-transparent">
                  <span class="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    ${isAm ? "የኢትራአፌ አባል ለመሆን ማን ብቁ ነው?" : "Who is eligible to join ETEF?"}
                  </span>
                  <div class="faq-icon w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 transition-transform duration-200">
                    <i class="fa-solid fa-chevron-down text-xs"></i>
                  </div>
                </button>
                <div class="faq-accordion-content hidden px-4 sm:px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
                  ${isAm 
                    ? "በኢትዮጵያ ውስጥ በሕጋዊ መንገድ የተመዘገበ ማንኛውም የትራንስፖርት አሠሪዎች ማኅበር፣ የደረቅ ወይም የፈሳሽ ጭነት ትራንስፖርት ድርጅት፣ የሕዝብ ማመላለሻ ኦፕሬተር፣ የሎጂስቲክስና መልቲሞዳል ኩባንያ የፌዴሬሽኑ አባል ለመሆን ማመልከት ይችላል። አመልካቾች ሕጋዊ የንግድ ምዝገባና ፈቃድ፣ የታደሰ የታክስ ማረጋገጫ፣ እና የአባልነት ማመልከቻ ሰነዶችን ማቅረብ ይኖርባቸዋል።" 
                    : "Any legally registered commercial transport employers' association, sector entity, freight transport company, passenger transport fleet operator, logistics provider, or multimodal carrier operating in Ethiopia is eligible to apply for statutory membership. Applicants must possess a valid business license, taxpayer registration, and authorized organizational endorsement."}
                </div>
              </div>

              <!-- 3. Legal Protection (Figma exact) -->
              <div id="advocacy-policy" data-category="advocacy" class="faq-item bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-all duration-200">
                <button type="button" class="faq-accordion-header w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition cursor-pointer border-none bg-transparent">
                  <span class="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    ${isAm ? "ኢትራአፌ ለአባላቱ ምን ዓይነት ሕጋዊ ጥበቃ ያደርጋል?" : "What legal protection does eTEF provide to members?"}
                  </span>
                  <div class="faq-icon w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 transition-transform duration-200">
                    <i class="fa-solid fa-chevron-down text-xs"></i>
                  </div>
                </button>
                <div class="faq-accordion-content hidden px-4 sm:px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
                  ${isAm 
                    ? "ኢትራአፌ አባላቱን በፌዴራል ፍርድ ቤቶች፣ በሠራተኛ ክርክር አወሳኝ ቦርዶችና በሦስትዮሽ ምክር ቤቶች ወክሎ ይሟገታል። አባላትን ከተገቢው ውጭ ከሚጣሉ የቁጥጥር ቅጣቶች፣ ሕገ-ወጥ የተሽከርካሪ መታገዶች፣ ተገቢ ካልሆኑ የተርሚናል ክፍያዎችና ከአድማዎች በመጠበቅ የሕግና የኢኮኖሚ መብቶቻቸውን ያስጠብቃል።" 
                    : "ETEF represents members before federal courts, labor conciliation boards, and tripartite tribunals. We safeguard commercial transport employers against unfair regulatory encumbrances, unlawful detention of vehicles, arbitrary terminal fees, and illegal work stoppages under Labor Proclamation No. 1156/2012."}
                </div>
              </div>

              <!-- 4. Collective Bargaining (Figma exact) -->
              <div data-category="advocacy" class="faq-item bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-all duration-200">
                <button type="button" class="faq-accordion-header w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition cursor-pointer border-none bg-transparent">
                  <span class="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    ${isAm ? "የጋራ ድርድር ስምምነቶች እንዴት ይደራደራሉ?" : "How are collective bargaining arguments negotiated?"}
                  </span>
                  <div class="faq-icon w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 transition-transform duration-200">
                    <i class="fa-solid fa-chevron-down text-xs"></i>
                  </div>
                </button>
                <div class="faq-accordion-content hidden px-4 sm:px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
                  ${isAm 
                    ? "ኢትራአፌ የትራንስፖርት ዘርፉን አሠሪዎች በመወከል ከኢትዮጵያ ሠራተኛ ማኅበራት ኮንፌዴሬሽን (ኢሠማኮ) እና ከትራንስፖርት ሠራተኞች ማኅበራት ጋር በብሔራዊና በዘርፍ ደረጃ የጋራ ድርድር ያደርጋል። የሥራ ሰዓት፣ የአበል፣ የደህንነት መመሪያዎችንና የሙያ ደረጃዎችን ያካተቱ ሚዛናዊ ስምምነቶችን በማዘጋጀት የኢንዱስትሪ ሰላምን ያረጋግጣል።" 
                    : "ETEF leads collective bargaining negotiations at the national and sectoral levels in partnership with transport worker unions and the Ministry of Labor and Skills (MOLS), establishing standardized, fair wage and transit shift conditions that prevent wildcat strikes and ensure sustainable industrial peace."}
                </div>
              </div>

              <!-- 5. Training Attendance (Figma exact) -->
              <div id="training-network" data-category="training" class="faq-item bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-all duration-200">
                <button type="button" class="faq-accordion-header w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition cursor-pointer border-none bg-transparent">
                  <span class="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    ${isAm ? "በኢትራአፌ ስልጠናዎች ላይ እንዴት መሳተፍ ይቻላል?" : "How to attend the training?"}
                  </span>
                  <div class="faq-icon w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 transition-transform duration-200">
                    <i class="fa-solid fa-chevron-down text-xs"></i>
                  </div>
                </button>
                <div class="faq-accordion-content hidden px-4 sm:px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
                  ${isAm 
                    ? "ኢትራአፌ በተከታታይ የተሽከርካሪ ስምሪት አስተዳደር፣ የቅድመ-ጉዞ ቴክኒክ ምርመራ፣ የትራንስፖርት ሕጎችና የደህንነት ስልጠናዎችን ያዘጋጃል። የአባል ማኅበራት አመራሮችና ሠራተኞች በኢትራአፌ ድረ-ገጽ ፖርታል በኩል ወይም በኢሜይል training@etef.org.et በመመዝገብ መሳተፍ ይችላሉ።" 
                    : "ETEF regularly organizes professional capacity-building workshops, technical fleet management seminars, and transport safety certifications. Member organizations and their managerial staff can register online through the ETEF Member Portal or by contacting the Training Directorate at training@etef.org.et."}
                </div>
              </div>

              <!-- 6. Partnership & Policy Collaboration (Figma exact) -->
              <div id="partnership-policy" data-category="partnership" class="faq-item bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-all duration-200">
                <button type="button" class="faq-accordion-header w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition cursor-pointer border-none bg-transparent">
                  <span class="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    ${isAm ? "የልማት አጋሮች፣ ባንኮች ወይም የቴክኖሎጂ አቅራቢዎች ከኢትራአፌ ጋር እንዴት ይተባበራሉ?" : "How can strategic partners and technology providers collaborate with ETEF?"}
                  </span>
                  <div class="faq-icon w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 transition-transform duration-200">
                    <i class="fa-solid fa-chevron-down text-xs"></i>
                  </div>
                </button>
                <div class="faq-accordion-content hidden px-4 sm:px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
                  ${isAm 
                    ? "ኢትራአፌ ከዓለም አቀፍ የሥራ ድርጅት (ILO)፣ ከመንግሥት ተቋማት፣ ከፋይናንስ ተቋማትና ከግል ቴክኖሎጂ አቅራቢዎች ጋር በጋራ ይሰራል፤ አጋሮች የትራንስፖርት ዘርፉን ዘመናዊ ለማድረግ፣ የኢንሹራንስና የብድር አገልግሎቶችን ለማቅረብ ወይም የጋራ ፕሮጀክቶችን ለመተግበር በድረ-ገጹ በኩል ወይም በአካል በዋናው መስሪያ ቤት የትብብር ጥያቄ ማቅረብ ይችላሉ።" 
                    : "ETEF collaborates closely with international institutions like the International Labour Organization (ILO), commercial banks, insurance syndicates, and digital fleet tracking providers. Prospective partners can submit institutional proposals directly to partnership@etef.org.et or via the Partner With Us portal."}
                </div>
              </div>

              <!-- 7. Online Membership Application Process (Others) -->
              <div id="others-faq" data-category="others" class="faq-item bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-all duration-200">
                <button type="button" class="faq-accordion-header w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition cursor-pointer border-none bg-transparent">
                  <span class="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    ${isAm ? "የአባልነት ማመልከቻን በበይነመረብ ሙሉ በሙሉ ማጠናቀቅ ይቻላል?" : "Can transport employers complete the membership application online?"}
                  </span>
                  <div class="faq-icon w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 transition-transform duration-200">
                    <i class="fa-solid fa-chevron-down text-xs"></i>
                  </div>
                </button>
                <div class="faq-accordion-content hidden px-4 sm:px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
                  ${isAm 
                    ? "አዎ! አዲሱ የኢትራአፌ ዲጂታል የአባልነት ሥርዓት አመልካቾች በአካል ወደ ዋናው ቢሮ ሳይሄዱ በድረ-ገጹ ላይ አካውንት በመክፈት፣ አስፈላጊ መረጃዎችን በመሙላት፣ የዲጂታል ፊርማና ማህተም በማከል፣ የታተመ የሚመስል A4 PDF ሰነድ በማመንጨትና በማስገባት ሙሉ ሂደቱን እንዲያጠናቅቁ ያስችላቸዋል።" 
                    : "Yes! ETEF's modernized digital registration workflow enables transport employers to create an account, fill out the statutory application, sign and apply organizational stamps digitally, generate a printable official A4 PDF, and track approval status directly without visiting the secretariat in person."}
                </div>
              </div>

            </div>

            <!-- FIGMA EXACT PAGINATION CONTROL (Next Previous control) -->
            <div class="flex items-center justify-center gap-1 sm:gap-2 pt-6 pb-2" aria-label="FAQ Pagination">
              <button type="button" class="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold transition shadow-2xs cursor-pointer flex items-center gap-1">
                <i class="fa-solid fa-chevron-left text-[10px]"></i>
                <span>Prev</span>
              </button>

              <button type="button" class="w-9 h-9 rounded-lg bg-[#2563eb] text-white text-xs font-bold transition shadow-xs cursor-pointer border-none flex items-center justify-center">
                1
              </button>
              <button type="button" class="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-2xs cursor-pointer flex items-center justify-center">
                2
              </button>
              <button type="button" class="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-2xs cursor-pointer flex items-center justify-center">
                3
              </button>
              <span class="w-8 h-9 text-slate-400 text-xs font-bold flex items-center justify-center">...</span>
              <button type="button" class="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-2xs cursor-pointer flex items-center justify-center">
                7
              </button>

              <button type="button" class="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold transition shadow-2xs cursor-pointer flex items-center gap-1">
                <span>Next</span>
                <i class="fa-solid fa-chevron-right text-[10px]"></i>
              </button>
            </div>

            <!-- INQUIRY SUBMISSION CARD -->
            <div id="inquiry-form" class="bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded-2xl border border-blue-200 p-6 sm:p-8 mt-8">
              <div class="max-w-xl">
                <span class="text-[11px] font-bold text-[#2563eb] uppercase tracking-wider block mb-1">
                  ${isAm ? "ተጨማሪ ማብራሪያ ይፈልጋሉ?" : "STILL HAVE QUESTIONS?"}
                </span>
                <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mb-2">
                  ${isAm ? "ለኢትራአፌ የዕውቀት ዴስክ ጥያቄዎን ይላኩ" : "Submit an Inquiry to the Knowledge Desk"}
                </h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                  ${isAm 
                    ? "የሚፈልጉትን ምላሽ ካላገኙ የጥያቄዎን ዝርዝር ይላኩልን፤ የሕግና ቴክኒክ ባለሙያዎቻችን በ24 የሥራ ሰዓታት ውስጥ ይመልሱልዎታል።" 
                    : "Can't find the answer you need? Send your specific query to our secretariat advisors and legal counsel."}
                </p>

                <form id="faq-inquiry-form" novalidate class="space-y-3">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <input 
                        type="text" 
                        name="name"
                        required 
                        placeholder="${isAm ? "ሙሉ ስም" : "Your Name"}" 
                        class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:ring-2 focus:ring-[#2563eb]"
                      />
                    </div>
                    <div>
                      <input 
                        type="email" 
                        name="email"
                        required 
                        placeholder="${isAm ? "ኢሜይል አድራሻ" : "Email Address"}" 
                        class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:ring-2 focus:ring-[#2563eb]"
                      />
                    </div>
                  </div>
                  <div>
                    <textarea 
                      name="question"
                      rows="3" 
                      required 
                      placeholder="${isAm ? "ጥያቄዎን እዚህ ይፃፉ..." : "Enter your question in detail..."}" 
                      class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:ring-2 focus:ring-[#2563eb]"
                    ></textarea>
                  </div>
                  <button type="submit" class="px-6 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer border-none flex items-center gap-2">
                    <i class="fa-solid fa-paper-plane text-xs"></i>
                    <span>${isAm ? "ጥያቄውን ላክ" : "Submit Question"}</span>
                  </button>
                </form>
                <p id="faq-inquiry-feedback" class="hidden text-xs font-bold text-emerald-700 mt-3 flex items-center gap-1.5">
                  <i class="fa-solid fa-circle-check"></i>
                  <span>${isAm ? "እናመሰግናለን! ጥያቄዎ ደርሶናል፤ በቅርቡ ምላሽ እንሰጣለን።" : "Thank you! Your question has been delivered to the secretariat."}</span>
                </p>
              </div>
            </div>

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
    ENG: "Frequently Asked Questions - Ethiopian Transport Employers Federation",
    "አማ": "ተደጋጋሚ ጥያቄዎች - የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  },
  markup: {
    ENG: renderFaq("ENG"),
    "አማ": renderFaq("አማ"),
  },
};
