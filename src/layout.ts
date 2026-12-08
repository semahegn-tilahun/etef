import type { Lang } from "./i18n";

export interface TocItem {
  href: string;
  label: string;
  extraClass?: string;
  attrs?: string;
}

export function renderMobileToc(lang: Lang, items: TocItem[]): string {
  const isAm = lang === "አማ";
  return `
    <div class="sticky top-[74px] z-40 lg:hidden col-span-1 -mx-4 sm:-mx-6 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 shadow-xs">
      <details class="etef-toc-details w-full">
        <summary class="etef-toc-summary list-none cursor-pointer flex items-center justify-center relative py-3 px-4 select-none">
          <span class="inline-flex items-center justify-center gap-2 border border-slate-300 bg-white hover:bg-slate-50 text-[#00158a] font-bold text-sm px-6 py-2 rounded-[4px] shadow-2xs transition">
            ${isAm ? "የይዘት ማውጫ" : "Table of contents"}
          </span>
          <span class="etef-toc-close-btn absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 items-center justify-center rounded bg-slate-100 hover:bg-slate-200 text-[#00158a] transition" aria-label="${isAm ? "ዝጋ" : "Close"}">
            <i class="fa-solid fa-xmark text-base"></i>
          </span>
        </summary>
        <nav class="px-4 pb-4 pt-2 flex flex-col gap-1.5 border-t border-slate-100 max-h-[65vh] overflow-y-auto bg-white" aria-label="Table of contents">
          ${items
            .map(
              (item) => `
            <a href="${item.href}" ${item.attrs || ""} class="${item.extraClass || ""} etef-toc-link flex items-center justify-between px-4 py-3 bg-[#f1f5f9] hover:bg-blue-50 border border-slate-200/70 rounded-[4px] text-xs font-bold text-slate-900 hover:text-[#00158a] transition no-underline">
              <span>${item.label}</span>
              <span class="text-[#00158a] font-bold text-sm">↓</span>
            </a>
          `
            )
            .join("")}
        </nav>
      </details>
    </div>
  `;
}

