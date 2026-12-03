import { renderNavbar, renderFooter } from "../layout";
import type { Lang } from "../i18n";

export function renderGallery(lang: Lang): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("/gallery", lang)}

    <main class="figma-gallery font-sans bg-slate-50/50 pb-16">
      <!-- 1. HERO SECTION (Figma uniform 789px x 186px card + lavender lower strip) -->
      <section class="relative flex flex-col sm:flex-row sm:items-end sm:h-[380px] lg:h-[400px] overflow-hidden bg-slate-900">
        <img 
          src="/images/hero_expressway.jpg" 
          alt="ETEF Photo Gallery" 
          class="w-full aspect-[16/9] sm:aspect-auto sm:absolute sm:inset-0 sm:h-full object-cover object-center filter brightness-[0.88]" 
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
                  ${isAm ? "ምስሎችና የዝግጅት ትውስታዎች" : "Photographs & Events"}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${isAm ? "የፎቶ ጋለሪ" : "Photo Gallery"}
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

      <!-- 2. GALLERY CONTENT SECTION -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        <div>
          <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
            ${isAm ? "የትራንስፖርት ዘርፍ ትውስታዎች" : "FEDERATION MEMORIES"}
          </span>
          <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
            ${isAm ? "የዝግጅቶችና የሥራ እንቅስቃሴዎች አልበሞች" : "Event Albums & Activities"}
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
            ${isAm 
              ? "የፌዴሬሽኑን ጉባዔዎች፣ የባለድርሻ አካላት ስብሰባዎችና አገር አቀፍ የትራንስፖርት እንቅስቃሴዎችን በምስል ይመልከቱ።" 
              : "Explore photographic archives capturing general assemblies, member roundtable dialogues, and nationwide transport operations."}
          </p>
        </div>

        <!-- Dynamic/Static Gallery Grid -->
        <div id="etef-gallery-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-language="${lang}">
          <!-- Photo 1: General Assembly -->
          <div class="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-md transition group">
            <div class="h-52 overflow-hidden bg-slate-100 relative">
              <img src="/images/news_conference.jpg" alt="General Assembly" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-xs rounded-full px-2.5 py-1 text-[10px] font-bold text-[#00158a] shadow-xs">
                ${isAm ? "ጠቅላላ ጉባዔ" : "General Assembly"}
              </div>
            </div>
            <div class="p-5">
              <h3 class="text-sm font-bold text-slate-900 mb-1 group-hover:text-[#00158a] transition">
                ${isAm ? "የኢትራአፌ አመታዊ ጠቅላላ ጉባዔ" : "ETEF Annual General Convention"}
              </h3>
              <p class="text-xs text-slate-500 font-normal leading-relaxed">
                ${isAm ? "ከ17 አባል ማኅበራት የተውጣጡ ተወካዮች የተሳተፉበት ታሪካዊ መድረክ።" : "Uniting leaders representing 17 employers' associations across Ethiopia."}
              </p>
            </div>
          </div>

          <!-- Photo 2: Fleet Convoys -->
          <div class="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-md transition group">
            <div class="h-52 overflow-hidden bg-slate-100 relative">
              <img src="/images/fleet_convoys.jpg" alt="Commercial Fleet Operations" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-xs rounded-full px-2.5 py-1 text-[10px] font-bold text-[#00158a] shadow-xs">
                ${isAm ? "ፍሊት ኦፕሬሽን" : "Fleet Operations"}
              </div>
            </div>
            <div class="p-5">
              <h3 class="text-sm font-bold text-slate-900 mb-1 group-hover:text-[#00158a] transition">
                ${isAm ? "አገር አቀፍ የከባድ ጭነት ስምሪት" : "Nationwide Commercial Freight Network"}
              </h3>
              <p class="text-xs text-slate-500 font-normal leading-relaxed">
                ${isAm ? "የአባላት ተሽከርካሪዎች በዋና ዋና የንግድ መስመሮች ላይ የሚያደርጉት አስተማማኝ እንቅስቃሴ።" : "Heavy freight carriers ensuring vital economic distribution across regional hubs."}
              </p>
            </div>
          </div>

          <!-- Photo 3: Tripartite Dialogue -->
          <div class="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-md transition group">
            <div class="h-52 overflow-hidden bg-slate-100 relative">
              <img src="/images/news_association_meeting.jpg" alt="Tripartite Dialogue" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-xs rounded-full px-2.5 py-1 text-[10px] font-bold text-[#00158a] shadow-xs">
                ${isAm ? "ማኅበራዊ ውይይት" : "Social Dialogue"}
              </div>
            </div>
            <div class="p-5">
              <h3 class="text-sm font-bold text-slate-900 mb-1 group-hover:text-[#00158a] transition">
                ${isAm ? "የሁለትዮሽና የሶስትዮሽ የፖሊሲ ውይይት" : "Bipartite & Tripartite Consultations"}
              </h3>
              <p class="text-xs text-slate-500 font-normal leading-relaxed">
                ${isAm ? "የአሠሪዎችን ፍላጎት ለማስጠበቅ ከመንግሥትና ከሠራተኛ ማኅበራት ጋር የተደረገ የምክክር መድረክ።" : "Constructive dialogue with federal authorities and trade unions."}
              </p>
            </div>
          </div>

          <!-- Photo 4: Workshop & Training -->
          <div class="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-md transition group">
            <div class="h-52 overflow-hidden bg-slate-100 relative">
              <img src="/images/news_mechanic_tire.jpg" alt="Technical Workshop" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-xs rounded-full px-2.5 py-1 text-[10px] font-bold text-[#00158a] shadow-xs">
                ${isAm ? "የሙያ ስልጠና" : "Technical Training"}
              </div>
            </div>
            <div class="p-5">
              <h3 class="text-sm font-bold text-slate-900 mb-1 group-hover:text-[#00158a] transition">
                ${isAm ? "የካይዘንና የተሽከርካሪ ደህንነት ስልጠና" : "Kaizen & Fleet Safety Masterclasses"}
              </h3>
              <p class="text-xs text-slate-500 font-normal leading-relaxed">
                ${isAm ? "ለተሽከርካሪ ቴክኒሻኖችና ለአስተዳዳሪዎች የተሰጠ ተግባራዊ የአቅም ማሻሻያ።" : "Elevating technical standards, operational efficiency, and highway safety."}
              </p>
            </div>
          </div>

          <!-- Photo 5: Modern Passenger Transit -->
          <div class="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-md transition group">
            <div class="h-52 overflow-hidden bg-slate-100 relative">
              <img src="/images/passenger_transit.jpg" alt="Passenger Transit Fleet" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-xs rounded-full px-2.5 py-1 text-[10px] font-bold text-[#00158a] shadow-xs">
                ${isAm ? "የሕዝብ ትራንስፖርት" : "Passenger Fleet"}
              </div>
            </div>
            <div class="p-5">
              <h3 class="text-sm font-bold text-slate-900 mb-1 group-hover:text-[#00158a] transition">
                ${isAm ? "የአገር አቋራጭ አውቶቡስ አውታር" : "Inter-City Passenger Transit Systems"}
              </h3>
              <p class="text-xs text-slate-500 font-normal leading-relaxed">
                ${isAm ? "በአገር አቀፍ ደረጃ በየዕለቱ በሚሊዮን የሚቆጠሩ መንገደኞችን በደህንነት የሚያጓጉዙ አውቶቡሶች።" : "Inter-connecting cities with comfortable and reliable transit services."}
              </p>
            </div>
          </div>

          <!-- Photo 6: Secretariat Headquarters -->
          <div class="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-md transition group">
            <div class="h-52 overflow-hidden bg-slate-100 relative">
              <img src="/images/b2c_sheger_building.png" alt="Sheger City Building Headquarters" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-xs rounded-full px-2.5 py-1 text-[10px] font-bold text-[#00158a] shadow-xs">
                ${isAm ? "ዋና ጽሕፈት ቤት" : "Headquarters"}
              </div>
            </div>
            <div class="p-5">
              <h3 class="text-sm font-bold text-slate-900 mb-1 group-hover:text-[#00158a] transition">
                ${isAm ? "የኢትራአፌ ሴክሬታሪያት ማዕከል" : "ETEF National Secretariat Office"}
              </h3>
              <p class="text-xs text-slate-500 font-normal leading-relaxed">
                ${isAm ? "ሸገር ሲቲ ሕንፃ፣ 3ኛ ፎቅ፣ ቃሊቲ፣ አዲስ አበባ።" : "Shager City Building, 3rd Floor, Akaki Kality, Addis Ababa."}
              </p>
            </div>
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
    </main>

    ${renderFooter(lang)}
  `;
}

export default {
  title: {
    ENG: "Photo Gallery | Ethiopian Transport Employers’ Federation",
    "አማ": "የፎቶ ጋለሪ | የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  },
  markup: {
    ENG: renderGallery("ENG"),
    "አማ": renderGallery("አማ"),
  },
};
