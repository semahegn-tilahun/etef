import { renderNavbar, renderFooter, renderMobileToc } from "../layout";
import { adminStore, normalizePartnerTierBucket, renderPartnerOrSponsorCards } from "../adminStore";
import type { Lang } from "../i18n";

export function renderPartners(lang: Lang): string {
  const isAm = lang === "አማ";
  const allActive = adminStore
    .getPartners()
    .filter((p) => p.status !== "Draft")
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  const sponsors1 = allActive.filter((p) => normalizePartnerTierBucket(p.tier) === "sponsor_1");
  const sponsors2 = allActive.filter((p) => normalizePartnerTierBucket(p.tier) === "sponsor_2");
  const sponsors3 = allActive.filter((p) => normalizePartnerTierBucket(p.tier) === "sponsor_3");
  const partners = allActive.filter((p) => normalizePartnerTierBucket(p.tier) === "partner");

  return `
    ${renderNavbar("/partners", lang)}

    <main class="figma-partners font-sans bg-slate-50/50 pb-16">
      <!-- 1. HERO SECTION -->
      <section class="relative h-[210px] sm:h-[380px] lg:h-[400px] flex items-end overflow-hidden bg-slate-900">
        <img
          src="/images/partners_hero_torso.jpg"
          alt="ETEF Sponsors and Partners"
          class="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.90]"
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
                  ${isAm ? "ስትራቴጂካዊ ጥምረትና ስፖንሰርሺፕ" : "Sponsors & Strategic Institutional Network"}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${isAm ? "ስፖንሰሮችና አጋሮች" : "Sponsors & Partners"}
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

      <!-- 2. TWO-COLUMN LAYOUT -->
      <div class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

          ${renderMobileToc(lang, [
            { href: "#sponsors-levels", label: isAm ? "1ኛ–3ኛ ደረጃ ስፖንሰሮች" : "Sponsors (Levels 1–3)" },
            { href: "#strategic-partners", label: isAm ? "የመንግሥትና ስትራቴጂካዊ አጋሮች" : "Strategic Partners" },
            { href: "#affiliated-associations", label: isAm ? "አባል የአሠሪ ማኅበራት" : "Affiliated Associations" },
            { href: "#become-partner", label: isAm ? "ስፖንሰር ወይም አጋር ይሁኑ" : "Become a Sponsor / Partner" },
          ])}

          <!-- LEFT STICKY SIDEBAR -->
          <aside class="hidden lg:block lg:col-span-3 space-y-2 sticky top-24 z-30">
            <a href="#sponsors-levels" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-[#eef5fd] border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "1ኛ–3ኛ ደረጃ ስፖንሰሮች" : "Sponsors (1st, 2nd & 3rd Level)"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#strategic-partners" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-[#eef5fd] border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "የመንግሥትና ስትራቴጂካዊ አጋሮች" : "Strategic Partners"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#affiliated-associations" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-[#eef5fd] border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "አባል የአሠሪ ማኅበራት" : "Affiliated Associations"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#become-partner" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-[#eef5fd] border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "አጋር / ስፖንሰር ይሁኑ" : "Become a Sponsor / Partner"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
          </aside>

          <!-- RIGHT MAIN CONTENT AREA -->
          <div class="lg:col-span-9 space-y-12">

            <!-- SECTION 1: SPONSORS BY LEVEL (1ST, 2ND, 3RD LEVEL SPONSORS) -->
            <section id="sponsors-levels" class="scroll-mt-24 space-y-8">
              <div class="border-b border-slate-200 pb-4">
                <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
                  ${isAm ? "የፌዴሬሽኑ ይፋዊ ስፖንሰሮች" : "OFFICIAL FEDERATION SPONSORS"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
                  ${isAm ? "1ኛ፣ 2ኛ እና 3ኛ ደረጃ ስፖንሰሮች" : "Federation Sponsors by Tier"}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                  ${isAm
                    ? "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽንን መርሃ-ግብሮች፣ የተሽከርካሪ ደህንነትና የልማት ስራዎችን የሚደግፉ የ1ኛ፣ የ2ኛ እና የ3ኛ ደረጃ ስፖንሰሮች።"
                    : "Official corporate and financial institutions sponsoring ETEF national assemblies, fleet safety initiatives, and employer development programs across three recognition levels."}
                </p>
              </div>

              <!-- 1ST LEVEL SPONSORS -->
              <div class="space-y-4">
                <div class="flex items-center gap-3">
                  <span class="px-3 py-1 rounded-full bg-[#00158a] text-white text-xs font-extrabold uppercase tracking-wider">
                    ${isAm ? "1ኛ ደረጃ ስፖንሰሮች" : "1st Level Sponsors"}
                  </span>
                  <div class="h-px flex-1 bg-slate-200"></div>
                </div>
                <div id="sponsors-level-1-grid" class="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
                  ${
                    sponsors1.length > 0
                      ? renderPartnerOrSponsorCards(sponsors1, lang)
                      : `<div class="col-span-full bg-white border border-dashed border-slate-200 rounded-xl p-5 text-center text-xs text-slate-400">${isAm ? "ምንም የ1ኛ ደረጃ ስፖንሰር የለም" : "No 1st level sponsors published yet."}</div>`
                  }
                </div>
              </div>

              <!-- 2ND LEVEL SPONSORS -->
              <div class="space-y-4">
                <div class="flex items-center gap-3">
                  <span class="px-3 py-1 rounded-full bg-[#eef5fd] text-[#00158a] border border-[#00158a]/30 text-xs font-extrabold uppercase tracking-wider">
                    ${isAm ? "2ኛ ደረጃ ስፖንሰሮች" : "2nd Level Sponsors"}
                  </span>
                  <div class="h-px flex-1 bg-slate-200"></div>
                </div>
                <div id="sponsors-level-2-grid" class="grid grid-cols-2 lg:grid-cols-2 gap-2.5 sm:gap-5">
                  ${
                    sponsors2.length > 0
                      ? renderPartnerOrSponsorCards(sponsors2, lang)
                      : `<div class="col-span-full bg-white border border-dashed border-slate-200 rounded-xl p-5 text-center text-xs text-slate-400">${isAm ? "ምንም የ2ኛ ደረጃ ስፖንሰር የለም" : "No 2nd level sponsors published yet."}</div>`
                  }
                </div>
              </div>

              <!-- 3RD LEVEL SPONSORS -->
              <div class="space-y-4">
                <div class="flex items-center gap-3">
                  <span class="px-3 py-1 rounded-full bg-white text-[#00158a] border border-slate-300 text-xs font-extrabold uppercase tracking-wider">
                    ${isAm ? "3ኛ ደረጃ ስፖንሰሮች" : "3rd Level Sponsors"}
                  </span>
                  <div class="h-px flex-1 bg-slate-200"></div>
                </div>
                <div id="sponsors-level-3-grid" class="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
                  ${
                    sponsors3.length > 0
                      ? renderPartnerOrSponsorCards(sponsors3, lang)
                      : `<div class="col-span-full bg-white border border-dashed border-slate-200 rounded-xl p-5 text-center text-xs text-slate-400">${isAm ? "ምንም የ3ኛ ደረጃ ስፖንሰር የለም" : "No 3rd level sponsors published yet."}</div>`
                  }
                </div>
              </div>
            </section>

            <!-- SECTION 2: INSTITUTIONAL & STRATEGIC PARTNERS (SEPARATE FROM SPONSORS) -->
            <section id="strategic-partners" class="scroll-mt-24 space-y-6 pt-4 border-t border-slate-200">
              <div>
                <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
                  ${isAm ? "ተቋማዊ አጋርነት (ከስፖንሰሮች ተለይቶ)" : "INSTITUTIONAL PARTNERS"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
                  ${isAm ? "ስትራቴጂካዊ እና የቁጥጥር አጋሮች" : "Strategic & Regulatory Partners"}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                  ${isAm
                    ? "ኢትራአፌ በሶስትዮሽ የፖሊሲ ውይይት፣ የሕግ ማሻሻያና የትራንስፖርት የአሰራር ደረጃዎች ዙሪያ በጋራ የሚሰራባቸው ቁልፍ ተቋማዊ አጋሮች።"
                    : "Government ministries, regulatory authorities, and institutional allies collaborating with ETEF on tripartite social dialogue, transport policy, and compliance."}
                </p>
              </div>

              <div id="partners-list-grid" class="grid grid-cols-2 gap-2.5 sm:gap-6">
                ${
                  partners.length > 0
                    ? renderPartnerOrSponsorCards(partners, lang)
                    : `<div class="col-span-full bg-white border border-dashed border-slate-200 rounded-xl p-5 text-center text-xs text-slate-400">${isAm ? "ምንም አጋር አልተጨመረም" : "No strategic partners published yet."}</div>`
                }
              </div>
            </section>

            <!-- SECTION 3: AFFILIATED ASSOCIATIONS -->
            <section id="affiliated-associations" class="scroll-mt-24 space-y-6 pt-4 border-t border-slate-200">
              <div>
                <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
                  ${isAm ? "የፌዴሬሽኑ አባላት" : "FOUNDING BASE"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
                  ${isAm ? "አባል የትራንስፖርት አሠሪዎች ማኅበራት" : "Affiliated Employers' Associations"}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                  ${isAm
                    ? "በመላው ኢትዮጵያ የሚገኙ 17 የአሠሪ ማኅበራትን እና ከ6,652 በላይ የንግድ ተሽከርካሪ ባለንብረቶችን በአንድነት ያቀፈ ብሔራዊ አውታር።"
                    : "Representing 17 employers' associations and over 6,652 commercial transport operators across all regions of Ethiopia."}
                </p>
              </div>

              <div class="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
                <div class="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2.5 sm:gap-4 hover:shadow-sm transition">
                  <div class="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-[#eef5fd] rounded-xl flex items-center justify-center p-2">
                    <img src="/images/partner_aartb.png" alt="Addis Ababa" class="w-full h-full object-contain" />
                  </div>
                  <div class="min-w-0">
                    <h4 class="text-[11px] sm:text-xs font-bold text-slate-900 mb-1 leading-snug">
                      ${isAm ? "የአዲስ አበባ ከተማ ትራንስፖርት አሠሪዎች ማኅበር" : "Addis Ababa City Transport Association"}
                    </h4>
                    <p class="text-[10px] sm:text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "የከተማ ተሳፋሪና ስርጭት" : "Urban passenger transit & distribution"}</p>
                    <span class="inline-block px-1.5 sm:px-2 py-0.5 bg-[#eef5fd] text-[#00158a] text-[9px] sm:text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>

                <div class="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2.5 sm:gap-4 hover:shadow-sm transition">
                  <div class="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-[#eef5fd] rounded-xl flex items-center justify-center p-2">
                    <img src="/images/partner_oromia_freight.png" alt="Oromia Freight" class="w-full h-full object-contain" />
                  </div>
                  <div class="min-w-0">
                    <h4 class="text-[11px] sm:text-xs font-bold text-slate-900 mb-1 leading-snug">
                      ${isAm ? "የኦሮሚያ የደረቅ ጭነት አሠሪዎች ማኅበር" : "Oromia Freight Transporters Association"}
                    </h4>
                    <p class="text-[10px] sm:text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "ከባድ የጅምላና የኢንዱስትሪ ካርጎ" : "Heavy dry bulk & industrial haulage"}</p>
                    <span class="inline-block px-1.5 sm:px-2 py-0.5 bg-[#eef5fd] text-[#00158a] text-[9px] sm:text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>

                <div class="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2.5 sm:gap-4 hover:shadow-sm transition">
                  <div class="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-[#eef5fd] rounded-xl flex items-center justify-center font-bold text-xs text-[#00158a]">
                    <span>DCT</span>
                  </div>
                  <div class="min-w-0">
                    <h4 class="text-[11px] sm:text-xs font-bold text-slate-900 mb-1 leading-snug">
                      ${isAm ? "የኢትዮ-ጅቡቲ የደረቅ ጭነት ባለንብረቶች ማኅበር" : "Ethio-Djibouti Dry Cargo Operators"}
                    </h4>
                    <p class="text-[10px] sm:text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "አገር አቋራጭ የኮንቴይነር ጭነት" : "Cross-border containerized haulage"}</p>
                    <span class="inline-block px-1.5 sm:px-2 py-0.5 bg-[#eef5fd] text-[#00158a] text-[9px] sm:text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>

                <div class="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2.5 sm:gap-4 hover:shadow-sm transition">
                  <div class="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-[#eef5fd] rounded-xl flex items-center justify-center font-bold text-xs text-[#00158a]">
                    <span>PTA</span>
                  </div>
                  <div class="min-w-0">
                    <h4 class="text-[11px] sm:text-xs font-bold text-slate-900 mb-1 leading-snug">
                      ${isAm ? "የሀገር አቋራጭ አውቶቡስ አሠሪዎች ማኅበር" : "Cross-Country Inter-City Bus Fleet"}
                    </h4>
                    <p class="text-[10px] sm:text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "አገር አቀፍ የተሳፋሪ ትራንስፖርት" : "Nationwide passenger transit network"}</p>
                    <span class="inline-block px-1.5 sm:px-2 py-0.5 bg-[#eef5fd] text-[#00158a] text-[9px] sm:text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>

                <div class="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2.5 sm:gap-4 hover:shadow-sm transition">
                  <div class="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-[#eef5fd] rounded-xl flex items-center justify-center font-bold text-xs text-[#00158a]">
                    <span>TRA</span>
                  </div>
                  <div class="min-w-0">
                    <h4 class="text-[11px] sm:text-xs font-bold text-slate-900 mb-1 leading-snug">
                      ${isAm ? "የተሽከርካሪ መጎተትና ማንሳት ማኅበር" : "Vehicle Towing & Recovery Association"}
                    </h4>
                    <p class="text-[10px] sm:text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "24/7 የሀይዌይ ድንገተኛ አደጋ ድጋፍ" : "24/7 highway breakdown assistance"}</p>
                    <span class="inline-block px-1.5 sm:px-2 py-0.5 bg-[#eef5fd] text-[#00158a] text-[9px] sm:text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>

                <div class="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2.5 sm:gap-4 hover:shadow-sm transition">
                  <div class="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-[#eef5fd] rounded-xl flex items-center justify-center font-bold text-xs text-[#00158a]">
                    <span>BFA</span>
                  </div>
                  <div class="min-w-0">
                    <h4 class="text-[11px] sm:text-xs font-bold text-slate-900 mb-1 leading-snug">
                      ${isAm ? "የፈሳሽ ነዳጅና ጅምላ ጭነት አጓጓዦች ማኅበር" : "Bulk Liquid & Fuel Carriers Union"}
                    </h4>
                    <p class="text-[10px] sm:text-[11px] text-slate-500 mb-1 font-normal">${isAm ? "የነዳጅ ስርጭትና የደህንነት ፕሮቶኮል" : "Energy distribution & cargo safety"}</p>
                    <span class="inline-block px-1.5 sm:px-2 py-0.5 bg-[#eef5fd] text-[#00158a] text-[9px] sm:text-[10px] font-bold rounded">${isAm ? "መሥራች አባል" : "Founding Member"}</span>
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 4: BECOME A SPONSOR OR PARTNER CALLOUT -->
            <section id="become-partner" class="scroll-mt-24 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
              <div class="space-y-2 text-center sm:text-left max-w-xl">
                <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block">
                  ${isAm ? "ስፖንሰርሺፕ እና ስትራቴጂካዊ ትብብር" : "SPONSORSHIP & PARTNERSHIP INQUIRY"}
                </span>
                <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  ${isAm ? "ከከፍተኛው የትራንስፖርት ፌዴሬሽን ጋር ስፖንሰር ወይም አጋር ይሁኑ" : "Sponsor or Partner With Ethiopia's Apex Transport Federation"}
                </h3>
                <p class="text-xs text-slate-600 font-normal leading-relaxed">
                  ${isAm
                    ? "ኢትራአፌ ከኢንሹራንስ ኩባንያዎች፣ ከፋይናንስ ተቋማት፣ ከተሽከርካሪ አምራቾችና ከዓለም አቀፍ ድርጅቶች ጋር በትብብር ይሰራል::"
                    : "ETEF welcomes 1st, 2nd, and 3rd level corporate sponsors as well as institutional, regulatory, and technical development partners."}
                </p>
              </div>
              <a href="/contact?subject=partnership" class="shrink-0 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-lg shadow-xs transition no-underline flex items-center gap-2">
                <span>${isAm ? "ስለ አጋርነት ያነጋግሩን" : "Inquire Sponsorship / Partnership"}</span>
                <i class="fa-solid fa-arrow-right text-xs"></i>
              </a>
            </section>

            <!-- READY TO STRENGTHEN CTA BANNER -->
            <section class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs mt-10">
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-center sm:text-left">
                ${isAm ? "የትራንስፖርት ዘርፍዎን ለማጠናከር ዝግጁ ነዎት?" : "Ready To Strengthen<br class='hidden sm:block'/>Your Transport Sector?"}
              </h3>
              <a href="/signup" class="shrink-0 bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs sm:text-sm px-7 py-3 rounded-md shadow-xs transition no-underline tracking-wide uppercase">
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
    ENG: "Sponsors & Partners - Ethiopian Transport Employers Federation",
    "አማ": "ስፖንሰሮችና አጋሮች - የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  },
  markup: (lang: string) => renderPartners(lang as Lang),
};
