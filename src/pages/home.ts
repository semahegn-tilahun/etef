import { renderNavbar, renderFooter } from "../layout";
import { adminStore, renderInlineFeatureVideoCard } from "../adminStore";
import type { Lang } from "../i18n";

const escapeAttr = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));

export function renderHome(lang: Lang): string {
  const isAm = lang === "አማ";
  const slides = adminStore.getHomeHeroSlides(isAm);
  const content = adminStore.getContent();
  const homeVideoUrl = String(content.homeVideoUrl || "").trim();
  const homeVideoTitle = isAm
    ? content.homeVideoTitleAm || content.homeVideoTitle || ""
    : content.homeVideoTitle || "";

  return `
    ${renderNavbar("/", lang)}

    <main class="figma-home font-sans bg-white pb-16 overflow-x-clip">
      <!-- 1. HERO SECTION (10s Auto-Rotating Background + Slow-Motion Video/Motion + Translucent Cover Card) -->
      <section id="home-hero-section" data-slide-count="${slides.length}" class="relative min-h-[248px] sm:min-h-[470px] lg:min-h-[510px] flex items-end overflow-hidden bg-slate-900">
        <!-- Background Media Layers (Images with slow-motion Ken Burns + Slow-Motion Video when configured) -->
        <div id="home-hero-media-stack" class="absolute inset-0">
          ${slides
            .map(
              (slide, idx) => `
          <div class="home-hero-bg-slide absolute inset-0 transition-opacity duration-1000 ease-in-out ${idx === 0 ? "opacity-100 z-[1]" : "opacity-0 pointer-events-none z-0"}" data-slide-index="${idx}">
            ${
              slide.mediaType === "video" && slide.videoUrl
                ? `<video src="${escapeAttr(slide.videoUrl)}" poster="${escapeAttr(slide.image)}" autoplay muted loop playsinline preload="metadata" class="home-hero-slow-video w-full h-full object-cover object-center"></video>`
                : `<img src="${escapeAttr(slide.image)}" alt="${escapeAttr(slide.title)}" class="w-full h-full object-cover object-center animate-slow-motion" />`
            }
          </div>`
            )
            .join("")}
        </div>

        <!-- Left Translucent Blue Cover + Fixed Right CTA Buttons -->
        <div class="relative z-10 w-full pb-2.5 sm:pb-5">
          <div class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full flex items-end justify-between gap-3 sm:gap-6">
            <div class="relative flex-1 min-w-0 max-w-[220px] sm:max-w-[540px] lg:max-w-[640px] py-2.5 sm:py-6">
              <!-- Translucent Sloped Blue Polygon Background (Figma exact node 1331:356) -->
              <div class="absolute inset-y-0 pointer-events-none transition-opacity duration-500"
                   style="left: -100vw; right: 0; clip-path: polygon(0 0, calc(100% - 65px) 0, 100% 48.3%, 100% 100%, 0 100%); background: linear-gradient(90deg, rgba(0, 21, 138, 0.56) 0%, rgba(0, 21, 138, 0.52) 100%);"></div>

              <!-- Rotating Foreground Text ONLY inside Cover Card (Click text -> redirect to exact page, underline on hover) -->
              <div id="home-hero-card-stack" class="relative z-10 pr-8 sm:pr-20">
                ${slides
                  .map(
                    (slide, idx) => `
                <div class="home-hero-card-slide transition-all duration-700 ease-out ${idx === 0 ? "opacity-100 translate-y-0 relative" : "opacity-0 translate-y-2 pointer-events-none absolute inset-0"}" data-slide-index="${idx}">
                  <a href="${escapeAttr(slide.targetHref || slide.primaryCtaHref)}" class="group/hero-text inline-flex flex-col items-start text-white no-underline cursor-pointer">
                    <span class="inline-block text-[10px] sm:text-[13px] font-medium text-white/95 mb-0.5 sm:mb-1.5 group-hover/hero-text:underline decoration-white/90 decoration-1 underline-offset-2">
                      ${escapeAttr(slide.badge)}
                    </span>
                    <h1 class="text-sm sm:text-[27px] lg:text-[31px] font-bold text-white tracking-[-0.015em] leading-[1.15] sm:leading-[1.2] mb-1 sm:mb-2 max-w-[205px] sm:max-w-[460px] line-clamp-3 group-hover/hero-text:underline decoration-white decoration-2 underline-offset-4">
                      ${escapeAttr(slide.title)}
                    </h1>
                    ${
                      slide.subtitle
                        ? `<p class="hidden sm:block text-xs sm:text-[13px] text-white/90 leading-relaxed max-w-[440px] line-clamp-2 group-hover/hero-text:underline decoration-white/85 decoration-1 underline-offset-4">${escapeAttr(slide.subtitle)}</p>`
                        : ""
                    }
                  </a>
                </div>`
                  )
                  .join("")}
              </div>
            </div>

            <!-- Fixed Right-Side Hero CTA Buttons ("Join Now", Download Paper Form, & "Explorer About Us") -->
            <div id="home-hero-fixed-actions" class="relative z-20 shrink-0 flex flex-col items-stretch gap-1.5 sm:gap-3 mb-4 sm:mb-14 lg:mb-16 mr-0 sm:mr-6 lg:mr-14">
              <a href="/signup" class="bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs sm:text-base min-w-[144px] sm:min-w-[236px] h-[38px] sm:h-[52px] px-4 sm:px-8 rounded-[4px] shadow-lg transition no-underline inline-flex items-center justify-center whitespace-nowrap">
                ${isAm ? "አሁን ይቀላቀሉ" : "Join Now"}
              </a>
              <a
                href="/download-status?file=%2FETEF-Membership-Form.pdf&filename=ETEF-Membership-Form.pdf&title=ETEF%20Membership%20Application%20Form&format=PDF&size=1.1%20MB&category=Membership%20Forms"
                class="bg-[#eef5fd] hover:bg-white text-[#00158a] border border-blue-200 font-bold text-[10px] sm:text-xs min-w-[144px] sm:min-w-[236px] h-[30px] sm:h-[38px] px-3 sm:px-5 rounded-[4px] shadow-sm transition no-underline inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                title="${isAm ? "በወረቀት ማመልከት ለሚፈልጉ የአባልነት ቅጽ" : "Download paper membership application form (PDF)"}"
              >
                <i class="fa-solid fa-file-arrow-down text-[10px] sm:text-xs"></i>
                <span>${isAm ? "የወረቀት የአባልነት ቅጽ (PDF)" : "Download Paper Form (PDF)"}</span>
              </a>
              <a href="/about" class="border-[1.5px] border-white bg-slate-900/35 backdrop-blur-[2px] hover:bg-white hover:text-[#00158a] text-white font-bold text-xs sm:text-base min-w-[144px] sm:min-w-[236px] h-[38px] sm:h-[52px] px-4 sm:px-8 rounded-[4px] shadow-md transition no-underline inline-flex items-center justify-center whitespace-nowrap">
                ${isAm ? "ስለ እኛ ይወቁ" : "Explorer About Us"}
              </a>
            </div>
          </div>
        </div>

        ${
          slides.length > 1
            ? `<!-- Subtle 10s Auto-Rotation Slide Indicators -->
        <div id="home-hero-indicators" class="absolute bottom-2.5 right-3 sm:bottom-5 sm:right-8 z-20 flex items-center gap-1.5">
          ${slides
            .map(
              (_, idx) => `
          <button type="button" data-hero-dot="${idx}" aria-label="Slide ${idx + 1}" class="home-hero-dot h-1.5 rounded-[3px] transition-all duration-300 cursor-pointer border-0 ${idx === 0 ? "w-6 bg-white" : "w-2.5 bg-white/45 hover:bg-white/75"}"></button>`
            )
            .join("")}
        </div>`
            : ""
        }
      </section>

      <!-- 2. FOUR NEWS HIGHLIGHT CARDS (Figma Screenshot 2: 2 compact columns on mobile, 4 columns on desktop) -->
      <section class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mt-6 sm:mt-10 mb-12 sm:mb-16 relative z-20">
        <div class="bg-white rounded-[10px] shadow-[0_4px_24px_rgba(0,0,0,0.08)] border border-slate-100 p-3 sm:p-8">
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            <!-- Card 1: Conference Hall -->
            <article class="bg-white rounded-[7px] overflow-hidden shadow-xs flex flex-col group hover:-translate-y-1 transition-transform">
              <div class="aspect-[16/10] overflow-hidden bg-slate-100">
                <img src="/images/news_conference.jpg" alt="News Update" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div class="bg-[#00158a] text-white p-2.5 sm:p-4 flex-1 flex flex-col justify-start rounded-b-[7px] min-h-[78px] sm:min-h-[112px]">
                <span class="text-[9px] sm:text-[10.5px] font-medium text-blue-100/95 block mb-1 sm:mb-1.5 truncate">
                  ${isAm ? "አዲስ ማስታወቂያ" : "New Update"}
                </span>
                <p class="text-[10.5px] sm:text-xs font-medium leading-[1.35] sm:leading-[1.45] line-clamp-3">
                  ${isAm 
                    ? "በትራንስፖርት ዘርፉ የቅድመ-ጉዞ ጥገና ማረጋገጫና የተሽከርካሪ ደህንነት አሰራርን በተመለከተ የተዘጋጀ ተግባራዊ መመሪያ..." 
                    : "A practical look at preventative maintenance checklists and developing an sector-wide..."}
                </p>
              </div>
            </article>

            <!-- Card 2: Association Meeting -->
            <article class="bg-white rounded-[7px] overflow-hidden shadow-xs flex flex-col group hover:-translate-y-1 transition-transform">
              <div class="aspect-[16/10] overflow-hidden bg-slate-100">
                <img src="/images/news_association_meeting.jpg" alt="Association Meeting" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div class="bg-[#00158a] text-white p-2.5 sm:p-4 flex-1 flex flex-col justify-start rounded-b-[7px] min-h-[78px] sm:min-h-[112px]">
                <span class="text-[9px] sm:text-[10.5px] font-medium text-blue-100/95 block mb-1 sm:mb-1.5 truncate">
                  ${isAm ? "ጥቅምት 10፣ 2019" : "Oct 20, 2026"}
                </span>
                <p class="text-[10.5px] sm:text-xs font-medium leading-[1.35] sm:leading-[1.45] line-clamp-3">
                  ${isAm 
                    ? "የአባላት አስተያየት መስጫ መድረኮች በሶስትዮሽ የሥራ ውይይቶች ወቅት ጠንካራ የፖሊሲ ግብአቶችን ለማቅረብ ያላቸው ሚና..." 
                    : "How active member feedback channels help craft effective submissions during tripartite labor..."}
                </p>
              </div>
            </article>

            <!-- Card 3: Mechanic Tire & Safety -->
            <article class="bg-white rounded-[7px] overflow-hidden shadow-xs flex flex-col group hover:-translate-y-1 transition-transform">
              <div class="aspect-[16/10] overflow-hidden bg-slate-100">
                <img src="/images/news_mechanic_tire.jpg" alt="Safety and Training" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div class="bg-[#00158a] text-white p-2.5 sm:p-4 flex-1 flex flex-col justify-start rounded-b-[7px] min-h-[78px] sm:min-h-[112px]">
                <span class="text-[9px] sm:text-[10.5px] font-medium text-blue-100/95 block mb-1 sm:mb-1.5 truncate">
                  ${isAm ? "ደህንነትና ስልጠና፣ መስከረም 17" : "Safety & Skills,Training, Sep 27, 2026"}
                </span>
                <p class="text-[10.5px] sm:text-xs font-medium leading-[1.35] sm:leading-[1.45] line-clamp-3">
                  ${isAm 
                    ? "የከባድ ጭነት ተሽከርካሪ ጎማዎችና ብሬክ ጥገና ደንቦችን ተግባራዊ በማድረግ የኮሪደር አደጋዎችን በከፍተኛ ሁኔታ መቀነስ..." 
                    : "A practical look at preventative maintenance checklists and developing an sector-wide..."}
                </p>
              </div>
            </article>

            <!-- Card 4: Mountain Truck Transit -->
            <article class="bg-white rounded-[7px] overflow-hidden shadow-xs flex flex-col group hover:-translate-y-1 transition-transform">
              <div class="aspect-[16/10] overflow-hidden bg-slate-100">
                <img src="/images/news_mountain_truck.jpg" alt="Transit Report" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div class="bg-[#00158a] text-white p-2.5 sm:p-4 flex-1 flex flex-col justify-start rounded-b-[7px] min-h-[78px] sm:min-h-[112px]">
                <span class="text-[9px] sm:text-[10.5px] font-medium text-blue-100/95 block mb-1 sm:mb-1.5 truncate">
                  ${isAm ? "ሪፖርት፣ ነሐሴ 9፣ 2018" : "Report, Aug 15, 2026"}
                </span>
                <p class="text-[10.5px] sm:text-xs font-medium leading-[1.35] sm:leading-[1.45] line-clamp-3">
                  ${isAm 
                    ? "ገንቢ የሶስትዮሽ ውይይቶች፣ የተጠናከረ የትራንዚት ደህንነት እና ተቋማዊ የሕግ ጥበቃ ለትራንስፖርት አሠሪዎች ያላቸው ጠቀሜታ..." 
                    : "Why constructive dialogue, safer transit operations, and institutional legal defense matter for transport employers and the..."}
                </p>
              </div>
            </article>
          </div>

          <!-- Centered Read More Button (Figma Screenshot 2) -->
          <div class="text-center mt-6">
            <a href="/news" class="inline-block bg-[#00158a] hover:bg-[#00106e] text-white font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-[7px] shadow-xs transition no-underline">
              ${isAm ? "ተጨማሪ አንብብ &gt;&gt;" : "Read More &gt;&gt;"}
            </a>
          </div>
        </div>
      </section>

      <!-- 3. WHO WE ARE? SECTION (Figma Screenshot 2 & 3) -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-14">
        <div>
          <span class="text-[11px] font-medium text-slate-600 uppercase tracking-wide block mb-1">
            ${isAm ? "ስለ እኛ" : "ABOUT US"}
          </span>
          <h2 class="text-2xl sm:text-[28px] font-medium text-slate-950 tracking-tight mb-3">
            ${isAm ? "እኛ ማን ነን?" : "Who We Are?"}
          </h2>
          <p class="text-sm text-slate-800 leading-relaxed max-w-2xl mb-6 font-normal">
            ${isAm 
              ? "ግንቦት 4 ቀን 2010 ዓ.ም ከ6,652 በላይ አባላትን ባቀፉ 17 የአሠሪ ማኅበራት የተመሠረተ። በኢትዮጵያ የትራንስፖርት ዘርፍ የኢንዱስትሪ ሰላምን፣ የሕግ ድጋፍንና የአሰራር ቅልጥፍናን ለማረጋገጥ የሚሰራ ብሔራዊ ፌዴሬሽን ነው።" 
              : "Established on May 12, 2018 (Ginbot 4, 2010 E.C.) by 17 employers' associations comprising over 6,652 members. Dedicated to industrial peace, legal advocacy, and operational efficiency across Ethiopia's transport sector."}
          </p>
          <div class="text-center">
            <a href="/about" class="inline-block bg-[#00158a] hover:bg-[#00106e] text-white font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-[7px] shadow-xs transition no-underline">
              ${isAm ? "ስለ እኛ ይወቁ &gt;&gt;" : "Explorer About Us &gt;&gt;"}
            </a>
          </div>
        </div>
      </section>

      <!-- 4. WHY WE EXIST? SECTION (Figma Screenshot 3: 6 compact cards in #eaf2ff) -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div>
          <span class="text-[11px] font-medium text-slate-600 uppercase tracking-wide block mb-1">
            ${isAm ? "አገልግሎቶች" : "SERVICES"}
          </span>
          <h2 class="text-2xl sm:text-[28px] font-medium text-slate-950 tracking-tight mb-7">
            ${isAm ? "ለምን እንኖራለን?" : "Why We Exist?"}
          </h2>

          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-6 lg:gap-10 max-w-5xl">
            <!-- 1. Advocacy & Lobby -->
            <a href="/services/advocacy-lobby" class="etef-hover-card bg-[#eaf2ff] hover:bg-white px-2 py-3 sm:px-5 sm:py-5 rounded-[3px] flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 border border-blue-100/70 hover:border-[#00158a]/40 shadow-2xs group no-underline">
              <i class="fa-solid fa-handshake text-lg sm:text-2xl text-[#00158a] group-hover:scale-110 transition-transform duration-300"></i>
              <span class="text-[10.5px] sm:text-sm font-bold text-[#00158a] leading-tight">${isAm ? "ጥብቅና እና ተሟጋችነት" : "Advocacy & Lobby"}</span>
            </a>

            <!-- 2. Industrial Relations -->
            <a href="/services/industrial-relations" class="etef-hover-card bg-[#eaf2ff] hover:bg-white px-2 py-3 sm:px-5 sm:py-5 rounded-[3px] flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 border border-blue-100/70 hover:border-[#00158a]/40 shadow-2xs group no-underline">
              <i class="fa-solid fa-users text-lg sm:text-2xl text-[#00158a] group-hover:scale-110 transition-transform duration-300"></i>
              <span class="text-[10.5px] sm:text-sm font-bold text-[#00158a] leading-tight">${isAm ? "የኢንዱስትሪ ግንኙነት" : "Industrial Relations"}</span>
            </a>

            <!-- 3. Global Linkages -->
            <a href="/services/global-linkages" class="etef-hover-card bg-[#eaf2ff] hover:bg-white px-2 py-3 sm:px-5 sm:py-5 rounded-[3px] flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 border border-blue-100/70 hover:border-[#00158a]/40 shadow-2xs group no-underline">
              <i class="fa-solid fa-globe text-lg sm:text-2xl text-[#00158a] group-hover:scale-110 transition-transform duration-300"></i>
              <span class="text-[10.5px] sm:text-sm font-bold text-[#00158a] leading-tight">${isAm ? "ዓለም አቀፍ ትስስር" : "Global Linkages"}</span>
            </a>

            <!-- 4. Input for Regulatory Reform -->
            <a href="/services/regulatory-reform" class="etef-hover-card bg-[#eaf2ff] hover:bg-white px-2 py-3 sm:px-5 sm:py-5 rounded-[3px] flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 border border-blue-100/70 hover:border-[#00158a]/40 shadow-2xs group no-underline">
              <i class="fa-solid fa-scale-balanced text-lg sm:text-2xl text-[#00158a] group-hover:scale-110 transition-transform duration-300"></i>
              <span class="text-[10.5px] sm:text-sm font-bold text-[#00158a] leading-tight">${isAm ? "የሕግና ፖሊሲ ግብአት" : "Input for Regulatory Reform"}</span>
            </a>

            <!-- 5. Training -->
            <a href="/services/trainings" class="etef-hover-card bg-[#eaf2ff] hover:bg-white px-2 py-3 sm:px-5 sm:py-5 rounded-[3px] flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 border border-blue-100/70 hover:border-[#00158a]/40 shadow-2xs group no-underline">
              <i class="fa-solid fa-chalkboard-user text-lg sm:text-2xl text-[#00158a] group-hover:scale-110 transition-transform duration-300"></i>
              <span class="text-[10.5px] sm:text-sm font-bold text-[#00158a] leading-tight">${isAm ? "ስልጠናና አቅም ግንባታ" : "Training"}</span>
            </a>

            <!-- 6. Sector Growth -->
            <a href="/services/sector-growth" class="etef-hover-card bg-[#eaf2ff] hover:bg-white px-2 py-3 sm:px-5 sm:py-5 rounded-[3px] flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 border border-blue-100/70 hover:border-[#00158a]/40 shadow-2xs group no-underline">
              <i class="fa-solid fa-chart-line text-lg sm:text-2xl text-[#00158a] group-hover:scale-110 transition-transform duration-300"></i>
              <span class="text-[10.5px] sm:text-sm font-bold text-[#00158a] leading-tight">${isAm ? "የዘርፉ ሁለንተናዊ እድገት" : "Sector Growth"}</span>
            </a>
          </div>
        </div>
      </section>

      <!-- 5. COLLABORATIVE ECOSYSTEM: WHO WORKS WITH US? (Figma Screenshot 4: Full-color partner & sponsor logos) -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-14">
        <div>
          <span class="text-[11px] font-medium text-slate-600 uppercase tracking-wide block mb-1">
            ${isAm ? "የትብብር ስነ-ምህዳር" : "COLLABORATIVE ECOSYSTEM"}
          </span>
          <h2 class="text-2xl sm:text-[28px] font-medium text-slate-950 tracking-tight mb-2">
            ${isAm ? "ከእኛ ጋር ማን ይሰራል?" : "Who Works With Us ?"}
          </h2>
          <p class="text-xs sm:text-sm text-slate-700 font-normal mb-6">
            ${isAm 
              ? "የኢትዮጵያን የትራንስፖርት ዘርፍ የሚያሳድጉ ስትራቴጂካዊ ተቋማትና የንግድ አጋሮች፣ እንዲሁም ስፖንሰሮች።" 
              : "Strategic Institutional And Commercial Partners Driving Ethiopia's Transport Sector Forward. And Sponsors."}
          </p>

          <!-- Auto-Spinning Partner & Sponsor Logos Marquee (Zero Scrollbar) -->
          <div class="bg-white py-3 sm:py-4 px-2 sm:px-4 border border-slate-100 rounded-[3px] shadow-2xs overflow-hidden">
            <div class="etef-logo-marquee-viewport py-2" aria-label="Partner and Sponsor Logos">
              <div class="etef-logo-marquee-track">
                ${[0, 1]
                  .map(
                    (pass) => `
                  <div class="flex items-center gap-4 sm:gap-5 shrink-0" ${pass === 1 ? 'aria-hidden="true"' : ""}>
                    <a href="https://www.awashinsurance.com" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "አዋሽ ኢንሹራንስ ኩባንያ" : "Awash Insurance Company"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Awash Insurance Company">
                      <img src="/images/sponsors/partner_awash_ins.png" alt="Awash Insurance Company" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                    </a>
                    <a href="https://tsehayinsurance.com" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "ፀሐይ ኢንሹራንስ አ.ማ." : "Tsehay Insurance S.C."}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Tsehay Insurance S.C.">
                      <img src="/images/sponsors/partner_tsehay_ins.png" alt="Tsehay Insurance S.C." draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                    </a>
                    <a href="https://ebg.com.et" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "ኢኳቶሪያል ቢዝነስ ግሩፕ" : "Equatorial Business Group"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Equatorial Business Group">
                      <img src="/images/sponsors/partner_ebg.png" alt="Equatorial Business Group" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                    </a>
                    <a href="https://www.era.gov.et" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "የኢትዮጵያ መንገዶች አስተዳደር" : "Ethiopian Roads Administration"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Ethiopian Roads Administration">
                      <img src="/images/sponsors/partner_era.png" alt="Ethiopian Roads Administration" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                    </a>
                    <a href="https://nileinsurancesc.com" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "ናይል ኢንሹራንስ ኩባንያ" : "Nile Insurance Company"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Nile Insurance Company">
                      <img src="/images/sponsors/partner_nile.png" alt="Nile Insurance Company" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                    </a>
                    <a href="https://combanketh.et" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "የኢትዮጵያ ንግድ ባንክ" : "Commercial Bank of Ethiopia"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Commercial Bank of Ethiopia">
                      <img src="/images/sponsors/partner_cbe.png" alt="Commercial Bank of Ethiopia" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                    </a>
                    <a href="https://www.eslse.et" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "የኢትዮጵያ የባህር ትራንስፖርትና ሎጂስቲክስ" : "Ethiopian Shipping and Logistics"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Ethiopian Shipping and Logistics">
                      <img src="/images/sponsors/partner_esl.png" alt="Ethiopian Shipping and Logistics" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                    </a>
                    <a href="https://www.africainsurancesc.com" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "አፍሪካ ኢንሹራንስ ኩባንያ" : "Africa Insurance Company"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Africa Insurance Company">
                      <img src="/images/sponsors/partner_africa_ins.png" alt="Africa Insurance Company" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                    </a>
                    <a href="https://www.globalinsurancesc.com" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${isAm ? "ግሎባል ኢንሹራንስ ኩባንያ" : "Global Insurance Company"}" class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center hover:border-[#00158a]/40" title="Global Insurance Company">
                      <img src="/images/sponsors/partner_global_ins.png" alt="Global Insurance Company" draggable="false" class="w-[108px] sm:w-[140px] h-[54px] sm:h-[68px] object-contain pointer-events-none select-none" />
                    </a>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 6. WHY AND HOW TO BECOME A MEMBER OR PARTNER? (Figma Screenshot 4 & 5: Slanted pale-blue banner + bottom CTA strip below it) -->
      <section class="relative bg-[#eef5fd] border-y border-blue-100/70 py-10 sm:py-12 overflow-hidden mb-10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <!-- Watermark Question Mark in Background -->
            <span class="absolute left-12 -top-6 text-[220px] font-black text-white/80 select-none pointer-events-none leading-none z-0">?</span>

            <!-- Left Title & Chevrons (Figma Screenshot 4) -->
            <div class="lg:col-span-7 relative z-10 flex items-center gap-6">
              <div>
                <h2 class="text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#00158a] tracking-tight leading-[1.15]">
                  ${isAm ? "እንዴት እና ለምን<br/>አባል ወይም አጋር መሆን ይቻላል?" : "WHY AND HOW<br/>TO BECOME"}
                </h2>
                <span class="block text-base sm:text-xl font-semibold text-[#00158a] mt-1 tracking-wide">
                  ${isAm ? "" : "A MEMBER OR PARTNER?"}
                </span>
              </div>
              <div class="hidden sm:flex items-center text-4xl font-light text-[#00158a]/70 tracking-tighter select-none">&gt;&gt;</div>
            </div>

            <!-- Right Video Player Container -->
            <div class="lg:col-span-5 relative z-10 flex flex-col items-center">
              <div class="flex items-center gap-2 font-medium text-sm sm:text-base text-[#00158a] mb-2.5 self-start sm:self-center">
                <i class="fa-solid fa-clapperboard"></i>
                <span>${isAm ? "ቪዲዮውን ይመልከቱ!" : "Play And Watch The Video!"}</span>
              </div>
              <div id="home-feature-video-slot" class="w-full max-w-md">
                ${renderInlineFeatureVideoCard({
                  videoUrl: homeVideoUrl,
                  title: homeVideoTitle,
                  lang,
                  variant: "home",
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Ready To Strengthen CTA Strip below pale blue section (Figma Screenshot 5 & 6) -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-4">
        <div class="flex flex-col sm:flex-row items-center justify-around gap-6">
          <h3 class="text-2xl sm:text-[26px] font-normal text-slate-900 tracking-tight leading-snug text-center sm:text-left">
            ${isAm ? "የትራንስፖርት ዘርፍዎን<br/>ለማጠናከር ዝግጁ ነዎት?" : "Ready To Strengthen<br/>Your Transport Sector?"}
          </h3>
          <a href="/signup" class="inline-block bg-[#00158a] hover:bg-[#00106e] text-white font-semibold text-xs sm:text-sm px-8 py-3 rounded-[7px] shadow-sm transition no-underline shrink-0">
            ${isAm ? "አሁን ይቀላቀሉ" : "JOIN NOW"}
          </a>
        </div>
      </section>
    </main>

    ${renderFooter(lang)}
  `;
}

export default {
  title: {
    ENG: "Ethiopian Transport Employers’ Federation | ETEF",
    "አማ": "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን | ETEF",
  },
  markup: (lang: string) => renderHome(lang as Lang),
};
