import { renderNavbar, renderFooter } from "../layout";
import { adminStore, type BoardMemberItem } from "../adminStore";

type Lang = "ENG" | "አማ";
const esc = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));

function boardCard(member: BoardMemberItem, lang: Lang): string {
  const isAm = lang === "አማ";
  const name = isAm ? member.nameAm : member.nameEng;
  const role = isAm ? (member.roleBadgeAm || member.roleAm) : (member.roleBadgeEng || member.roleEng);
  const description = isAm ? member.descAm : member.descEng;
  const image = member.image || "/images/placeholder_avatar.svg";
  return `
    <article class="bg-white rounded-xl shadow-xs hover:shadow-md transition border border-slate-200/90 overflow-hidden flex flex-col group">
      <div class="aspect-[4/3] overflow-hidden bg-slate-100 relative">
        <img 
          src="${esc(image)}" 
          alt="${esc(name)}" 
          loading="lazy" 
          class="w-full h-full object-cover group-hover:scale-105 transition duration-300" 
          onerror="this.src='/images/placeholder_avatar.svg'" 
        />
        <div class="absolute bottom-2.5 left-2.5 bg-[#00158a]/90 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-[4px] shadow-xs">
          ${esc(role)}
        </div>
      </div>
      <div class="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 class="text-base font-bold text-slate-900 group-hover:text-[#00158a] transition tracking-tight">${esc(name)}</h3>
          <p class="text-xs text-slate-600 line-clamp-3 leading-relaxed mt-1.5">${esc(description)}</p>
        </div>
        <a href="/about#directors" class="text-xs font-bold text-[#00158a] hover:underline inline-flex items-center gap-1.5 pt-2 border-t border-slate-100 no-underline">
          <span>${isAm ? "ሙሉ መረጃ ይመልከቱ" : "View Full Details"}</span>
          <i class="fa-solid fa-arrow-right text-[10px]"></i>
        </a>
      </div>
    </article>
  `;
}

function render(lang: Lang): string {
  const isAm = lang === "አማ";
  const board = adminStore.getBoard();
  const heading = isAm ? "የዳይሬክተሮች ቦርድ" : "Board of Directors";
  const subHeading = isAm ? "አመራርና ተቋማዊ አስተዳደር" : "LEADERSHIP & GOVERNANCE";

  return `
    ${renderNavbar("/directors", lang)}

    <main class="figma-directors font-sans bg-slate-50/50 pb-16">
      <!-- 1. HERO SECTION (Figma uniform 789px x 186px card + lavender lower strip) -->
      <section class="relative flex flex-col sm:flex-row sm:items-end sm:h-[380px] lg:h-[400px] overflow-hidden bg-slate-900">
        <!-- Hero Background Image -->
        <img 
          src="/images/about_hero_fleet.jpg" 
          alt="ETEF Leadership & Governance" 
          class="w-full aspect-[16/9] sm:aspect-auto sm:absolute sm:inset-0 sm:h-full object-cover object-center filter brightness-[0.95]" 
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
                  ${subHeading}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${heading}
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

      <!-- 2. MAIN CONTENT AREA (max-w-7xl aligned flush with home page) -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="mb-8">
          <span class="text-[11px] font-medium text-slate-600 uppercase tracking-wide block mb-1">
            ${isAm ? "የፌዴሬሽኑ አመራር" : "ETEF LEADERSHIP"}
          </span>
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 class="text-2xl sm:text-[28px] font-medium text-slate-950 tracking-tight mb-2">
                ${isAm ? "የሥራ አመራር ቦርድ አባላት" : "Board of Directors"}
              </h2>
              <p class="text-sm text-slate-800 leading-relaxed max-w-2xl font-normal">
                ${isAm 
                  ? "የፌዴሬሽኑን ስትራቴጂያዊ አቅጣጫ እና ተቋማዊ አስተዳደር የሚመሩ የዳይሬክተሮች ቦርድ አባላት።" 
                  : "Meet the elected Board of Directors responsible for the Federation’s strategic direction and institutional governance."}
              </p>
            </div>
            <span class="text-xs font-bold text-slate-600 bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shrink-0 self-start sm:self-auto">
              ${board.length} ${isAm ? "አባላት" : board.length === 1 ? "member" : "members"}
            </span>
          </div>
        </div>

        <!-- Directors Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          ${board.length ? board.map((m) => boardCard(m, lang)).join("") : `<p class="text-slate-500 col-span-full py-8 text-center text-sm">${isAm ? "የአመራር መረጃ በቅርቡ ይገኛል።" : "Leadership information will be published here."}</p>`}
        </div>
      </div>
    </main>

    ${renderFooter(lang)}
  `;
}

export default {
  title: { ENG: "Board of Directors | Ethiopian Transport Employers’ Federation", "አማ": "የዳይሬክተሮች ቦርድ | ኢትራአፌ" },
  markup: (lang: Lang) => render(lang),
};
