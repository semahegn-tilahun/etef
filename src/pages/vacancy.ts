import { renderNavbar, renderFooter } from "../layout";
import { adminStore, renderPublicVacancyCardsMarkup } from "../adminStore";

function renderVacancyPage(lang: string): string {
  const isAm = lang === "አማ";
  const todayMs = new Date().setHours(0, 0, 0, 0);
  const activeVacancies = adminStore.getVacancies().filter((v) => {
    if (v.status !== "Active") return false;
    const dl = Date.parse(v.deadline);
    return Number.isNaN(dl) || dl >= todayMs;
  });

  const countText = isAm
    ? `${activeVacancies.length} ክፍት የሥራ መደቦች ይገኛሉ`
    : `Showing ${activeVacancies.length} open ${activeVacancies.length === 1 ? "position" : "positions"}`;

  const cardsHtml = renderPublicVacancyCardsMarkup(activeVacancies, lang);

  return `
    ${renderNavbar("/vacancies", isAm ? "አማ" : "ENG")}

    <main class="figma-vacancy font-sans bg-slate-50/50 pb-16">
      <!-- 1. HERO SECTION -->
      <section class="relative h-[210px] sm:h-[380px] lg:h-[400px] flex items-end overflow-hidden bg-slate-900">
        <img
          src="/images/vacancy_hero_torso.jpg"
          alt="${isAm ? "ክፍት የሥራ ቦታዎች" : "ETEF Career Opportunities"}"
          class="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.88]"
        />
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950/60 via-slate-950/20 to-transparent"></div>

        <div class="absolute left-0 bottom-0 w-[50%] md:w-[44%] lg:w-[41%] h-6 sm:h-7 bg-[#8ea4d4]/70 backdrop-blur-xs z-10 pointer-events-none hidden sm:block"></div>

        <div class="relative z-20 w-full sm:pb-7 bg-[#00158a] sm:bg-transparent pointer-events-auto">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div class="relative w-full max-w-[295px] sm:max-w-[680px] lg:max-w-[730px] h-auto sm:h-[186px] text-white flex flex-col justify-between py-2.5 sm:py-5 pr-8 sm:pr-20">
              <div class="absolute inset-y-0 bg-[#00158a]/45 backdrop-blur-[1px] border-t border-r border-white/20 shadow-xl pointer-events-none"
                   style="left: -100vw; right: 0; clip-path: polygon(0 0, calc(100% - 90px) 0, 100% 50%, 100% 100%, 0 100%);"></div>

              <div class="relative z-10">
                <span class="inline-block text-[9.5px] sm:text-xs font-medium uppercase tracking-wider text-white/90 mb-0.5 sm:mb-1">
                  ${isAm ? "የሥራ ዕድሎችና የክህሎት ማዕከል" : "Careers & Talent Hub"}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${isAm ? "ክፍት የሥራ ቦታዎች" : "Career Opportunities"}
                </h1>
              </div>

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

      <section class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        <div class="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <!-- Left Column: Job Listings & Search -->
          <div class="lg:w-2/3 xl:w-3/4 min-w-0">
            <!-- Search and Filter Bar -->
            <div class="bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-slate-200 mb-5 sm:mb-7 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
              <div class="relative flex-grow">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i class="fa-solid fa-magnifying-glass text-slate-400 text-xs sm:text-sm"></i>
                </div>
                <input
                  type="text"
                  id="job-search-input"
                  placeholder="${isAm ? "የሥራ መደብ ወይም የድርጅት ስም ይፈልጉ..." : "Job title, keywords, or company..."}"
                  class="w-full pl-9 pr-3 py-2 sm:py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#00158a]/20 focus:border-[#00158a] outline-none transition-shadow text-xs sm:text-sm text-slate-800"
                />
              </div>
              <div class="grid grid-cols-3 sm:flex gap-2 sm:gap-3">
                <select id="job-category-select" class="px-2 sm:px-3 py-2 sm:py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#00158a]/20 focus:border-[#00158a] outline-none bg-white text-slate-700 text-[11px] sm:text-sm sm:min-w-[145px] cursor-pointer">
                  <option value="">${isAm ? "ሁሉም ዘርፎች" : "All Categories"}</option>
                  <option value="logistics">${isAm ? "ሎጂስቲክስና አቅርቦት" : "Logistics & Supply Chain"}</option>
                  <option value="admin">${isAm ? "አስተዳደርና ፋይናንስ" : "Administration"}</option>
                  <option value="policy">${isAm ? "ፖሊሲና ሕግ" : "Policy & Advocacy"}</option>
                  <option value="training">${isAm ? "ደህንነትና ስልጠና" : "Training & Safety"}</option>
                </select>
                <select id="job-employer-select" class="px-2 sm:px-3 py-2 sm:py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#00158a]/20 focus:border-[#00158a] outline-none bg-white text-slate-700 text-[11px] sm:text-sm sm:min-w-[155px] cursor-pointer">
                  <option value="">${isAm ? "ሁሉም አሠሪዎች" : "All Employers"}</option>
                  <option value="etef">${isAm ? "የፌዴሬሽኑ ሴክሬታሪያት" : "ETEF Secretariat"}</option>
                  <option value="member">${isAm ? "አባል ድርጅቶች" : "Member Organizations"}</option>
                  <option value="partner">${isAm ? "አጋር ተቋማት" : "Partner Organizations"}</option>
                </select>
                <button type="button" id="job-search-btn" class="bg-[#00158a] hover:bg-[#00106e] text-white px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg font-bold text-xs sm:text-sm transition-colors shadow-sm whitespace-nowrap cursor-pointer">
                  ${isAm ? "ፈልግ" : "Search"}
                </button>
              </div>
            </div>

            <!-- Meta info -->
            <div class="flex justify-between items-center mb-4 sm:mb-5">
              <span id="vacancy-count-label" class="text-xs sm:text-sm font-semibold text-slate-600">${countText}</span>
              <div class="flex items-center gap-1.5 text-xs sm:text-sm">
                <span class="text-slate-500">${isAm ? "አደራደር፡" : "Sort by:"}</span>
                <span class="text-slate-900 font-semibold">${isAm ? "አዳዲስ ቀዳሚ" : "Newest First"}</span>
              </div>
            </div>

            <!-- Live Admin-Managed Job Listings (2 Columns Compact on Mobile) -->
            <div id="vacancy-list-container" class="grid grid-cols-2 md:grid-cols-1 gap-2.5 sm:gap-4">
              ${cardsHtml}
            </div>

            <!-- No Jobs Found / Empty State -->
            <div id="job-no-results" class="${activeVacancies.length > 0 ? "hidden " : ""}text-center py-10 sm:py-14 bg-white rounded-xl border border-dashed border-slate-300 p-5 sm:p-8 mt-2">
              <div class="w-11 h-11 bg-[#eef5fd] text-[#00158a] rounded-full flex items-center justify-center mx-auto mb-3 text-base">
                <i class="fa-solid fa-briefcase"></i>
              </div>
              <h4 class="font-bold text-slate-900 text-sm sm:text-lg mb-1">
                ${isAm ? "በአሁኑ ጊዜ ክፍት የሥራ ቦታዎች የሉም" : "No open vacancies available"}
              </h4>
              <p class="text-slate-500 text-xs sm:text-sm max-w-md mx-auto mb-4">
                ${
                  isAm
                    ? "በፌዴሬሽኑ አስተዳደር አዳዲስ የሥራ ማስታወቂያዎች ሲለቀቁ እዚህ ይታያሉ። የሙያ መገለጫዎን አስቀድመው ማስገባት ይችላሉ።"
                    : "Published openings managed by the ETEF Secretariat appear here. You can still submit your CV to our talent registry."
                }
              </p>
              <button type="button" data-talent-modal class="talent-modal-trigger inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00158a] hover:bg-[#00106e] text-white text-xs font-bold transition-colors cursor-pointer border-0">
                <i class="fa-solid fa-file-arrow-up"></i>
                <span>${isAm ? "የሙያ መገለጫዎን ያስገቡ" : "Submit General CV"}</span>
              </button>
            </div>
          </div>

          <!-- Right Column: Info Sidebar -->
          <div class="lg:w-1/3 xl:w-1/4">
            <!-- General Application Card -->
            <div class="rounded-2xl p-5 sm:p-6 text-white mb-6 sm:mb-8 shadow-md relative overflow-hidden bg-[#00158a] cn-dot-pattern border border-white/20">
              <div class="relative z-10">
                <div class="text-[#00158a] bg-white w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-3 sm:mb-4 text-lg sm:text-xl shadow-xs">
                  <i class="fa-solid fa-file-arrow-up"></i>
                </div>
                <h3 class="text-base sm:text-xl font-bold mb-1.5 sm:mb-2 text-white">
                  ${isAm ? "ተስማሚ የሥራ መደብ አላገኙም?" : "Don't see a fit?"}
                </h3>
                <p class="text-blue-100 text-xs sm:text-sm mb-4 sm:mb-6 leading-relaxed font-normal">
                  ${
                    isAm
                      ? "የትራንስፖርትና ሎጂስቲክስ ባለሙያዎችን ሁልጊዜ እንፈልጋለን። የሙያ መገለጫዎን ወደ ዳታቤዛችን ያስገቡ፤ ተስማሚ ክፍት ቦታ ሲኖር እናገኝዎታለን።"
                      : "We are always looking for transport professionals. Submit your CV to our talent database, and we'll contact you when a matching role opens."
                  }
                </p>
                <button type="button" data-talent-modal class="talent-modal-trigger bg-white hover:bg-[#eef5fd] text-[#00158a] font-bold block w-full text-center py-2.5 sm:py-3 rounded-full text-xs sm:text-sm transition-colors cursor-pointer border-none shadow-sm">
                  <span>${isAm ? "የሙያ መገለጫዎን ያስመዝግቡ" : "Submit General CV"}</span>
                </button>
              </div>
            </div>

            <div class="mb-4 sm:mb-5">
              <h3 class="text-base sm:text-lg font-bold text-slate-900 mb-1">
                ${isAm ? "ከትራንስፖርት አሠሪዎች ጋር መሥራት" : "Working with Transport Employers"}
              </h3>
              <p class="text-slate-500 text-xs sm:text-sm">
                ${isAm ? "በፌዴሬሽኑ ጥላ ስር መሥራት የሚሰጣቸውን ጥቅሞች ይወቁ።" : "Discover what makes Federation service rewarding."}
              </p>
            </div>

            <div class="grid grid-cols-3 lg:grid-cols-1 gap-2 sm:gap-3 lg:gap-4">
              <div class="bg-white border border-slate-200 p-2.5 sm:p-4 rounded-xl shadow-xs flex flex-col lg:flex-row items-center lg:items-start text-center lg:text-left gap-2 lg:gap-3.5">
                <div class="bg-[#eef5fd] text-[#00158a] h-8 w-8 sm:h-10 sm:w-10 rounded-full flex items-center justify-center shrink-0 text-xs sm:text-sm">
                  <i class="fa-solid fa-chart-line"></i>
                </div>
                <div class="min-w-0">
                  <h4 class="font-bold text-slate-900 text-[10.5px] sm:text-sm mb-0.5 sm:mb-1 leading-snug">
                    ${isAm ? "ሀገራዊ ተፅዕኖ" : "National Impact"}
                  </h4>
                  <p class="text-slate-500 text-[9.5px] sm:text-xs leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                    ${isAm ? "ሥራዎ የኢትዮጵያን የንግድና የሎጂስቲክስ የጀርባ አጥንት በሚያጠናክሩ ፖሊሲዎች ላይ አስተዋጽዖ ያበረክታል።" : "Your work directly influences policies that shape Ethiopia's logistics backbone."}
                  </p>
                </div>
              </div>

              <div class="bg-white border border-slate-200 p-2.5 sm:p-4 rounded-xl shadow-xs flex flex-col lg:flex-row items-center lg:items-start text-center lg:text-left gap-2 lg:gap-3.5">
                <div class="bg-[#eef5fd] text-[#00158a] h-8 w-8 sm:h-10 sm:w-10 rounded-full flex items-center justify-center shrink-0 text-xs sm:text-sm">
                  <i class="fa-solid fa-graduation-cap"></i>
                </div>
                <div class="min-w-0">
                  <h4 class="font-bold text-slate-900 text-[10.5px] sm:text-sm mb-0.5 sm:mb-1 leading-snug">
                    ${isAm ? "የሙያ ዕድገት" : "Professional Growth"}
                  </h4>
                  <p class="text-slate-500 text-[9.5px] sm:text-xs leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                    ${isAm ? "ዓለም አቀፍ ሴሚናሮች፣ ስልጠናዎችና የተሽከርካሪ ቴክኖሎጂ ትስስሮች ተጠቃሚ ይሁኑ።" : "Access to tripartite seminars, workshops, and international transport networks."}
                  </p>
                </div>
              </div>

              <div class="bg-white border border-slate-200 p-2.5 sm:p-4 rounded-xl shadow-xs flex flex-col lg:flex-row items-center lg:items-start text-center lg:text-left gap-2 lg:gap-3.5">
                <div class="bg-[#eef5fd] text-[#00158a] h-8 w-8 sm:h-10 sm:w-10 rounded-full flex items-center justify-center shrink-0 text-xs sm:text-sm">
                  <i class="fa-solid fa-heart-pulse"></i>
                </div>
                <div class="min-w-0">
                  <h4 class="font-bold text-slate-900 text-[10.5px] sm:text-sm mb-0.5 sm:mb-1 leading-snug">
                    ${isAm ? "ምቹ የሥራ አካባቢ" : "Comprehensive Benefits"}
                  </h4>
                  <p class="text-slate-500 text-[9.5px] sm:text-xs leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                    ${isAm ? "ተመጣጣኝ ደመወዝ፣ የጤና ዋስትና ሽፋንና የሙያ ማሻሻያ ድጋፎች።" : "Competitive remuneration, health coverage, and professional development support."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- READY TO STRENGTHEN CTA BANNER -->
      <section class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mt-10 sm:mt-12 mb-6">
        <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 shadow-xs">
          <h3 class="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight text-center sm:text-left">
            ${
              isAm
                ? "የትራንስፖርት ዘርፍዎን ለማጠናከር ዝግጁ ነዎት?"
                : 'Ready To Strengthen<br class="hidden sm:block"/>Your Transport Sector?'
            }
          </h3>
          <a href="/signup" class="shrink-0 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs sm:text-sm px-6 sm:px-7 py-2.5 sm:py-3 rounded-lg shadow-xs transition no-underline tracking-wide uppercase">
            ${isAm ? "አሁኑኑ ይቀላቀሉ" : "JOIN NOW"}
          </a>
        </div>
      </section>
    </main>

    ${renderFooter(isAm ? "አማ" : "ENG")}
  `;
}

export default {
  title: {
    ENG: "Career Opportunities - Ethiopian Transport Employers Federation",
    "አማ": "ክፍት የሥራ ቦታዎች - የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  },
  markup: (lang: string) => renderVacancyPage(lang),
};
