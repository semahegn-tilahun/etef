import { renderNavbar, renderFooter } from "../layout";
import type { Lang } from "../i18n";

export function renderNotFound(lang: Lang): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("", lang)}

    <main class="figma-notfound font-sans bg-slate-50 min-h-[750px] flex flex-col justify-between">
      <div class="max-w-4xl w-full mx-auto text-center px-4 py-16 sm:py-24 flex flex-col items-center">
        <!-- 404 Badge -->
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#00158a] font-bold text-xs uppercase tracking-widest mb-6">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <span>${isAm ? "ስህተት 404 · ገጹ አልተገኘም" : "ERROR 404 · PAGE NOT FOUND"}</span>
        </div>

        <!-- 404 Giant Numeric Heading -->
        <h1 class="text-7xl sm:text-9xl font-black text-[#00158a] tracking-tight leading-none mb-4 select-none drop-shadow-xs">
          404
        </h1>

        <!-- Subheading -->
        <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-3">
          ${isAm ? "የተፈለገው ገጽ አልተገኘም" : "The Page You Requested Could Not Be Found"}
        </h2>

        <!-- Description -->
        <p class="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed mb-8">
          ${isAm
            ? "የጠየቁት የድረ-ገጽ አድራሻ ተቀይሯል ወይም ገጹ ለጊዜው አይገኝም። እባክዎ ከታች ያሉትን ይፋዊ አገናኞች በመጠቀም ወደሚፈልጉት የኢትራአፌ ክፍል ይሂዱ።"
            : "The page may have been moved, renamed, or is temporarily unavailable. Please verify the URL or use the quick access links below to navigate our active portals."}
        </p>

        <!-- Navigation Action Buttons -->
        <div class="flex flex-wrap items-center justify-center gap-3 sm:gap-4 max-w-lg">
          <a href="/" class="bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-lg shadow-md transition inline-flex items-center gap-2 no-underline">
            <i class="fa-solid fa-house"></i>
            <span>${isAm ? "ወደ መነሻ ገጽ" : "Return to Home"}</span>
          </a>
          <a href="/services" class="bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-xs sm:text-sm px-5 py-3 rounded-lg shadow-xs transition inline-flex items-center gap-2 no-underline">
            <i class="fa-solid fa-truck-fast text-[#00158a]"></i>
            <span>${isAm ? "አገልግሎቶቻችን" : "Services"}</span>
          </a>
          <a href="/documents" class="bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-xs sm:text-sm px-5 py-3 rounded-lg shadow-xs transition inline-flex items-center gap-2 no-underline">
            <i class="fa-solid fa-folder-open text-[#00158a]"></i>
            <span>${isAm ? "የሰነድ ማዕከል" : "Documents"}</span>
          </a>
          <a href="/contact" class="bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-xs sm:text-sm px-5 py-3 rounded-lg shadow-xs transition inline-flex items-center gap-2 no-underline">
            <i class="fa-solid fa-envelope text-[#00158a]"></i>
            <span>${isAm ? "ያግኙን" : "Contact Us"}</span>
          </a>
        </div>
      </div>

      <!-- READY TO STRENGTHEN CTA BANNER (Figma Uniform) -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mb-10">
        <section class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
          <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-center sm:text-left">
            ${isAm ? "የትራንስፖርት ዘርፍዎን ለማጠናከር ዝግጁ ነዎት?" : "Ready To Strengthen<br class='hidden sm:block'/>Your Transport Sector?"}
          </h3>
          <a href="/signup" class="shrink-0 bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs sm:text-sm px-7 py-3 rounded-md shadow-xs transition no-underline tracking-wide uppercase">
            ${isAm ? "አሁኑኑ ይቀላቀሉ" : "JOIN NOW"}
          </a>
        </section>
      </div>
    </main>

    ${renderFooter(lang)}
  `;
}

export default {
  title: {
    ENG: "404 - Page Not Found | ETEF",
    "አማ": "404 - ገጹ አልተገኘም | ኢትራአፌ",
  },
  markup: (lang: Lang) => renderNotFound(lang),
};