export function renderNavbar(activePath: string, lang: Lang, breadcrumbLabel?: string): string {
  const isAm = lang === "አማ";

  const isHomeActive = activePath === "/" || activePath === "/home";
  const isAboutActive = activePath === "/about" || activePath.startsWith("/about");
  const isServicesActive = activePath === "/services" || activePath.startsWith("/services");
  const isMediaActive = activePath === "/news" || activePath.startsWith("/news");
  const isResourcesActive = activePath === "/documents" || activePath.startsWith("/documents") || isMediaActive;
  const isFaqActive = activePath === "/faq" || activePath.startsWith("/faq");
  const isContactActive = activePath === "/contact" || activePath.startsWith("/contact");
  const isSigninActive = activePath === "/signin" || activePath === "/sign-in" || activePath === "/login";
  const isSignupActive = activePath === "/signup" || activePath === "/sign-up" || activePath === "/register" || activePath === "/membership" || activePath === "/memberships";
  const isMoreActive = ["/gallery", "/vacancies", "/partners", "/directors"].some(p => activePath === p || activePath.startsWith(p));

  const navItems = [
    { href: "/", label: isAm ? "መነሻ" : "Home", active: isHomeActive },
    { href: "/about", label: isAm ? "ስለ እኛ" : "About", active: isAboutActive },
    { href: "/services", label: isAm ? "አገልግሎቶች" : "Services", active: isServicesActive },
    { href: "/documents", label: isAm ? "ሀብቶች" : "Resources", active: isResourcesActive },
    { href: "/faq", label: isAm ? "ጥያቄዎች" : "FAQ", active: isFaqActive },
    { href: "/contact", label: isAm ? "ያግኙን" : "Contact", active: isContactActive },
  ];

  return `
    <!-- TOP STRIP: Emblem, Name, Tagline & Language (Sticky single-row header on mobile; desktop top strip) -->
    <div id="etef-top-strip" class="sticky top-0 md:static w-full min-h-[70px] sm:min-h-[96px] py-2 md:pt-0 md:pb-3.5 bg-[#00158a] text-white flex items-center md:items-start border-b border-white/10 overflow-x-clip z-50 md:z-40 shadow-md md:shadow-none">
      <!-- Content Row: Logo, Title, Mobile Hamburger & Desktop Language/Slogan -->
      <div class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full flex items-center md:items-start justify-between gap-2 sm:gap-4 relative pt-0">
        <!-- Left: Bold Edge-to-Edge Logo & Organization Title (No white padding) -->
        <a href="/" class="flex items-center gap-2.5 sm:gap-3.5 text-white no-underline group shrink-0 pt-0">
          <img src="/images/etef_logo_round.png" alt="ETEF Emblem" class="w-[58px] h-[58px] sm:w-[78px] sm:h-[78px] rounded-full object-cover shadow-sm group-hover:scale-105 transition-transform shrink-0" />
          <div class="leading-[1.15] sm:leading-[1.2]">
            <span class="block text-xs sm:text-[15px] font-bold tracking-tight">
              ${isAm ? "የኢትዮጵያ ትራንስፖርት" : "Ethiopian Transport"}
            </span>
            <span class="block text-[11px] sm:text-[13px] font-semibold opacity-95">
              ${isAm ? "አሠሪዎች" : "Employers'"}
            </span>
            <span class="block text-[11px] sm:text-[13px] font-semibold opacity-95">
              ${isAm ? "ፌዴሬሽን" : "Federation"}
            </span>
          </div>
        </a>

        <!-- Mobile Hamburger Button (Aligned horizontally with Logo on mobile) -->
        <button id="etef-mobile-menu-toggle" type="button" class="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition shrink-0" aria-label="Open navigation menu">
          <i class="fa-solid fa-bars text-xl"></i>
        </button>

        <!-- Right Column: #0523a9 Language Tab (Desktop md+ only; mobile uses hamburger drawer) & Slogan -->
        <div class="hidden md:flex flex-col items-end justify-start h-full relative pt-0">
          <!-- Language Selection Background Tab (Flush top-0 extending to viewport right edge) -->
          <div class="hidden sm:block absolute top-0 h-[34px] bg-[#0523a9] pointer-events-none"
               style="right: -100vw; width: calc(100vw + 235px); clip-path: polygon(0 0, 100% 0, 100% 100%, 22px 100%, 0 50%);"></div>

          <!-- Interactive Language Trigger positioned at top: 0 -->
          <div class="relative z-30 h-[34px] flex items-center pr-6 sm:pr-8 pl-8 bg-[#0523a9] sm:bg-transparent">
            <div class="lang-dropdown-container relative flex items-center" data-no-translate="true">
              <button type="button" class="lang-dropdown-btn flex items-center gap-2.5 text-white font-semibold text-xs sm:text-[13px] tracking-wide bg-transparent border-none cursor-pointer outline-none transition hover:brightness-110" aria-label="Choose Language">
                <i class="fa-solid fa-globe text-base text-white"></i>
                <span>${isAm ? "አማ" : "ENG"}</span>
              </button>
              <div class="lang-dropdown-menu hidden absolute right-0 top-full mt-1.5 w-32 bg-white text-slate-800 rounded-[10px] shadow-2xl border border-slate-100 py-1 text-xs z-50">
                <button type="button" class="lang-select-option w-full text-left px-3 py-1.5 hover:bg-blue-50 font-semibold flex items-center justify-between" data-lang="ENG" data-lang-name="English">
                  <span>English</span>
                  ${!isAm ? '<i class="fa-solid fa-check text-[#00158a] text-[10px]"></i>' : ""}
                </button>
                <button type="button" class="lang-select-option w-full text-left px-3 py-1.5 hover:bg-blue-50 font-semibold flex items-center justify-between" data-lang="አማ" data-lang-name="Amharic">
                  <span>አማርኛ</span>
                  ${isAm ? '<i class="fa-solid fa-check text-[#00158a] text-[10px]"></i>' : ""}
                </button>
              </div>
            </div>
          </div>

          <!-- 3-Line Slogan Below Language Tab with explicit gap -->
          <p class="hidden md:block relative z-10 text-[10.5px] sm:text-[11px] text-white/95 font-normal leading-[1.3] max-w-xl text-right mt-3 sm:mt-3.5 pb-1">
            ${isAm 
              ? "<span class='font-medium text-white/90'>ለኢትዮጵያ የትራንስፖርት አሠሪዎች ጠንካራ ድምጽ።</span><br/>የኢትዮጵያ የትራንስፖርት አሠሪዎችን በጋራ በመወከል፣ ፍላጎታቸውን በማስጠበቅ እና<br/>ዘላቂ፣ አስተማማኝና ሰላማዊ የትራንስፖርት ኢንዱስትሪን በመገንባት።" 
              : "<span class='font-medium text-white/90'>A stronger voice for Ethiopia's transport employers. Transport</span><br/>Connecting transport employers, protecting member interests and supporting a<br/>stronger, sustainable and peaceful transport industry."}
          </p>
        </div>
      </div>
    </div>

    <!-- MAIN NAVIGATION ROW (Desktop md+ only; mobile uses top strip with hamburger) -->
    <header id="etef-sticky-nav" class="hidden md:block figma-header bg-[#00158a] text-white shadow-md sticky top-0 z-50 w-full transition-shadow">
      <div class="bg-[#00158a] relative">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-end md:justify-between h-11">
          <!-- Desktop Tabs -->
          <nav id="etef-desktop-nav" class="hidden md:flex items-end h-full gap-1" aria-label="Main Navigation">
            ${navItems
              .map((item) => {
                if (item.href === "/documents") {
                  return `
                    <!-- Resources Tab with Mega Dropdown (Figma Screenshot exact: node-id=921-10) -->
                    <div class="resources-dropdown-container group/resources h-full flex items-end">
                      <a href="/documents" class="nav-tab-link nav-tab-resources px-5 sm:px-6 h-full flex items-center text-xs sm:text-[14px] transition-all no-underline ${
                        item.active
                          ? "nav-tab-active bg-white group-hover/resources:bg-[#9bb0db] text-[#00158a] font-bold rounded-t-[3px] shadow-xs relative"
                          : "text-white/95 hover:text-white font-medium rounded-t-[3px] group-hover/resources:bg-[#9bb0db] group-hover/resources:text-[#00158a] group-hover/resources:font-bold"
                      }">
                        <span>${item.label}</span>
                      </a>

                      <!-- MEGA DROPDOWN (Figma exact: flush at left: 0, 88% width, solid white, 5 items aligned under Resources) -->
                      <div class="resources-dropdown-menu hidden group-hover/resources:block absolute left-0 top-full z-50 w-[88%] lg:w-[86%] max-w-[1260px] bg-white text-slate-900 shadow-2xl border-r border-b border-slate-200/60 pointer-events-auto before:content-[''] before:absolute before:-top-3 before:left-0 before:right-0 before:h-3">
                        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
                          <div class="pl-[260px] sm:pl-[285px] lg:pl-[315px] space-y-7 sm:space-y-8">
                            <div>
                              <a href="/documents" class="text-sm sm:text-base font-bold text-slate-900 hover:text-[#00158a] transition-colors no-underline block tracking-tight">
                                ${isAm ? "የሰነድ ማዕከል" : "Document Resource"}
                              </a>
                            </div>
                            <div>
                              <a href="/news" class="text-sm sm:text-base font-bold text-slate-900 hover:text-[#00158a] transition-colors no-underline block tracking-tight">
                                ${isAm ? "ዜና እና ወቅታዊ መረጃ" : "News & Updated"}
                              </a>
                            </div>
                            <div>
                              <a href="/gallery" class="text-sm sm:text-base font-bold text-slate-900 hover:text-[#00158a] transition-colors no-underline block tracking-tight">
                                ${isAm ? "የፎቶና ቪዲዮ ጋለሪ" : "Gallery & Albume"}
                              </a>
                            </div>
                            <div>
                              <a href="/vacancies" class="text-sm sm:text-base font-bold text-slate-900 hover:text-[#00158a] transition-colors no-underline block tracking-tight">
                                ${isAm ? "ክፍት የሥራ ቦታዎች" : "Job Vacancy"}
                              </a>
                            </div>
                            <div>
                              <a href="/contact#headquarters" class="text-sm sm:text-base font-bold text-slate-900 hover:text-[#00158a] transition-colors no-underline block tracking-tight">
                                ${isAm ? "ማህበራዊ ሚዲያ" : "Social Media"}
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  `;
                }

                return `
                  <a href="${item.href}" class="nav-tab-link ${
                    item.active
                      ? "nav-tab-active bg-white text-[#00158a] font-bold rounded-t-[3px] shadow-xs relative"
                      : "text-white/95 hover:text-white hover:bg-white/10 font-medium rounded-t-[3px]"
                  } px-5 sm:px-6 h-full flex items-center text-xs sm:text-[14px] transition-all no-underline">
                    <span>${item.label}</span>
                  </a>`;
              })
              .join("")}

            <!-- More + Tab with Mega Dropdown (Matching Screenshot: media_1795935148266_294224fd.png) -->
            <div class="more-dropdown-container group/more h-full flex items-end">
              <button type="button" class="nav-tab-link nav-tab-more px-5 sm:px-6 h-full flex items-center text-xs sm:text-[14px] transition-all no-underline cursor-pointer ${
                isMoreActive
                  ? "nav-tab-active bg-white group-hover/more:bg-[#9bb0db] text-[#00158a] font-bold rounded-t-[3px] shadow-xs relative"
                  : "text-white/95 hover:text-white font-medium rounded-t-[3px] group-hover/more:bg-[#9bb0db] group-hover/more:text-[#00158a] group-hover/more:font-bold"
              }">
                <span>${isAm ? "ተጨማሪ +" : "More +"}</span>
              </button>

              <!-- MEGA DROPDOWN (Figma exact: flush at left: 0, 88% width, solid white, items aligned under More+) -->
              <div class="more-dropdown-menu hidden group-hover/more:block absolute left-0 top-full z-50 w-[88%] lg:w-[86%] max-w-[1260px] bg-white text-slate-900 shadow-2xl border-r border-b border-slate-200/60 pointer-events-auto before:content-[''] before:absolute before:-top-3 before:left-0 before:right-0 before:h-3">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
                  <div class="pl-[340px] sm:pl-[400px] lg:pl-[460px] space-y-7 sm:space-y-8">
                    <div>
                      <a href="/signup" class="text-sm sm:text-base font-bold text-slate-900 hover:text-[#00158a] transition-colors no-underline block tracking-tight">
                        ${isAm ? "አባልነት" : "Membership"}
                      </a>
                    </div>
                    <div>
                      <a href="/partners" class="text-sm sm:text-base font-bold text-slate-900 hover:text-[#00158a] transition-colors no-underline block tracking-tight">
                        ${isAm ? "አጋርነት" : "Partnership"}
                      </a>
                    </div>
                    <div>
                      <a href="/news" class="text-sm sm:text-base font-bold text-slate-900 hover:text-[#00158a] transition-colors no-underline block tracking-tight">
                        ${isAm ? "ብሎጎች" : "Blogs"}
                      </a>
                    </div>
                    <div>
                      <a href="/services#sign-up-for-paid-promotion" class="text-sm sm:text-base font-bold text-slate-900 hover:text-[#00158a] transition-colors no-underline block tracking-tight">
                        ${isAm ? "ማስተዋወቂያ" : "Promotion"}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </nav>

          <!-- Right Action: Desktop Sign In & Search Bar (hidden on mobile; included inside hamburger drawer) -->
          <div class="flex items-center gap-2.5 sm:gap-3">
            ${
              isSignupActive
                ? `<a href="/signup" class="hidden md:flex bg-white text-[#00158a] font-bold text-xs px-4 py-1.5 rounded-[7px] shadow-xs transition no-underline items-center gap-1.5">
                    <span>${isAm ? "ይመዝገቡ" : "Sign Up"}</span>
                  </a>`
                : isSigninActive
                ? `<a href="/signin" class="hidden md:flex bg-white text-[#00158a] font-bold text-xs px-4 py-1.5 rounded-[7px] shadow-xs transition no-underline items-center gap-1.5">
                    <span>${isAm ? "ግባ" : "Sign In"}</span>
                  </a>`
                : `<a href="/signin" class="hidden md:flex bg-[#00116e] hover:bg-[#001c9e] border border-white/15 text-white text-xs font-medium px-4 py-1.5 rounded-[7px] transition no-underline items-center gap-1.5">
                    <span>${isAm ? "ግባ" : "Sign In"}</span>
                  </a>`
            }

            <!-- Search Pill (Desktop md+ only; mobile uses hamburger drawer) -->
            <div class="relative hidden md:block">
              <input type="text" placeholder="${isAm ? "ፈልግ..." : "Search"}" class="bg-white/25 hover:bg-white/30 focus:bg-white focus:text-[#00158a] text-white placeholder-white/75 text-xs rounded-[7px] pl-8 pr-3 py-1.5 outline-none transition w-40 sm:w-44 focus:w-52" />
              <i class="fa-solid fa-magnifying-glass text-white/85 absolute left-2.5 top-1/2 -translate-y-1/2 text-xs pointer-events-none"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- SUB-NAV NOTCH BAR (Hidden on homepage; shown on secondary & auth pages) -->
      ${
        isHomeActive && !breadcrumbLabel && !isSignupActive && !isSigninActive
          ? ""
          : `<div id="etef-sub-notch" class="transition-opacity duration-150 relative w-full h-[28px] z-30 pointer-events-none -mb-[28px] hidden md:block">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full relative">
          ${
            breadcrumbLabel
              ? `<div class="absolute top-0 h-full bg-[#eaf2ff] flex items-center pointer-events-auto shadow-2xs" style="left: -100vw; width: calc(100vw + 340px); clip-path: polygon(0 0, 100% 0, calc(100% - 24px) 100%, 0 100%);">
                  <div class="pl-4 sm:pl-6 lg:pl-8 flex items-center gap-2" style="margin-left: 100vw;">
                    <a href="/" class="text-[#00158a] hover:text-[#091f8e] text-sm font-bold inline-flex items-center pl-2 no-underline" title="${isAm ? "መነሻ ገጽ" : "Home"}">
                      <i class="fa-solid fa-house text-sm"></i>
                    </a>
                    <span class="text-[#00158a] font-bold text-xs">&gt;</span>
                    <span class="text-[#00158a] font-bold text-xs sm:text-[13px] whitespace-nowrap">${breadcrumbLabel}</span>
                  </div>
                </div>`
              : isSignupActive
              ? `<div class="absolute top-0 h-full bg-[#eaf2ff] flex items-center pointer-events-auto shadow-2xs" style="left: -100vw; width: calc(100vw + 330px); clip-path: polygon(0 0, 100% 0, calc(100% - 24px) 100%, 0 100%);">
                  <div class="pl-4 sm:pl-6 lg:pl-8 flex items-center gap-2" style="margin-left: 100vw;">
                    <a href="/" class="text-[#00158a] hover:text-[#091f8e] text-sm font-bold inline-flex items-center pl-2 no-underline" title="${isAm ? "መነሻ ገጽ" : "Home"}">
                      <i class="fa-solid fa-house text-sm"></i>
                    </a>
                    <span class="text-[#00158a] font-bold text-xs">&gt;</span>
                    <span class="text-[#00158a] font-bold text-xs sm:text-[13px] whitespace-nowrap">${isAm ? "ለአባልነት ይመዝገቡ" : "Sign Up For Membership"}</span>
                  </div>
                </div>`
              : isSigninActive
              ? `<div class="absolute top-0 h-full bg-[#eaf2ff] flex items-center pointer-events-auto shadow-2xs" style="left: -100vw; width: calc(100vw + 260px); clip-path: polygon(0 0, 100% 0, calc(100% - 24px) 100%, 0 100%);">
                  <div class="pl-4 sm:pl-6 lg:pl-8 flex items-center gap-2" style="margin-left: 100vw;">
                    <a href="/" class="text-[#00158a] hover:text-[#091f8e] text-sm font-bold inline-flex items-center pl-2 no-underline" title="${isAm ? "መነሻ ገጽ" : "Home"}">
                      <i class="fa-solid fa-house text-sm"></i>
                    </a>
                    <span class="text-[#00158a] font-bold text-xs">&gt;</span>
                    <span class="text-[#00158a] font-bold text-xs sm:text-[13px] whitespace-nowrap">${isAm ? "ግባ" : "Sign In"}</span>
                  </div>
                </div>`
              : `<div class="absolute top-0 h-full bg-[#eaf2ff] flex items-center pointer-events-auto" style="left: -100vw; width: calc(100vw + 142px); clip-path: polygon(0 0, 100% 0, calc(100% - 24px) 100%, 0 100%);">
                  <div class="pl-4 sm:pl-6 lg:pl-8 flex items-center" style="margin-left: 100vw;">
                    <a href="/" class="text-[#00158a] hover:text-[#091f8e] font-bold text-sm inline-flex items-center pl-[34px] sm:pl-[40px]" title="${isAm ? "መነሻ ገጽ" : "Home"}">
                      <i class="fa-solid fa-house text-sm"></i>
                    </a>
                  </div>
                </div>`
          }
        </div>
      </div>`
      }
    </header>
  `;
}

