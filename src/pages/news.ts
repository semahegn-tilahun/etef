import { renderNavbar, renderFooter, renderMobileToc } from "../layout";
import type { Lang } from "../i18n";

export function renderNews(lang: Lang): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("/news", lang)}

    <main class="figma-news font-sans bg-slate-50/50 pb-20">
      <!-- 1. HERO SECTION (Figma exact flush at left: 0 with polygon notch) -->
      <section class="relative flex flex-col sm:flex-row sm:items-end sm:h-[380px] lg:h-[400px] overflow-hidden bg-slate-900">
        <img 
          src="/images/news_hero_media.jpg" 
          alt="ETEF Press & Media Center" 
          class="w-full aspect-[16/9] sm:aspect-auto sm:absolute sm:inset-0 sm:h-full object-cover object-center filter brightness-[0.88]" 
        />

        <!-- Horizontal light-lavender translucent accent strip below dark blue card -->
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
                  ${isAm ? "የመልቲሚዲያና የዜና ክፍል" : "Multimedia Room"}
                </h1>
              </div>
              
              <!-- Social Media Strip -->
              <div class="relative z-10 flex items-center gap-4 text-white text-xs sm:text-base pb-0.5 sm:pb-1">
                <a href="https://t.me" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Telegram"><i class="fa-brands fa-telegram"></i></a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
                <a href="https://x.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Twitter"><i class="fa-brands fa-x-twitter"></i></a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. TWO-COLUMN LAYOUT: Left Sticky Sidebar + Right Content Sections -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          <!-- MOBILE TABLE OF CONTENTS (Condensed button matching ILO mobile template) -->
          ${renderMobileToc(lang, [
            { href: "#news-section", label: isAm ? "ዜናዎች" : "News" },
            { href: "#articles-section", label: isAm ? "ጽሑፎችና ዕይታዎች" : "Articles" },
            { href: "#policies-section", label: isAm ? "ፖሊሲዎችና መግለጫዎች" : "Policies & Statements" },
            { href: "#multimedia-section", label: isAm ? "ቪዲዮዎችና ፎቶዎች" : "Videos & Photos" },
            { href: "#media-contact-section", label: isAm ? "የሚዲያ ግንኙነት" : "Contact for Media" },
            { href: "#newsletter-section", label: isAm ? "የዜና መጽሔት" : "News Letters" },
          ])}

          <!-- LEFT STICKY SIDEBAR (Desktop only; Exact Figma Quick-Jump Pills) -->
          <aside class="hidden lg:block lg:col-span-3 space-y-2 sticky top-24 z-30" aria-label="Media Quick Links">
            <a href="#news-section" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ዜናዎች" : "News"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
            <a href="#articles-section" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ጽሑፎችና ዕይታዎች" : "Articles"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
            <a href="#policies-section" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ፖሊሲዎችና መግለጫዎች" : "Policies & Statements"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
            <a href="#multimedia-section" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ቪዲዮዎችና ፎቶዎች" : "Videos & Photos"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
            <a href="#media-contact-section" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "የሚዲያ ግንኙነት" : "Contact for Media"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
            <a href="#newsletter-section" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#2563eb] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "የዜና መጽሔት" : "News Letters"}</span>
              <span class="text-slate-500 group-hover:text-[#2563eb] font-bold text-sm">↓</span>
            </a>
          </aside>

          <!-- RIGHT MAIN CONTENT AREA -->
          <div class="lg:col-span-9 space-y-16">

            <!-- SECTION 1: LATEST NEWS (Figma: Latest News) -->
            <section id="news-section" class="scroll-mt-24 space-y-6">
              <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-slate-200/80">
                <div>
                  <span class="text-xs font-bold text-[#2563eb] uppercase tracking-wider block mb-1">
                    ${isAm ? "ይፋዊ መረጃዎች" : "OFFICIAL BULLETINS"}
                  </span>
                  <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    ${isAm ? "ወቅታዊ ዜናዎች" : "Latest News"}
                  </h2>
                </div>

                <!-- Search Bar -->
                <div class="relative w-full md:w-72">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <i class="fa-solid fa-magnifying-glass text-slate-400 text-xs"></i>
                  </div>
                  <input 
                    type="text" 
                    id="news-search-input" 
                    placeholder="${isAm ? "ዜናዎችን ይፈልጉ..." : "Search bulletins & news..."}" 
                    class="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] outline-none transition bg-white text-xs text-slate-800 shadow-2xs"
                  />
                </div>
              </div>

              <!-- Category Filter Pills -->
              <div class="flex flex-wrap gap-2">
                <button type="button" data-category="all" class="news-filter-btn px-4 py-1.5 bg-[#2563eb] text-white font-semibold text-xs rounded-full shadow-2xs transition cursor-pointer border-none">
                  ${isAm ? "ሁሉም ዜናዎች" : "All News"}
                </button>
                <button type="button" data-category="association" class="news-filter-btn px-4 py-1.5 bg-white text-slate-600 hover:bg-slate-50 font-semibold text-xs rounded-full border border-slate-200 transition cursor-pointer">
                  ${isAm ? "የማኅበራት ዜና" : "Associations News"}
                </button>
                <button type="button" data-category="industry" class="news-filter-btn px-4 py-1.5 bg-white text-slate-600 hover:bg-slate-50 font-semibold text-xs rounded-full border border-slate-200 transition cursor-pointer">
                  ${isAm ? "የኢንዱስትሪ ዕይታዎች" : "Industry Insights"}
                </button>
                <button type="button" data-category="safety" class="news-filter-btn px-4 py-1.5 bg-white text-slate-600 hover:bg-slate-50 font-semibold text-xs rounded-full border border-slate-200 transition cursor-pointer">
                  ${isAm ? "ደህንነትና ሙያ" : "Safety & Skills"}
                </button>
                <button type="button" data-category="events" class="news-filter-btn px-4 py-1.5 bg-white text-slate-600 hover:bg-slate-50 font-semibold text-xs rounded-full border border-slate-200 transition cursor-pointer">
                  ${isAm ? "ክስተቶችና ውይይቶች" : "Events & Social Dialogue"}
                </button>
              </div>

              <!-- News Articles Grid -->
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <!-- Card 1 -->
                <article data-article-id="safer-journeys" data-category="safety" class="news-card article-modal-trigger bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col group cursor-pointer">
                  <div class="h-44 overflow-hidden bg-slate-100 relative">
                    <img src="/images/news_mechanic_tire.jpg" alt="Fleet Inspection" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  </div>
                  <div class="p-5 flex flex-col flex-grow justify-between">
                    <div>
                      <div class="flex items-center gap-2 text-[11px] font-medium mb-2">
                        <span class="text-[#2563eb] font-bold">${isAm ? "ደህንነትና ሙያ" : "Safety & Skills"}</span>
                        <span class="w-1 h-1 rounded-full bg-slate-300"></span>
                        <span class="text-slate-400">Sep 27, 2026</span>
                      </div>
                      <h3 class="text-sm font-bold text-slate-900 mb-2 group-hover:text-[#2563eb] transition leading-snug">
                        ${isAm ? "አስተማማኝ ጉዞ የሚጀምረው ሞተሩ ከመነሳቱ በፊት ነው" : "A practical look at preventative maintenance checklists"}
                      </h3>
                      <p class="text-slate-600 text-xs line-clamp-2 leading-relaxed mb-4">
                        ${isAm ? "የቅድመ-ስምሪት ቴክኒክ ምርመራዎችን በተቋማዊ ደረጃ ተግባራዊ ማድረግ የሚያስገኘው የደህንነት ጥቅም።" : "Why standard pre-departure inspections and routine maintenance reduce mechanical failure on commercial transport routes."}
                      </p>
                    </div>
                    <button type="button" data-article-id="safer-journeys" class="article-modal-trigger text-[#2563eb] text-xs font-bold inline-flex items-center gap-1.5 hover:text-[#1d4ed8] transition w-max bg-transparent border-none p-0 cursor-pointer">
                      <span>${isAm ? "ሙሉውን ያንብቡ" : "Read More"}</span>
                      <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                    </button>
                  </div>
                </article>

                <!-- Card 2 -->
                <article data-article-id="employer-voice" data-category="association" class="news-card article-modal-trigger bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col group cursor-pointer">
                  <div class="h-44 overflow-hidden bg-slate-100 relative">
                    <img src="/images/news_association_meeting.jpg" alt="Association Leadership" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  </div>
                  <div class="p-5 flex flex-col flex-grow justify-between">
                    <div>
                      <div class="flex items-center gap-2 text-[11px] font-medium mb-2">
                        <span class="text-[#2563eb] font-bold">${isAm ? "የማኅበራት ዜና" : "Associations News"}</span>
                        <span class="w-1 h-1 rounded-full bg-slate-300"></span>
                        <span class="text-slate-400">Oct 20, 2026</span>
                      </div>
                      <h3 class="text-sm font-bold text-slate-900 mb-2 group-hover:text-[#2563eb] transition leading-snug">
                        ${isAm ? "የትራንስፖርት አሠሪዎችን ድምፅ በፖሊሲ መድረኮች ማሰማት" : "How active member feedback channels help craft effective submissions"}
                      </h3>
                      <p class="text-slate-600 text-xs line-clamp-2 leading-relaxed mb-4">
                        ${isAm ? "የአባላት የጋራ ሃሳብና ቅሬታ በሦስትዮሽ የዘርፍ ድርድሮች ውስጥ እንዴት ውጤታማ ውሳኔዎችን እንደሚያመጣ።" : "Consolidating fleet owner feedback during national tripartite policy drafting sessions and commercial tariff reviews."}
                      </p>
                    </div>
                    <button type="button" data-article-id="employer-voice" class="article-modal-trigger text-[#2563eb] text-xs font-bold inline-flex items-center gap-1.5 hover:text-[#1d4ed8] transition w-max bg-transparent border-none p-0 cursor-pointer">
                      <span>${isAm ? "ሙሉውን ያንብቡ" : "Read More"}</span>
                      <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                    </button>
                  </div>
                </article>

                <!-- Card 3 -->
                <article data-article-id="transport-roundtable" data-category="events" class="news-card article-modal-trigger bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col group cursor-pointer">
                  <div class="h-44 overflow-hidden bg-slate-100 relative">
                    <img src="/images/news_roundtable.jpg" alt="Roundtable Forum" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  </div>
                  <div class="p-5 flex flex-col flex-grow justify-between">
                    <div>
                      <div class="flex items-center gap-2 text-[11px] font-medium mb-2">
                        <span class="text-[#2563eb] font-bold">${isAm ? "ክስተቶችና ውይይቶች" : "Events & Social Dialogue"}</span>
                        <span class="w-1 h-1 rounded-full bg-slate-300"></span>
                        <span class="text-slate-400">Jul 22, 2026</span>
                      </div>
                      <h3 class="text-sm font-bold text-slate-900 mb-2 group-hover:text-[#2563eb] transition leading-snug">
                        ${isAm ? "ከብሔራዊ የትራንስፖርት ሦስትዮሽ ፎረም የተገኙ ውጤቶች" : "Outcomes from the National Tripartite Transport Forum"}
                      </h3>
                      <p class="text-slate-600 text-xs line-clamp-2 leading-relaxed mb-4">
                        ${isAm ? "የኢትራአፌ ልዑካን በወደብ ዲመሬጅ ቅነሳና በተቀናጀ የጉምሩክ አገልግሎት ዙሪያ ስምምነት ላይ ደረሱ።" : "Agreements reached between employers, transport unions, and ministry authorities on customs clearances."}
                      </p>
                    </div>
                    <button type="button" data-article-id="transport-roundtable" class="article-modal-trigger text-[#2563eb] text-xs font-bold inline-flex items-center gap-1.5 hover:text-[#1d4ed8] transition w-max bg-transparent border-none p-0 cursor-pointer">
                      <span>${isAm ? "ሙሉውን ያንብቡ" : "Read More"}</span>
                      <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                    </button>
                  </div>
                </article>
              </div>

              <!-- See More Button (Figma exact: See More >>) -->
              <div class="flex justify-center pt-2">
                <a href="#articles-section" class="px-8 py-3 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all no-underline inline-flex items-center gap-2">
                  <span>${isAm ? "ተጨማሪ ዜናዎችን ይመልከቱ" : "See More >>"}</span>
                </a>
              </div>
            </section>

            <!-- SECTION 2: LATEST ARTICLES (Figma: Latest articles) -->
            <section id="articles-section" class="scroll-mt-24 space-y-6 pt-6 border-t border-slate-200/80">
              <div class="pb-2">
                <span class="text-xs font-bold text-[#2563eb] uppercase tracking-wider block mb-1">
                  ${isAm ? "ጥልቅ የዘርፍ ትንታኔዎች" : "THOUGHT LEADERSHIP"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  ${isAm ? "ወቅታዊ ጽሑፎች" : "Latest articles"}
                </h2>
              </div>

              <!-- Big Featured Article Card -->
              <div class="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg border border-slate-200/90 flex flex-col lg:flex-row group cursor-pointer transition duration-300">
                <div class="lg:w-3/5 h-64 lg:h-[340px] overflow-hidden relative">
                  <img src="/images/news_mountain_truck.jpg" alt="Commercial Fleet Highway" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-in-out" />
                </div>
                
                <div class="lg:w-2/5 p-6 sm:p-8 flex flex-col justify-center">
                  <div class="mb-3">
                    <span class="text-xs font-bold tracking-wider text-[#2563eb] uppercase mb-1 block">
                      ${isAm ? "የኢንዱስትሪ ዕይታዎች" : "Industry Perspectives"}
                    </span>
                    <div class="flex items-center gap-2 text-xs text-slate-500">
                      <span>24 September 2026</span>
                      <span class="w-1 h-1 rounded-full bg-slate-300"></span>
                      <span>5 min read</span>
                    </div>
                  </div>
                  
                  <h3 class="text-xl sm:text-2xl font-bold text-slate-900 mb-3 leading-tight group-hover:text-[#2563eb] transition-colors">
                    ${isAm ? "ጠንካራ የትራንስፖርት ኢንዱስትሪን ለመገንባት የጋራ ጉዞ" : "A Shared Road to a Stronger Transport Industry"}
                  </h3>
                  
                  <p class="text-slate-600 text-xs sm:text-sm mb-5 line-clamp-3 leading-relaxed">
                    ${isAm 
                      ? "ገንቢ ውይይት፣ አስተማማኝ የስምሪት ደህንነትና ተቋማዊ የሕግ ድጋፍ ለትራንስፖርት አሠሪዎችና ለሀገራዊ ኢኮኖሚው ያለው ከፍተኛ ፋይዳ።" 
                      : "Why constructive dialogue, safer transit operations, and institutional legal defense matter for transport employers and the national economy."}
                  </p>
                  
                  <div>
                    <button type="button" data-article-id="shared-road" class="article-modal-trigger inline-flex items-center gap-2 px-5 py-2 bg-[#2563eb] text-white rounded-xl text-xs font-bold hover:bg-[#1d4ed8] transition shadow-xs cursor-pointer border-none">
                      <span>${isAm ? "ሙሉውን ያንብቡ" : "Read Full Story"}</span>
                      <i class="fa-solid fa-arrow-right text-xs"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Two Smaller Article Columns -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Article Card 1 -->
                <div class="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between hover:shadow-md transition">
                  <div>
                    <span class="text-[11px] font-bold text-[#2563eb] uppercase tracking-wider block mb-2">Fleet Economics</span>
                    <h4 class="text-base font-bold text-slate-900 mb-2 leading-snug">
                      ${isAm ? "የትራንስፖርት የዕለት ተዕለት የስራ ወጪዎችን መቆጣጠር" : "Managing commercial fleet operating overhead and fuel margins"}
                    </h4>
                    <p class="text-slate-600 text-xs leading-relaxed mb-4">
                      ${isAm ? "ከነዳጅ ወጪ ባሻገር የመለዋወጫ ታሪፎችን፣ የድንበር ቆይታዎችንና የተሽከርካሪ ጥገናን በአግባቡ ማስተዳደር።" : "Operational measures to stabilize transit turnaround times and manage maintenance costs across intercity routes."}
                    </p>
                  </div>
                  <button type="button" data-article-id="everyday-costs" class="article-modal-trigger text-[#2563eb] text-xs font-bold inline-flex items-center gap-1.5 hover:text-[#1d4ed8] transition bg-transparent border-none p-0 cursor-pointer">
                    <span>${isAm ? "ሙሉውን ያንብቡ" : "Read Full Article"}</span>
                    <i class="fa-solid fa-arrow-right text-[10px]"></i>
                  </button>
                </div>

                <!-- Article Card 2 -->
                <div class="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between hover:shadow-md transition">
                  <div>
                    <span class="text-[11px] font-bold text-[#2563eb] uppercase tracking-wider block mb-2">Regulatory Alignment</span>
                    <h4 class="text-base font-bold text-slate-900 mb-2 leading-snug">
                      ${isAm ? "ወደ ፌዴሬሽኑ አባልነት ለመቀላቀል የሚወሰዱ እርምጃዎች" : "Step-by-step guidance for joining the national federation"}
                    </h4>
                    <p class="text-slate-600 text-xs leading-relaxed mb-4">
                      ${isAm ? "የክልል የትራንስፖርት አሠሪ ማኅበራትና የግል ኦፕሬተሮች የፌዴሬሽኑ አባል በመሆን የሚያገኟቸው ሕጋዊ ጥቅሞች።" : "Key eligibility requirements, documentation standards, and statutory legal representation available to registered associations."}
                    </p>
                  </div>
                  <button type="button" data-article-id="meaningful-membership" class="article-modal-trigger text-[#2563eb] text-xs font-bold inline-flex items-center gap-1.5 hover:text-[#1d4ed8] transition bg-transparent border-none p-0 cursor-pointer">
                    <span>${isAm ? "ሙሉውን ያንብቡ" : "Read Full Article"}</span>
                    <i class="fa-solid fa-arrow-right text-[10px]"></i>
                  </button>
                </div>
              </div>

              <!-- See More Button (Figma exact: See More >>) -->
              <div class="flex justify-center pt-2">
                <a href="#policies-section" class="px-8 py-3 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all no-underline inline-flex items-center gap-2">
                  <span>${isAm ? "ተጨማሪ ጽሑፎችን ይመልከቱ" : "See More >>"}</span>
                </a>
              </div>
            </section>

            <!-- SECTION 3: LATEST POLICIES STATEMENTS (Figma: Latest Policies statements) -->
            <section id="policies-section" class="scroll-mt-24 space-y-6 pt-6 border-t border-slate-200/80">
              <div class="pb-2">
                <span class="text-xs font-bold text-[#2563eb] uppercase tracking-wider block mb-1">
                  ${isAm ? "ይፋዊ የሕግና የፖሊሲ መግለጫዎች" : "REGULATORY & TRIPARTITE RELEASES"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  ${isAm ? "ወቅታዊ የፖሊሲ መግለጫዎች" : "Latest Policies statements"}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 mt-1">
                  ${isAm ? "በፌዴሬሽኑ የተዘጋጁ ይፋዊ የፖሊሲ ማቅረቢያዎች፣ የሦስትዮሽ ውሳኔዎችና የትራንስፖርት ሕግ ማሻሻያ ሰነዶች።" : "Statutory submissions, national tripartite consensus declarations, and transport regulatory circulars."}
                </p>
              </div>

              <!-- Policies List -->
              <div class="space-y-4">
                <!-- Policy Item 1 -->
                <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 hover:border-blue-300 transition shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div class="space-y-1.5 max-w-2xl">
                    <div class="flex items-center gap-2">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#2563eb] border border-blue-200 uppercase">Proclamation Circular</span>
                      <span class="text-slate-400 text-xs font-medium">Ginbot 2018 E.C.</span>
                    </div>
                    <h3 class="text-sm sm:text-base font-bold text-slate-900">
                      ${isAm ? "የአሠሪና ሠራተኛ አዋጅ ቁጥር 1156/2012 አፈፃፀም ማዕቀፍ በትራንስፖርት ዘርፍ" : "Labor Proclamation No. 1156/2012 Implementation Framework for Commercial Transport Employers"}
                    </h3>
                    <p class="text-slate-600 text-xs leading-relaxed">
                      ${isAm ? "በአሽከርካሪዎች የስራ ሰዓት፣ የእረፍት ጊዜያትና የጋራ ድርድር ስምምነቶች ዙሪያ የተዘጋጀ የፌዴሬሽኑ ይፋዊ መመሪያ።" : "Federation guidelines protecting employers and drivers regarding statutory transit shifts, rest stops, and binding collective agreements."}
                    </p>
                  </div>
                  <a href="/documents/Labor_Proclamation_1156_2019.pdf" download="Labor_Proclamation_1156_2019.pdf" class="shrink-0 px-4 py-2 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#2563eb] border border-slate-200 hover:border-blue-200 rounded-xl text-xs font-bold transition inline-flex items-center gap-2 no-underline">
                    <i class="fa-solid fa-file-pdf text-red-500 text-sm"></i>
                    <span>${isAm ? "መግለጫውን በፒዲኤፍ አውርድ" : "Download Statement (PDF)"}</span>
                  </a>
                </div>

                <!-- Policy Item 2 -->
                <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 hover:border-blue-300 transition shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div class="space-y-1.5 max-w-2xl">
                    <div class="flex items-center gap-2">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">Tariff Submission</span>
                      <span class="text-slate-400 text-xs font-medium">Hidar 2018 E.C.</span>
                    </div>
                    <h3 class="text-sm sm:text-base font-bold text-slate-900">
                      ${isAm ? "የደረቅ ጭነት ትራንስፖርት ታሪፍ ማሻሻያና የነዳጅ ድጋፍ ማካካሻ የውሳኔ ሃሳብ" : "National Freight Tariff Adjustment & Fuel Price Stabilization Submission"}
                    </h3>
                    <p class="text-slate-600 text-xs leading-relaxed">
                      ${isAm ? "ከትራንስፖርትና ሎጂስቲክስ ሚኒስቴር ጋር የተደረገ የቴክኒክ ጥናትና የተሽከርካሪ መለዋወጫ ወጪ ማካካሻ ማቅረቢያ።" : "Joint economic submission submitted to federal ministries addressing fleet capital expenditures and port demurrage."}
                    </p>
                  </div>
                  <a href="/documents/ETEF_Fuel_Tariff_Position_Paper.pdf" download="ETEF_Fuel_Tariff_Position_Paper.pdf" class="shrink-0 px-4 py-2 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#2563eb] border border-slate-200 hover:border-blue-200 rounded-xl text-xs font-bold transition inline-flex items-center gap-2 no-underline">
                    <i class="fa-solid fa-file-pdf text-red-500 text-sm"></i>
                    <span>${isAm ? "መግለጫውን በፒዲኤፍ አውርድ" : "Download Statement (PDF)"}</span>
                  </a>
                </div>

                <!-- Policy Item 3 -->
                <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 hover:border-blue-300 transition shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div class="space-y-1.5 max-w-2xl">
                    <div class="flex items-center gap-2">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 uppercase">Cross-Border Directive</span>
                      <span class="text-slate-400 text-xs font-medium">Meskerem 2019 E.C.</span>
                    </div>
                    <h3 class="text-sm sm:text-base font-bold text-slate-900">
                      ${isAm ? "የኢትዮ-ጅቡቲና የበርበራ የኮሪደር ስምሪት ደህንነት የጋራ ስምምነት" : "Bilateral Cross-Border Transit Security and Customs Clearance Protocols"}
                    </h3>
                    <p class="text-slate-600 text-xs leading-relaxed">
                      ${isAm ? "ድንበር ተሻጋሪ ከባድ የጭነት ተሽከርካሪዎች የፍተሻ ሰዓት ቅነሳና የአሽከርካሪዎች ደህንነት ማስጠበቂያ ማዕቀፍ።" : "Consolidated customs fast-tracking procedures and regional transit safety protocols agreed with border authorities."}
                    </p>
                  </div>
                  <a href="/documents/Commercial_Transport_Directive_45.pdf" download="Commercial_Transport_Directive_45.pdf" class="shrink-0 px-4 py-2 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#2563eb] border border-slate-200 hover:border-blue-200 rounded-xl text-xs font-bold transition inline-flex items-center gap-2 no-underline">
                    <i class="fa-solid fa-file-pdf text-red-500 text-sm"></i>
                    <span>${isAm ? "መግለጫውን በፒዲኤፍ አውርድ" : "Download Statement (PDF)"}</span>
                  </a>
                </div>
              </div>
            </section>

            <!-- SECTION 4: MULTIMEDIA RESOURCE (Figma: Multimedia Resource) -->
            <section id="multimedia-section" class="scroll-mt-24 space-y-6 pt-6 border-t border-slate-200/80">
              <div class="pb-2">
                <span class="text-xs font-bold text-[#2563eb] uppercase tracking-wider block mb-1">
                  ${isAm ? "የቪዲዮና የምስል ማዕከል" : "AUDIOVISUAL ARCHIVES"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  ${isAm ? "የመልቲሚዲያ ሀብቶች" : "Multimedia Resource"}
                </h2>
              </div>

              <!-- Video Player & Gallery Container -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Video Player Card -->
                <div class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs flex flex-col">
                  <div class="relative bg-slate-900 h-52 sm:h-60 flex items-center justify-center group overflow-hidden">
                    <img src="/images/news_conference.jpg" alt="ETEF Video Coverage" class="w-full h-full object-cover filter brightness-[0.7] group-hover:scale-105 transition duration-500" />
                    <!-- Play Button Overlay -->
                    <div class="absolute inset-0 flex items-center justify-center">
                      <div class="w-16 h-16 rounded-full bg-[#2563eb]/90 group-hover:bg-[#2563eb] text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform cursor-pointer">
                        <i class="fa-solid fa-play text-xl ml-1"></i>
                      </div>
                    </div>
                    <span class="absolute bottom-3 right-3 bg-black/70 text-white text-[11px] font-bold px-2.5 py-1 rounded-md backdrop-blur-xs">14:28</span>
                  </div>
                  <div class="p-5 flex flex-col justify-between flex-grow">
                    <div>
                      <h4 class="text-sm font-bold text-slate-900 mb-1 leading-snug">
                        ${isAm ? "የኢትራአፌ ጠቅላላ ጉባዔ እና የቦርድ አመራሮች ይፋዊ መግለጫ" : "General Assembly Documentary: Safeguarding Transport Sector Interests"}
                      </h4>
                      <p class="text-slate-600 text-xs leading-relaxed mb-3">
                        ${isAm ? "ከ17 አባል ማኅበራት የተውጣጡ ከ6,652 በላይ የትራንስፖርት ባለቤቶች የተሳተፉበት ታሪካዊ ጉባዔ ሙሉ ሽፋን።" : "Full coverage of the national convention uniting 17 member associations and over 6,652 commercial operators."}
                      </p>
                    </div>
                    <span class="text-xs text-[#2563eb] font-bold inline-flex items-center gap-1.5 cursor-pointer">
                      <i class="fa-solid fa-circle-play text-xs"></i>
                      <span>${isAm ? "ቪዲዮውን ይመልከቱ" : "Watch Full Video"}</span>
                    </span>
                  </div>
                </div>

                <!-- Photo Gallery Card -->
                <div class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs flex flex-col">
                  <div class="grid grid-cols-2 h-52 sm:h-60 gap-0.5 bg-slate-100">
                    <img src="/images/news_office_admin.jpg" alt="Admin Assembly" class="w-full h-full object-cover" />
                    <img src="/images/news_workshop_records.jpg" alt="Fleet Workshop" class="w-full h-full object-cover" />
                    <img src="/images/news_logistics_hub.jpg" alt="Logistics Terminal" class="w-full h-full object-cover" />
                    <img src="/images/news_roundtable.jpg" alt="Tripartite Council" class="w-full h-full object-cover" />
                  </div>
                  <div class="p-5 flex flex-col justify-between flex-grow">
                    <div>
                      <h4 class="text-sm font-bold text-slate-900 mb-1 leading-snug">
                        ${isAm ? "የኢትራአፌ የፎቶ ማህደርና የታሪክ ገጾች" : "Official Photo Archives: Federation Delegations & Field Assemblies"}
                      </h4>
                      <p class="text-slate-600 text-xs leading-relaxed mb-3">
                        ${isAm ? "የቦርድ ስብሰባዎች፣ የአባላት ማኅበራት የምክክር መድረኮችና የአውደ ርዕይ ይፋዊ ፎቶዎች።" : "High-resolution photo coverage from regional summits, member consultations, exhibitions, and ministerial forums."}
                      </p>
                    </div>
                    <a href="/gallery" class="text-xs text-[#2563eb] font-bold inline-flex items-center gap-1.5 no-underline hover:text-[#1d4ed8]">
                      <i class="fa-solid fa-images text-xs"></i>
                      <span>${isAm ? "ወደ ፎቶ ማዕከል ይሂዱ" : "Explore Photo Gallery >>"}</span>
                    </a>
                  </div>
                </div>
              </div>

              <!-- See More Button (Figma exact: See More >>) -->
              <div class="flex justify-center pt-2">
                <a href="/gallery" class="px-8 py-3 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all no-underline inline-flex items-center gap-2">
                  <span>${isAm ? "ተጨማሪ ሚዲያዎችን ይመልከቱ" : "See More >>"}</span>
                </a>
              </div>
            </section>

            <!-- SECTION 5: CONTACT FOR MEDIA (Figma: Contact for Media) -->
            <section id="media-contact-section" class="scroll-mt-24 space-y-6 pt-6 border-t border-slate-200/80">
              <div class="pb-2">
                <span class="text-xs font-bold text-[#2563eb] uppercase tracking-wider block mb-1">
                  ${isAm ? "የፕሬስና የሚዲያ ዴስክ" : "PRESS OFFICE & ACCREDITATION"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  ${isAm ? "የሚዲያ ግንኙነት" : "Contact for Media"}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 mt-1">
                  ${isAm ? "ለጋዜጠኞች፣ ለሚዲያ ተቋማትና ለዘርፍ ተመራማሪዎች የተዘጋጀ ይፋዊ የመገናኛ ዴስክ።" : "Direct inquiries, interview requests, and official statements for journalists and industry analysts."}
                </p>
              </div>

              <!-- Media Contact Info Card -->
              <div class="bg-gradient-to-br from-blue-50 to-slate-50 rounded-2xl border border-blue-200/90 p-6 sm:p-8">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <!-- Col 1: Spokesperson -->
                  <div class="space-y-2">
                    <div class="w-10 h-10 rounded-xl bg-[#2563eb] text-white flex items-center justify-center text-base mb-3 shadow-sm">
                      <i class="fa-solid fa-bullhorn"></i>
                    </div>
                    <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">${isAm ? "ይፋዊ ቃል አቀባይ" : "Official Spokesperson"}</h4>
                    <p class="text-sm font-bold text-slate-900 leading-snug">
                      ${isAm ? "የኮሙኒኬሽንና የሚዲያ ዳይሬክቶሬት" : "Communications & Media Directorate"}
                    </p>
                    <p class="text-xs text-slate-600">ETEF Secretariat Headquarters</p>
                  </div>

                  <!-- Col 2: Direct Contact -->
                  <div class="space-y-2">
                    <div class="w-10 h-10 rounded-xl bg-[#2563eb] text-white flex items-center justify-center text-base mb-3 shadow-sm">
                      <i class="fa-solid fa-phone"></i>
                    </div>
                    <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">${isAm ? "የፕሬስ ስልክ" : "Press Hotline"}</h4>
                    <p class="text-sm font-bold text-slate-900 leading-snug">
                      <a href="tel:+251980724573" class="hover:text-[#2563eb] transition no-underline text-inherit">+251 980 724 573</a>
                    </p>
                    <p class="text-xs text-slate-600">
                      <a href="tel:+251935986148" class="hover:text-[#2563eb] transition no-underline text-inherit">+251 935 986 148</a>
                    </p>
                  </div>

                  <!-- Col 3: Email Inquiries -->
                  <div class="space-y-2">
                    <div class="w-10 h-10 rounded-xl bg-[#2563eb] text-white flex items-center justify-center text-base mb-3 shadow-sm">
                      <i class="fa-solid fa-envelope"></i>
                    </div>
                    <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">${isAm ? "የፕሬስ ኢሜይል" : "Press Email"}</h4>
                    <p class="text-sm font-bold text-slate-900 leading-snug">
                      <a href="mailto:media@etef.org.et" class="hover:text-[#2563eb] transition no-underline text-inherit">media@etef.org.et</a>
                    </p>
                    <p class="text-xs text-slate-600">
                      <a href="mailto:etef@etef.org.et" class="hover:text-[#2563eb] transition no-underline text-inherit">etef@etef.org.et</a>
                    </p>
                  </div>
                </div>

                <div class="mt-6 pt-6 border-t border-blue-200/70 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div class="text-xs text-slate-600 text-center sm:text-left">
                    <span class="font-bold text-slate-800">${isAm ? "አድራሻ፦" : "Office Address:"}</span> 
                    ${isAm ? "ሸገር ሲቲ ሕንፃ፣ 3ኛ ፎቅ፣ ቢሮ ቁ. 301፣ ቃሊቲ፣ አዲስ አበባ" : "Shager City Building, 3rd Floor, Office 301, Akaki Kality, Addis Ababa"}
                  </div>
                  <a href="/contact" class="px-5 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl text-xs font-bold transition shadow-xs no-underline inline-flex items-center gap-2">
                    <i class="fa-solid fa-envelope-open-text"></i>
                    <span>${isAm ? "የሚዲያ ማረጋገጫ ጥያቄ ላክ" : "Request Media Kit & Accreditation"}</span>
                  </a>
                </div>
              </div>
            </section>

            <!-- SECTION 6: NEWS LETTERS (Figma: News Letters) -->
            <section id="newsletter-section" class="scroll-mt-24 space-y-6 pt-6 border-t border-slate-200/80">
              <div class="bg-[#1d64d6] rounded-2xl p-6 sm:p-10 text-white relative overflow-hidden shadow-lg">
                <div class="relative z-10 max-w-2xl">
                  <span class="inline-block px-3 py-1 bg-white/20 rounded-full text-[11px] font-bold uppercase tracking-wider mb-3">
                    ${isAm ? "ወቅታዊ መረጃዎችን ያግኙ" : "Official Federation Newsletter"}
                  </span>
                  <h3 class="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
                    ${isAm ? "የኢትራአፌ የዜና መጽሔት" : "Subscribe to ETEF Monthly Bulletins"}
                  </h3>
                  <p class="text-xs sm:text-sm text-blue-100 leading-relaxed mb-6">
                    ${isAm 
                      ? "የዘርፉን አዳዲስ የሕግ ማሻሻያዎች፣ የሥራ አመራር ሥልጠናዎችንና የፌዴሬሽኑን ወርሃዊ ሪፖርት በቀጥታ በኢሜይልዎ ይቀበሉ።" 
                      : "Stay informed on statutory transport reforms, member training programs, tariff negotiations, and monthly federation reports delivered directly to your inbox."}
                  </p>

                  <form onsubmit="event.preventDefault(); const res = document.getElementById('newsletter-feedback'); if(res){ res.classList.remove('hidden'); this.reset(); }" class="flex flex-col sm:flex-row gap-2.5">
                    <input 
                      type="email" 
                      required 
                      placeholder="${isAm ? "የኢሜይል አድራሻዎን ያስገቡ..." : "Enter your corporate email address..."}" 
                      class="px-4 py-3 rounded-xl bg-white text-slate-800 text-xs sm:text-sm font-medium outline-none focus:ring-2 focus:ring-white flex-grow border-none shadow-sm"
                    />
                    <button type="submit" class="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold rounded-xl transition shadow-md cursor-pointer border-none shrink-0 flex items-center justify-center gap-2">
                      <i class="fa-solid fa-paper-plane text-xs"></i>
                      <span>${isAm ? "ተመዝገብ" : "Subscribe"}</span>
                    </button>
                  </form>
                  <p id="newsletter-feedback" class="hidden text-xs font-bold text-emerald-200 mt-3 flex items-center gap-1.5">
                    <i class="fa-solid fa-circle-check"></i>
                    <span>${isAm ? "እናመሰግናለን! በተሳካ ሁኔታ ተመዝግበዋል።" : "Thank you! You have successfully subscribed to ETEF bulletins."}</span>
                  </p>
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
    ENG: "News & Multimedia - Ethiopian Transport Employers Federation",
    "አማ": "ዜና እና መልቲሚዲያ - የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  },
  markup: {
    ENG: renderNews("ENG"),
    "አማ": renderNews("አማ"),
  },
};
