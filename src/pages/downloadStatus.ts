import { renderNavbar, renderFooter } from "../layout";
import type { Lang } from "../i18n";

export function renderDownloadStatus(lang: Lang): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("/documents", lang)}

    <main class="figma-download-status font-sans bg-slate-50/60 pb-20">
      <!-- 1. HERO SECTION (Figma Uniform 789px x 186px Card + Lavender Lower Strip) -->
      <section class="relative flex flex-col sm:flex-row sm:items-end sm:h-[380px] lg:h-[400px] overflow-hidden bg-slate-900">
        <img 
          src="/images/documents_hero_archive.jpg" 
          alt="ETEF Document Download Center" 
          class="w-full aspect-[16/9] sm:aspect-auto sm:absolute sm:inset-0 sm:h-full object-cover object-center filter brightness-[0.85]" 
        />
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950/70 via-slate-950/30 to-transparent"></div>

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
                  ${isAm ? "ይፋዊ የሰነድ ማውረጃ ማዕከል" : "OFFICIAL SECURE DOWNLOAD CENTER"}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${isAm ? "የሰነድ ማውረድ ሁኔታ" : "Resource Download Status"}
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

      <!-- 2. BREADCRUMB NAVIGATION -->
      <nav class="bg-white border-b border-slate-200/80 sticky top-11 z-30" aria-label="Breadcrumb">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center text-xs text-slate-500 font-medium">
          <a href="/" class="hover:text-[#00158a] transition flex items-center gap-1.5 no-underline text-slate-500">
            <i class="fa-solid fa-house text-[#00158a]"></i>
            <span>${isAm ? "ዋና ገጽ" : "Home"}</span>
          </a>
          <span class="mx-2 text-slate-300">/</span>
          <a href="/documents" class="hover:text-[#00158a] transition no-underline text-slate-500">
            ${isAm ? "የሰነድ ማዕከል" : "Resources"}
          </a>
          <span class="mx-2 text-slate-300">/</span>
          <span class="text-[#00158a] font-bold" id="dl-status-breadcrumb-title">
            ${isAm ? "የማውረድ ሁኔታ" : "Download Status"}
          </span>
        </div>
      </nav>

      <!-- 3. MAIN DOWNLOAD STATUS CARD CONTAINER -->
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <div class="bg-white rounded-2xl shadow-lg border border-slate-200/90 overflow-hidden">
          
          <!-- Top Accent Banner -->
          <div class="bg-gradient-to-r from-[#00158a] to-[#2563eb] p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-2xl text-white shrink-0">
                <i class="fa-solid fa-cloud-arrow-down" id="dl-header-icon"></i>
              </div>
              <div>
                <span class="text-[11px] font-bold uppercase tracking-wider text-blue-200 block">
                  ${isAm ? "የኢትራአፌ ዲጂታል ማከማቻ" : "ETEF Digital Legal Repository"}
                </span>
                <h2 class="text-lg sm:text-xl font-bold tracking-tight text-white" id="dl-doc-title">
                  ${isAm ? "ሰነድ በማውረድ ላይ..." : "Initiating Resource Download..."}
                </h2>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-emerald-200 text-xs font-semibold flex items-center gap-1.5" id="dl-badge-status">
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>${isAm ? "ደህንነቱ የተረጋገጠ" : "Verified Source"}</span>
              </span>
            </div>
          </div>

          <!-- Body Container -->
          <div class="p-6 sm:p-10 space-y-8">

            <!-- File Overview Box -->
            <div class="bg-slate-50 rounded-xl p-5 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div class="flex items-start gap-4">
                <div class="w-12 h-14 rounded-lg bg-red-50 text-red-600 border border-red-200 flex flex-col items-center justify-center shrink-0 shadow-2xs" id="dl-format-badge-container">
                  <i class="fa-solid fa-file-pdf text-xl" id="dl-format-icon"></i>
                  <span class="text-[9px] font-extrabold uppercase mt-0.5" id="dl-format-label">PDF</span>
                </div>
                <div>
                  <h3 class="text-sm sm:text-base font-bold text-slate-900 leading-snug" id="dl-detail-title">
                    Labor Proclamation No. 1156/2019
                  </h3>
                  <p class="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span id="dl-detail-category"><i class="fa-solid fa-folder text-blue-500 mr-1"></i> Statutory Framework</span>
                    <span id="dl-detail-size"><i class="fa-solid fa-hard-drive text-slate-400 mr-1"></i> 3.2 MB</span>
                    <span><i class="fa-solid fa-shield-halved text-emerald-600 mr-1"></i> ETEF Official Seal</span>
                  </p>
                </div>
              </div>

              <div class="shrink-0 w-full sm:w-auto">
                <a id="dl-manual-btn" href="#" download class="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#00158a] hover:bg-[#00116e] text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-xs transition no-underline">
                  <i class="fa-solid fa-download"></i>
                  <span>${isAm ? "በድጋሚ አውርድ" : "Download Now"}</span>
                </a>
              </div>
            </div>

            <!-- Live Progress Bar Section -->
            <div class="space-y-3">
              <div class="flex items-center justify-between text-xs font-semibold">
                <span class="text-slate-700 flex items-center gap-2" id="dl-status-text">
                  <i class="fa-solid fa-spinner fa-spin text-blue-600" id="dl-spinner-icon"></i>
                  <span id="dl-status-message">${isAm ? "ሰነዱን በማዘጋጀት ላይ..." : "Preparing secure file stream..."}</span>
                </span>
                <span class="text-[#00158a] font-bold text-sm" id="dl-progress-percentage">0%</span>
              </div>

              <!-- Bar Track -->
              <div class="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                <div id="dl-progress-bar" class="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 rounded-full transition-all duration-300 ease-out" style="width: 0%;"></div>
              </div>

              <!-- Micro Stepper Status -->
              <div class="grid grid-cols-3 gap-2 pt-2 text-[11px] text-slate-500 font-medium">
                <div class="flex items-center gap-1.5" id="dl-step-1">
                  <i class="fa-solid fa-circle-check text-emerald-600"></i>
                  <span>${isAm ? "1. ፍቃድ ማረጋገጥ" : "1. Authenticate"}</span>
                </div>
                <div class="flex items-center justify-center gap-1.5" id="dl-step-2">
                  <i class="fa-solid fa-circle-notch fa-spin text-blue-600" id="dl-step-2-icon"></i>
                  <span>${isAm ? "2. ሰነድ ማዘጋጀት" : "2. Package File"}</span>
                </div>
                <div class="flex items-center justify-end gap-1.5" id="dl-step-3">
                  <i class="fa-regular fa-circle text-slate-300" id="dl-step-3-icon"></i>
                  <span>${isAm ? "3. ማውረድ ተጠናቋል" : "3. Complete"}</span>
                </div>
              </div>
            </div>

            <!-- Success Alert Banner (Hidden Initially, revealed on 100%) -->
            <div id="dl-success-banner" class="hidden bg-emerald-50 border border-emerald-200 rounded-xl p-4 sm:p-5 text-emerald-900 transition-all">
              <div class="flex items-start gap-3.5">
                <div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-base shrink-0 mt-0.5">
                  <i class="fa-solid fa-check"></i>
                </div>
                <div class="space-y-1 text-xs sm:text-sm">
                  <h4 class="font-bold text-emerald-950">
                    ${isAm ? "ማውረድ በተሳካ ሁኔታ ተጀምሯል!" : "Download Started Successfully!"}
                  </h4>
                  <p class="text-emerald-800 leading-relaxed font-normal">
                    ${isAm 
                      ? "ሰነዱ በኮምፒውተርዎ ወይም ስልክዎ የማውረጃ አቃፊ ውስጥ ተቀምጧል። ማውረዱ በራሱ ካልጀመረ ከላይ ያለውን \"በድጋሚ አውርድ\" የሚለውን ቁልፍ ይጫኑ።" 
                      : "The official resource file has been transferred to your device's Downloads directory. If your browser blocked the prompt, click \"Download Now\" above to retrieve it directly."}
                  </p>
                </div>
              </div>
            </div>

            <!-- Footer Actions & Direct Links -->
            <div class="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
              <a href="/documents" class="text-xs font-bold text-[#00158a] hover:underline flex items-center gap-2 no-underline">
                <i class="fa-solid fa-arrow-left"></i>
                <span>${isAm ? "ወደ ሰነዶች ማዕከል ተመለስ" : "Back to Document Resources"}</span>
              </a>

              <div class="flex items-center gap-3">
                <a href="/signup" class="text-xs font-semibold text-slate-600 hover:text-slate-900 transition no-underline">
                  ${isAm ? "የአባልነት ማመልከቻ" : "Membership Portal"}
                </a>
                <span class="text-slate-300">·</span>
                <a href="/contact" class="text-xs font-semibold text-slate-600 hover:text-slate-900 transition no-underline">
                  ${isAm ? "እርዳታ ያግኙ" : "Support"}
                </a>
              </div>
            </div>

          </div>
        </div>

        <!-- Additional Information Box -->
        <div class="mt-8 bg-blue-50/60 rounded-xl p-5 border border-blue-100 text-xs text-slate-600 leading-relaxed flex items-start gap-3.5">
          <i class="fa-solid fa-circle-info text-[#00158a] text-base shrink-0 mt-0.5"></i>
          <div>
            <span class="font-bold text-slate-800 block mb-0.5">
              ${isAm ? "ይፋዊ የፌዴሬሽኑ ሰነዶች መመሪያ" : "Official ETEF Distribution Notice"}
            </span>
            <span>
              ${isAm 
                ? "ሁሉም በኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን የሚዘጋጁ አዋጆች፣ መመሪያዎችና የማመልከቻ ቅጾች በፌዴራል አዋጅ ቁጥር 1156/2011 እና በሚመለከታቸው የመንግሥት አካላት የተረጋገጡ ሕጋዊ ሰነዶች ናቸው።" 
                : "All proclamations, directives, and application forms distributed via ETEF digital platforms are authorized legal publications certified under Federal Proclamation No. 1156/2019."}
            </span>
          </div>
        </div>

      </div>
    </main>

    ${renderFooter(lang)}
  `;
}

export default {
  title: {
    ENG: "Download Resource Status | ETEF",
    "አማ": "የሰነድ ማውረድ ሁኔታ | ኢትራአፌ",
  },
  markup: (lang: Lang) => renderDownloadStatus(lang),
};