export function renderPlatformBanner(lang: Lang): string {
  const isAm = lang === "አማ";
  return `
    <!-- FIGMA PRE-FOOTER PLATFORM BANNER (Figma node 2026:918 / 1098:1049) -->
    <section class="relative bg-[#00158a] text-white py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <!-- Background exact truck overlay from Figma node 1098:1045 -->
      <div class="absolute inset-0 opacity-20 pointer-events-none bg-cover bg-center" style="background-image: url('/images/figma_prefooter_truck.png');"></div>
      
      <div class="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span class="text-[10px] font-extrabold uppercase tracking-widest text-blue-200 block mb-1.5">
            ${isAm ? "ይፋዊ የኢትራአፌ መድረክ" : "OFFICIAL ETEF PLATFORM"}
          </span>
          <h3 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
            ${isAm ? "አንድ ፌዴሬሽን። አንድ አስተማማኝ ዲጂታል መድረክ።" : "One federation. One trusted digital home."}
          </h3>
          <p class="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl font-normal">
            ${isAm 
              ? "በአገር አቀፍ ደረጃ 17 የአሠሪ ማኅበራትንና ከ6,652 በላይ የንግድ ተሽከርካሪ አሠሪዎችን በአንድነት የሚያስተባብር።" 
              : "Uniting 17 employers' associations and over 6,652 commercial transport operators nationwide."}
          </p>
        </div>

        <a href="/contact" class="bg-white hover:bg-slate-100 text-[#00158a] font-extrabold text-xs sm:text-sm px-6 py-3 rounded-[7px] shadow-md transition self-start md:self-auto shrink-0 no-underline">
          <span>${isAm ? "ኢትራአፌን ያግኙ" : "Connect with ETEF"}</span>
        </a>
      </div>
    </section>
  `;
}

export function renderFooter(lang: Lang): string {
  const isAm = lang === "አማ";
  return `
    ${renderPlatformBanner(lang)}

    <!-- FIGMA EXACT DEEP BLUE #00158a FOOTER (Figma node 2026:914) -->
    <footer class="bg-[#00158a] text-white pt-12 pb-8 border-t border-white/20 relative">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/20">
          <!-- Column 1: Logo & Statutory Mission Statement -->
          <div class="md:col-span-4 space-y-4">
            <div class="flex items-center gap-3">
              <img src="/images/etef_logo_round.png" alt="ETEF Logo" class="w-14 h-14 rounded-full object-cover shadow-sm shrink-0" />
              <div class="text-xs sm:text-sm font-extrabold uppercase tracking-wide leading-tight">
                ${isAm ? "የኢትዮጵያ ትራንስፖርት<br/>አሠሪዎች ፌዴሬሽን" : "ETHIOPIAN TRANSPORT<br/>EMPLOYERS FEDERATION"}
              </div>
            </div>
            <p class="text-xs text-white/90 leading-relaxed max-w-sm">
              ${isAm 
                ? "በኢትዮጵያ ውስጥ የንግድ ትራንስፖርት አሠሪዎችን፣ የደረቅ ጭነት፣ የሕዝብ ትራንስፖርት፣ የታክሲ እና የመኪና መጎተትና ማንሳት ማኅበራትን የሚያቀፍ ከፍተኛ ብሔራዊ ፌዴሬሽን። ግንቦት 4 ቀን 2010 ዓ.ም. የተመሠረተ።" 
                : "The premier statutory national apex federation bringing together diverse member associations across freight, public passenger transport, taxi, and car towing and hoisting services in Ethiopia. Certified May 12, 2018 (Ginbot 4, 2010 E.C.)."}
            </p>
          </div>

          <!-- Column 2: | EXPLORE -->
          <div class="md:col-span-3 space-y-2 text-xs">
            <h4 class="font-extrabold text-white uppercase tracking-wider mb-3">
              ${isAm ? "| ማውጫ" : "| EXPLORE"}
            </h4>
            <ul class="space-y-2 text-white/90 font-medium">
              <li><a href="/about" class="hover:text-white transition flex items-center gap-1.5"><span>&gt;</span> <span>${isAm ? "ስለ ኢትራአፌ" : "About ETEF"}</span></a></li>
              <li><a href="/services" class="hover:text-white transition flex items-center gap-1.5"><span>&gt;</span> <span>${isAm ? "አገልግሎቶች" : "Our Services"}</span></a></li>
              <li><a href="/directors" class="hover:text-white transition flex items-center gap-1.5"><span>&gt;</span> <span>${isAm ? "የሥራ አመራር ቦርድ" : "Executive Board"}</span></a></li>
              <li><a href="/membership" class="hover:text-white transition flex items-center gap-1.5"><span>&gt;</span> <span>${isAm ? "የአባልነት መመሪያ" : "Membership Guide"}</span></a></li>
              <li><a href="/partners" class="hover:text-white transition flex items-center gap-1.5"><span>&gt;</span> <span>${isAm ? "ስልታዊ አጋሮች" : "Strategic Partners"}</span></a></li>
            </ul>
          </div>

          <!-- Column 3: | RESOURCES -->
          <div class="md:col-span-2 space-y-2 text-xs">
            <h4 class="font-extrabold text-white uppercase tracking-wider mb-3">
              ${isAm ? "| መረጃዎች" : "| RESOURCES"}
            </h4>
            <ul class="space-y-2 text-white/90 font-medium">
              <li><a href="/news" class="hover:text-white transition flex items-center gap-1.5"><span>&gt;</span> <span>${isAm ? "የዘርፉ ዜናዎች" : "Industry News"}</span></a></li>
              <li><a href="/vacancies" class="hover:text-white transition flex items-center gap-1.5"><span>&gt;</span> <span>${isAm ? "ክፍት የሥራ ቦታዎች" : "Job Openings"}</span></a></li>
              <li><a href="/documents" class="hover:text-white transition flex items-center gap-1.5"><span>&gt;</span> <span>${isAm ? "ሰነዶችና ሕጎች" : "Documents & Laws"}</span></a></li>
              <li><a href="/gallery" class="hover:text-white transition flex items-center gap-1.5"><span>&gt;</span> <span>${isAm ? "የፎቶ ማዕከል" : "Media Gallery"}</span></a></li>
              <li><a href="/faq" class="hover:text-white transition flex items-center gap-1.5"><span>&gt;</span> <span>${isAm ? "ተደጋጋሚ ጥያቄዎች" : "Regulatory FAQ"}</span></a></li>
            </ul>
          </div>

          <!-- Column 4: | CONTACT & CONNECT -->
          <div class="md:col-span-3 space-y-2.5 text-xs">
            <h4 class="font-extrabold text-white uppercase tracking-wider mb-3">
              ${isAm ? "| አድራሻና ግንኙነት" : "| CONTACT & CONNECT"}
            </h4>
            <ul class="space-y-2 text-white/90 font-medium">
              <li class="flex items-start gap-2">
                <i class="fa-solid fa-location-dot text-blue-200 mt-0.5 shrink-0"></i>
                <span class="footer-contact-address">${isAm ? "ዋናው መሥሪያ ቤት፤ ሸገር ሲቲ ሕንፃ፣ 3ኛ ፎቅ፣ ቢሮ ቁ. 301፣ አቃቂ ቃሊቲ፣ አዲስ አበባ ኢትዮጵያ" : "Headquarters Shager City Building, 3rd Floor, B-No: 301 Akaki Kality, Addis Ababa Ethiopia"}</span>
              </li>
              <li class="flex items-center gap-2">
                <i class="fa-solid fa-phone text-blue-200 shrink-0"></i>
                <a href="tel:+251980724573" class="footer-contact-phone hover:text-white transition">+251 980724573</a>
              </li>
              <li class="flex items-center gap-2">
                <i class="fa-solid fa-envelope text-blue-200 shrink-0"></i>
                <a href="mailto:etef@etef.org.et" class="footer-contact-email hover:text-white transition">etef@etef.org.et</a>
              </li>
              <li>
                <a href="/contact" class="hover:text-white transition inline-flex items-center gap-1.5 text-blue-100 font-bold">
                  <span>&gt;</span> <span>${isAm ? "ያግኙን" : "Contact Secretariat"}</span>
                </a>
              </li>
            </ul>
            <div class="flex items-center gap-3 pt-1">
              <a href="https://t.me" target="_blank" rel="noopener noreferrer" class="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition" aria-label="Telegram"><i class="fa-brands fa-telegram text-xs"></i></a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition" aria-label="Facebook"><i class="fa-brands fa-facebook-f text-xs"></i></a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" class="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition" aria-label="X"><i class="fa-brands fa-x-twitter text-xs"></i></a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in text-xs"></i></a>
            </div>
          </div>
        </div>

        <!-- Bottom Copyright -->
        <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-100">
          <p>© ${new Date().getFullYear()} ${isAm ? "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን። መብቱ በሕግ የተጠበቀ ነው።" : "Ethiopian Transport Employers' Federation. All rights reserved."}</p>
          <div class="flex items-center gap-4">
            <a href="/privacy" class="hover:text-white transition">${isAm ? "የግላዊነት ፖሊሲ" : "Privacy Policy"}</a>
            <span>•</span>
            <a href="/terms" class="hover:text-white transition">${isAm ? "የአገልግሎት ውል" : "Terms of Service"}</a>
          </div>
        </div>
      </div>

      <!-- Floating Scroll to Top Button (hidden until page scrolls) -->
      <button type="button" id="scroll-to-top" class="hidden fixed bottom-6 right-6 w-11 h-11 rounded-full bg-[#00158a] hover:bg-[#00106e] text-white items-center justify-center transition-all duration-200 shadow-2xl z-40 border border-white/30 cursor-pointer opacity-0 pointer-events-none" aria-label="Back to top">
        <i class="fa-solid fa-arrow-up text-sm"></i>
      </button>
    </footer>
  `;
}
