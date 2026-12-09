// ETEF Centralized Admin State & CMS Store
// Manages persistence, audit logs, and live hydration for:
// - Hero Sections & Slow-Motion Backgrounds
// - Board Members & Photos
// - Job Vacancies
// - News & Bulletins
// - Partners & Sponsors
// - Page Contents & Proclamations
// - System & Activity Logs

import { resolvePartnerWebsite } from "./partnersData";

export interface HeroItem {
  id: string; // 'home' | 'about' | 'news' | 'vacancies' | 'partners' | 'faq' | 'contact'
  pageName: string;
  route: string;
  image: string;
  videoUrl?: string;
  mediaType?: "image" | "video";
  title: string;
  titleAm?: string;
  subtitle: string;
  subtitleAm?: string;
  badge: string;
  badgeAm?: string;
  brightness: string; // e.g. 'brightness-105'
  overlay: string; // e.g. 'from-primary-950/85 via-blue-900/60 to-primary-950/90'
  updatedAt?: string;
}

export interface HeroPromotionItem {
  id: string;
  badgeEng: string;
  badgeAm: string;
  titleEng: string;
  titleAm: string;
  subtitleEng?: string;
  subtitleAm?: string;
  mediaType: "image" | "video";
  image: string;
  videoUrl?: string;
  ctaLabelEng: string;
  ctaLabelAm: string;
  ctaHref: string;
  active: boolean;
  updatedAt: string;
}

export interface HomeHeroSlide {
  id: string;
  source: "hero" | "news" | "vacancy" | "promotion";
  badge: string;
  title: string;
  subtitle?: string;
  targetHref: string;
  mediaType: "image" | "video";
  image: string;
  videoUrl?: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}

export interface BoardMemberItem {
  bioKey: string;
  nameEng: string;
  nameAm: string;
  roleEng: string;
  roleAm: string;
  roleBadgeEng: string;
  roleBadgeAm: string;
  descEng: string;
  descAm: string;
  image: string;
  isPlaceholder: boolean;
}

export interface VacancyItem {
  id: string;
  title: string;
  titleAm?: string;
  station: string;
  stationAm?: string;
  department?: string;
  employerType?: "etef" | "member" | "partner";
  employerName?: string;
  employerNameAm?: string;
  filterCategory?: "policy" | "logistics" | "admin" | "training" | "all";
  type: string;
  candidates: number;
  deadline: string;
  status: "Active" | "Closed";
  category: string;
  salary: string;
  overview: string;
  overviewAm?: string;
  responsibilitiesEng?: string;
  responsibilitiesAm?: string;
  requirementsEng?: string;
  requirementsAm?: string;
  applyEmail?: string;
  postedAt?: string;
}

function escapeVacancyHtml(value: string): string {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function inferVacancyCategorySlug(v: VacancyItem): string {
  if (v.filterCategory && v.filterCategory !== "all") return v.filterCategory;
  const hay = `${v.category || ""} ${v.department || ""} ${v.title || ""}`.toLowerCase();
  if (/policy|advoca|law|legal|government|proclam/.test(hay)) return "policy";
  if (/logistic|fleet|freight|customs|dispatch|transport|corridor/.test(hay)) return "logistics";
  if (/train|safety|capacity/.test(hay)) return "training";
  if (/admin|finance|hr|account/.test(hay)) return "admin";
  return "all";
}

function inferVacancyEmployerSlug(v: VacancyItem): string {
  if (v.employerType) return v.employerType;
  const hay = `${v.employerName || ""} ${v.department || ""} ${v.overview || ""}`.toLowerCase();
  if (/partner|አጋር/.test(hay)) return "partner";
  if (/member|association|plc|bus|haulage|አባል/.test(hay)) return "member";
  return "etef";
}

export function renderPublicVacancyCardsMarkup(vacancies: VacancyItem[], lang: string): string {
  const isAm = lang === "አማ";
  return vacancies
    .map((v) => {
      const title = isAm ? v.titleAm || v.title : v.title;
      const empSlug = inferVacancyEmployerSlug(v);
      const catSlug = inferVacancyCategorySlug(v);
      const defaultEmpLabel =
        empSlug === "member"
          ? isAm
            ? "አባል ድርጅት"
            : "Member Organization"
          : empSlug === "partner"
          ? isAm
            ? "አጋር ተቋም"
            : "Partner Organization"
          : isAm
          ? "የፌዴሬሽኑ ሴክሬታሪያት"
          : "ETEF Secretariat";
      const badgeLabel = (isAm ? v.employerNameAm : v.employerName) || v.department || v.category || defaultEmpLabel;
      const subtitle =
        (isAm ? v.employerNameAm || v.overviewAm : v.employerName || v.overview) ||
        defaultEmpLabel;
      const station = isAm ? v.stationAm || v.station : v.station;
      const deadlineLabel = v.deadline || (isAm ? "ክፍት" : "Open");

      return `
        <div
          data-job-id="${escapeVacancyHtml(v.id)}"
          data-category="${escapeVacancyHtml(catSlug)}"
          data-employer="${escapeVacancyHtml(empSlug)}"
          class="job-listing-card bg-white rounded-xl border border-slate-200/90 p-2.5 sm:p-5 hover:border-[#00158a] hover:shadow-md transition-all group flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-5 cursor-pointer relative overflow-hidden min-w-0"
        >
          <div class="absolute left-0 top-0 bottom-0 w-1 bg-[#00158a] opacity-0 group-hover:opacity-100 transition-opacity"></div>

          <div class="flex-grow min-w-0">
            <div class="flex flex-wrap items-center justify-between sm:justify-start gap-1.5 sm:gap-2.5 mb-1.5 sm:mb-2">
              <span class="bg-[#eef5fd] text-[#00158a] border border-blue-200/70 text-[8.5px] sm:text-xs font-bold px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded truncate max-w-full">
                ${escapeVacancyHtml(badgeLabel)}
              </span>
              <span class="text-slate-400 text-[9px] sm:text-xs flex items-center gap-1 whitespace-nowrap">
                <i class="fa-regular fa-clock text-[#00158a]/70"></i> ${escapeVacancyHtml(v.type || (isAm ? "ሙሉ ጊዜ" : "Full-Time"))}
              </span>
            </div>

            <h3 class="text-xs sm:text-lg md:text-xl font-bold text-slate-900 mb-1 group-hover:text-[#00158a] transition-colors leading-snug line-clamp-2">
              ${escapeVacancyHtml(title)}
            </h3>

            <p class="text-[10px] sm:text-sm font-medium text-slate-600 mb-1.5 sm:mb-2 line-clamp-1 sm:line-clamp-2">
              ${escapeVacancyHtml(subtitle)}
            </p>

            <div class="flex flex-wrap gap-x-2.5 sm:gap-x-4 gap-y-1 text-[9.5px] sm:text-xs md:text-sm text-slate-500">
              <span class="flex items-center gap-1 truncate max-w-full">
                <i class="fa-solid fa-location-dot text-[#00158a] shrink-0"></i>
                <span class="truncate">${escapeVacancyHtml(station || (isAm ? "አዲስ አበባ" : "Addis Ababa"))}</span>
              </span>
              ${
                v.salary && v.salary !== "Standard Scale" && v.salary !== "Negotiable"
                  ? `<span class="hidden sm:flex items-center gap-1.5"><i class="fa-solid fa-money-bill-wave text-[#00158a] shrink-0"></i> ${escapeVacancyHtml(v.salary)}</span>`
                  : ""
              }
              <span class="flex items-center gap-1 whitespace-nowrap">
                <i class="fa-regular fa-calendar text-[#00158a] shrink-0"></i>
                <span>${isAm ? "ቀነ-ገደብ፦ " : "Deadline: "}${escapeVacancyHtml(deadlineLabel)}</span>
              </span>
            </div>
          </div>

          <div class="flex-shrink-0 pt-0.5 md:pt-0">
            <button
              type="button"
              data-job-id="${escapeVacancyHtml(v.id)}"
              class="job-modal-trigger w-full md:w-auto inline-flex justify-center items-center px-2.5 py-1.5 sm:px-4 sm:py-2.5 bg-[#eef5fd] border border-blue-200/80 text-[#00158a] rounded-lg text-[10px] sm:text-sm font-bold hover:bg-[#00158a] hover:border-[#00158a] hover:text-white transition-colors cursor-pointer"
            >
              ${isAm ? "ዝርዝሩን ይመልከቱ" : "View Details"}
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

export interface NewsItem {
  id: string;
  title: string;
  titleAm?: string;
  category: string;
  publishDate: string;
  views: number;
  status: "Published" | "Draft";
  featured?: boolean;
  readTime: string;
  image: string;
  author: string;
  content: string;
  contentAm?: string;
}

export interface PartnerItem {
  id: string;
  name: string;
  nameAm?: string;
  sector: string;
  sectorAm?: string;
  tier: string;
  tierAm?: string;
  logo: string;
  websiteUrl?: string;
  sortOrder?: number;
  description: string;
  descriptionAm?: string;
  since: string;
  accordType: string;
  status?: "Published" | "Draft";
}

export interface ContentSettings {
  federationNameEng: string;
  federationNameAm: string;
  proclamationTextEng: string;
  proclamationTextAm: string;
  statMembers: string;
  statAssociations: string;
  statUnions: string;
  statDate: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  supportHours: string;
  logoUrl?: string;
  faviconUrl?: string;
  facebookUrl?: string;
  telegramUrl?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  homeVideoUrl?: string;
  homeVideoTitle?: string;
  homeVideoTitleAm?: string;
  aboutVideoUrl?: string;
  aboutVideoTitle?: string;
  aboutVideoTitleAm?: string;
}

export type PartnerTierBucket = "sponsor_1" | "sponsor_2" | "sponsor_3" | "partner";

export function renderInlineFeatureVideoCard(opts: {
  videoUrl?: string;
  title?: string;
  lang: string;
  variant: "home" | "about";
}): string {
  const isAm = opts.lang === "አማ";
  const url = String(opts.videoUrl || "").trim();
  const title = escapeVacancyHtml(String(opts.title || "").trim());
  const missingMsg = isAm
    ? "ለዚህ ቦታ ቪዲዮ ገና አልተጫነም — በአስተዳዳሪ ገጽ በኩል ቪዲዮ መጫን ይችላሉ።"
    : "No video uploaded for this slot yet. Please upload a video in the Admin Portal.";

  if (url) {
    return `
      <div class="inline-video-container ${
        opts.variant === "home"
          ? "w-full max-w-md bg-white rounded-xl p-2 sm:p-2.5 border border-blue-200/80 shadow-md"
          : "bg-[#eef5fd] border border-blue-200/80 rounded-xl p-3 sm:p-4 shadow-xs"
      }">
        ${
          opts.variant === "about" && title
            ? `<div class="flex items-center justify-between gap-2 mb-2.5">
                 <span class="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#00158a]">
                   <i class="fa-solid fa-film"></i> ${title}
                 </span>
               </div>`
            : ""
        }
        <div class="relative w-full aspect-video rounded-lg overflow-hidden bg-slate-950 shadow-sm">
          <video src="${escapeVacancyHtml(url)}" controls playsinline preload="metadata" class="inline-feature-video w-full h-full object-contain"></video>
          <button
            type="button"
            data-inline-video-trigger
            class="inline-video-overlay absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-950/35 hover:bg-slate-950/20 text-white transition cursor-pointer border-0"
            aria-label="${isAm ? "ቪዲዮውን አጫውት" : "Play video"}"
          >
            <span class="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#00158a] hover:bg-[#00106e] text-white flex items-center justify-center shadow-xl transition-transform hover:scale-105">
              <i class="fa-solid fa-play ml-1 text-lg sm:text-xl"></i>
            </span>
          </button>
        </div>
        ${
          opts.variant === "home" && title
            ? `<p class="text-[11px] font-bold text-[#00158a] mt-2 text-center truncate">${title}</p>`
            : ""
        }
      </div>
    `;
  }

  if (opts.variant === "home") {
    return `
      <div class="inline-video-container w-full max-w-md">
        <button
          type="button"
          data-inline-video-trigger
          class="w-full bg-[#cfcfcf] p-4 sm:p-5 shadow-xs block text-left group rounded-lg cursor-pointer border-0"
          aria-label="${isAm ? "ቪዲዮውን ይመልከቱ" : "Play video"}"
        >
          <div class="w-full aspect-[16/10] bg-[#fbebe1] shadow-sm flex flex-col items-center justify-center gap-2 p-5 group-hover:brightness-95 transition rounded text-center">
            <img src="/images/windows-media-player.avif" alt="Play Video" class="w-14 h-14 sm:w-18 sm:h-18 object-contain drop-shadow group-hover:scale-110 transition-transform" />
            <p class="inline-video-empty-note hidden text-[11px] font-semibold text-[#00158a] bg-white/95 border border-blue-200 rounded px-3 py-1.5 shadow-2xs max-w-xs">${missingMsg}</p>
          </div>
        </button>
      </div>
    `;
  }

  return `
    <div class="inline-video-container">
      <button
        type="button"
        data-inline-video-trigger
        class="w-full bg-[#eef5fd] border border-blue-200/80 hover:border-[#00158a] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 shadow-xs text-center sm:text-left cursor-pointer transition group"
      >
        <div class="w-full sm:w-56 aspect-video rounded-lg bg-white border border-blue-100 flex flex-col items-center justify-center text-[#00158a] shrink-0 group-hover:bg-[#00158a] group-hover:text-white transition-colors">
          <i class="fa-solid fa-play text-xl mb-1.5"></i>
          <span class="text-[10px] font-bold uppercase tracking-wider">${isAm ? "ቪዲዮውን አጫውት" : "Play Video"}</span>
        </div>
        <div class="min-w-0 flex-1">
          <h3 class="text-xs sm:text-sm font-bold text-slate-900 mb-1">${title || (isAm ? "የኢትራአፌ ተቋማዊ ቪዲዮ" : "ETEF Institutional Video")}</h3>
          <p class="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
            ${
              isAm
                ? "የፌዴሬሽኑ ታሪካዊ ጉዞና የሥራ እንቅስቃሴ ቪዲዮ በአስተዳዳሪው ሲጫን እዚህ በቀጥታ ይጫወታል።"
                : "Watch ETEF's institutional journey and transport sector advocacy highlights directly here once uploaded by Secretariat Administration."
            }
          </p>
          <p class="inline-video-empty-note hidden text-[11px] font-semibold text-[#00158a] bg-white border border-blue-200 rounded px-3 py-1.5 mt-2">${missingMsg}</p>
        </div>
      </button>
    </div>
  `;
}

export function normalizePartnerTierBucket(tier?: string): PartnerTierBucket {
  const t = String(tier || "").trim().toLowerCase();
  if (/1st|first|1ኛ/.test(t)) return "sponsor_1";
  if (/2nd|second|2ኛ/.test(t)) return "sponsor_2";
  if (/3rd|third|3ኛ/.test(t)) return "sponsor_3";
  return "partner";
}

export function renderPartnerOrSponsorCards(items: PartnerItem[], lang: string): string {
  const isAm = lang === "አማ";
  return items
    .map((p) => {
      const pName = escapeVacancyHtml(isAm ? p.nameAm || p.name : p.name);
      const pDesc = escapeVacancyHtml(isAm ? p.descriptionAm || p.description : p.description);
      const bucket = normalizePartnerTierBucket(p.tier);
      const tierDefault =
        bucket === "sponsor_1"
          ? isAm
            ? "1ኛ ደረጃ ስፖንሰር"
            : "1st Level Sponsor"
          : bucket === "sponsor_2"
          ? isAm
            ? "2ኛ ደረጃ ስፖንሰር"
            : "2nd Level Sponsor"
          : bucket === "sponsor_3"
          ? isAm
            ? "3ኛ ደረጃ ስፖንሰር"
            : "3rd Level Sponsor"
          : isAm
          ? p.tierAm || "ስትራቴጂካዊ አጋር"
          : p.tier || "Partner";
      const pTier = escapeVacancyHtml(
        bucket === "partner" ? (isAm ? p.tierAm || p.tier || tierDefault : p.tier || tierDefault) : tierDefault
      );
      const pSector = escapeVacancyHtml(isAm ? p.sectorAm || p.sector : p.sector);
      const extUrl = resolvePartnerWebsite(p.name, p.logo, p.websiteUrl);
      const isPremier = bucket === "sponsor_1";
      const badgeClass = isPremier
        ? "bg-[#00158a] text-white border border-[#00158a]"
        : "bg-[#eef5fd] text-[#00158a] border border-blue-200/80";

      return `
        <div class="bg-white rounded-xl border ${isPremier ? "border-[#00158a]/35 shadow-sm" : "border-slate-200/90 shadow-xs"} p-2.5 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start gap-2.5 sm:gap-4 hover:shadow-md hover:border-[#00158a]/60 transition min-w-0">
          ${
            extUrl
              ? `<a href="${escapeVacancyHtml(extUrl)}" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${pName}" class="w-14 h-14 sm:w-20 sm:h-20 shrink-0 bg-white shadow-xs rounded-xl border border-slate-100 hover:border-[#00158a] flex items-center justify-center p-2 transition" title="${pName}">
                   <img src="${escapeVacancyHtml(p.logo || "/images/etef_logo.png")}" alt="${pName}" class="max-w-full max-h-full object-contain pointer-events-none" />
                 </a>`
              : `<div class="w-14 h-14 sm:w-20 sm:h-20 shrink-0 bg-white shadow-xs rounded-xl border border-slate-100 flex items-center justify-center p-2">
                   <img src="${escapeVacancyHtml(p.logo || "/images/etef_logo.png")}" alt="${pName}" class="max-w-full max-h-full object-contain" />
                 </div>`
          }
          <div class="text-center sm:text-left min-w-0 flex-1 w-full">
            <span class="inline-block text-[8.5px] sm:text-[10px] font-bold uppercase px-1.5 sm:px-2 py-0.5 rounded mb-1 ${badgeClass}">${pTier}</span>
            <h3 class="text-xs sm:text-base font-bold text-slate-900 mb-1 leading-snug line-clamp-2">${pName}</h3>
            <p class="text-[10px] sm:text-xs text-slate-600 mb-2 leading-snug sm:leading-relaxed font-normal line-clamp-2 sm:line-clamp-3">${pDesc}</p>
            <div class="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5">
              <span class="inline-block px-1.5 sm:px-2 py-0.5 bg-[#eef5fd] text-[#00158a] text-[9px] sm:text-[10px] font-semibold rounded truncate max-w-full">${pSector}</span>
              ${
                extUrl
                  ? `<a href="${escapeVacancyHtml(extUrl)}" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${pName}" class="text-[#00158a] text-[10px] sm:text-xs font-bold inline-flex items-center gap-1 hover:underline">
                       <span>${isAm ? "ድረ-ገጽን ይጎብኙ" : "Visit Portal"}</span>
                       <i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i>
                     </a>`
                  : ""
              }
            </div>
          </div>
        </div>`;
    })
    .join("");
}

export interface ServiceItem {
  id: string;
  title: string;
  titleAm?: string;
  description: string;
  descriptionAm?: string;
  icon: string;
  category: string;
  sortOrder?: number;
  status: "Published" | "Draft";
}

export type FaqCategorySlug = "membership" | "advocacy" | "partnership" | "training" | "others";

export function normalizeFaqCategory(rawCategory?: string): FaqCategorySlug {
  const v = String(rawCategory || "").trim().toLowerCase();
  if (!v) return "others";
  if (v === "partnership" || /partner|poicy|collab|alliance|sponsor|stakeholder/.test(v)) return "partnership";
  if (v === "membership" || /member|dues|eligib|appli|registrat/.test(v)) return "membership";
  if (v === "training" || /train|network|capacity|workshop|seminar|skill/.test(v)) return "training";
  if (v === "advocacy" || /advoc|policy|tariff|legal|protect|labor|labour|cba|law|bargain/.test(v)) return "advocacy";
  return "others";
}

export interface FaqItem {
  id: string;
  question: string;
  questionAm?: string;
  answer: string;
  answerAm?: string;
  category: string;
  sortOrder?: number;
  status: "Published" | "Draft";
}

export interface DocumentItem {
  id: string;
  titleEng: string;
  titleAm: string;
  category: string;
  fileUrl: string;
  size: string;
  format: "PDF" | "DOCX";
  publishDate: string;
  sortOrder: number;
  status: "Published" | "Draft";
}

export interface GalleryItem {
  id: string;
  titleEng: string;
  titleAm: string;
  category: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  captionEng: string;
  captionAm: string;
  sortOrder: number;
  status: "Published" | "Draft";
}

export interface AboutSectionItem {
  id: "background" | "establishment" | "vision" | "mission" | "goal";
  labelEng: string;
  labelAm: string;
  bodyEng: string;
  bodyAm: string;
}

export interface ContactInquiryItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "New" | "Read" | "Replied";
  submittedAt: string;
  adminNote?: string;
}

export interface MemberItem {
  id: string;
  name: string;
  sector: string;
  region: string;
  fleetCount: string;
  tier: string;
  status: "Active" | "Pending" | "Suspended";
  joinedDate: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  category: "Heroes" | "Board" | "Vacancies" | "News" | "Partners" | "Content" | "Memberships" | "System" | "Services" | "FAQs" | "Documents" | "Gallery" | "Inquiries" | "About";
  action: "CREATE" | "UPDATE" | "DELETE" | "STATUS_CHANGE" | "SYSTEM_AUDIT";
  target: string;
  operator: string;
  status: "SUCCESS" | "WARNING" | "INFO";
}

// ------------------------------------------
// Default Data Sets
// ------------------------------------------

export const defaultHeroes: HeroItem[] = [
  {
    id: "home",
    pageName: "Home Page",
    route: "/",
    image: "/images/figma_hero_traffic.png",
    videoUrl: "",
    mediaType: "image",
    title: "Voice of Ethiopia's transport employers.",
    titleAm: "የኢትዮጵያ ትራንስፖርት አሠሪዎች የጋራ ድምፅ።",
    subtitle: "Connecting transport employers, protecting member interests and supporting a stronger, sustainable and peaceful transport industry.",
    subtitleAm: "የትራንስፖርት አሠሪዎችን በማስተሳሰር የአባላትን መብትና ጥቅም የሚያስከብር፣ ጠንካራ፣ ዘላቂና ሰላማዊ የትራንስፖርት ኢንዱስትሪ የሚገነባ ብሔራዊ ፌዴሬሽን።",
    badge: "New Update",
    badgeAm: "አዲስ መረጃ",
    brightness: "brightness-100",
    overlay: "from-primary-950/85 via-blue-900/60 to-primary-950/90"
  },
  {
    id: "about",
    pageName: "About Us",
    route: "/about",
    image: "/images/about_hero_fleet.jpg",
    title: "Ethiopian Transport Employers' Federation",
    subtitle: "Established on May 12, 2018 (Ginbot 4, 2010 E.C.) by 17 employers' associations comprising over 6,652 members.",
    badge: "Executive Leadership & Board of Directors",
    brightness: "brightness-95",
    overlay: "from-primary-950/95 via-primary-900/80 to-primary-950/90"
  },
  {
    id: "news",
    pageName: "News & Bulletins",
    route: "/news",
    image: "/images/news_hero_media.jpg",
    title: "News and Operational Bulletins",
    subtitle: "Real-time updates, policy alerts, and operational bulletins across Ethiopian freight, passenger, taxi, and towing transport sectors.",
    badge: "Media & Press Office",
    brightness: "brightness-105",
    overlay: "from-primary-900/75 via-blue-700/35 to-blue-400/15"
  },
  {
    id: "vacancies",
    pageName: "Job Vacancies",
    route: "/vacancies",
    image: "/images/vacancy_hero_career.jpg",
    title: "Career Opportunities",
    subtitle: "Join ETEF Secretariat or our affiliated national network of member transport associations and fleet operators.",
    badge: "Talent Acquisition & Careers",
    brightness: "brightness-105",
    overlay: "from-primary-900/75 via-blue-700/35 to-blue-400/15"
  },
  {
    id: "partners",
    pageName: "Partners & Sponsors",
    route: "/partners",
    image: "/images/partners_hero_network.jpg",
    title: "Strategic Partners & Alliances",
    subtitle: "Collaborating with federal ministries, regulatory agencies, financial institutions, and international tripartite partners.",
    badge: "Institutional Accords",
    brightness: "brightness-105",
    overlay: "from-primary-900/75 via-blue-700/35 to-blue-400/15"
  },
  {
    id: "faq",
    pageName: "FAQ",
    route: "/faq",
    image: "/images/faq_hero_support.jpg",
    title: "Frequently Asked Questions",
    subtitle: "Find authoritative answers about ETEF membership, legal protections, collective bargaining, and member advisory services.",
    badge: "Information & Knowledge Base",
    brightness: "brightness-105",
    overlay: "from-primary-900/75 via-blue-700/35 to-blue-400/15"
  },
  {
    id: "contact",
    pageName: "Contact Us",
    route: "/contact",
    image: "/images/contact_hero_secretariat.jpg",
    title: "Connect with the Secretariat",
    subtitle: "Our headquarters in Addis Ababa is ready to assist you.",
    badge: "Headquarters & Member Support",
    brightness: "brightness-105",
    overlay: "from-primary-900/75 via-blue-700/35 to-blue-400/15"
  },
  {
    id: "services",
    pageName: "Services",
    route: "/services",
    image: "/images/services_hero_torso.jpg",
    title: "Our Core Services",
    subtitle: "Legal representation, collective bargaining, capacity building, and policy advocacy for transport employers.",
    badge: "Member Services & Support",
    brightness: "brightness-100",
    overlay: "from-primary-900/75 via-blue-700/35 to-blue-400/15"
  },
  {
    id: "documents",
    pageName: "Documents & Laws",
    route: "/documents",
    image: "/images/documents_hero_archive.jpg",
    title: "Documents & Legal Archive",
    subtitle: "Constitutional provisions, labor proclamations, collective agreements, and official ETEF resources.",
    badge: "Legal & Policy Library",
    brightness: "brightness-100",
    overlay: "from-primary-900/75 via-blue-700/35 to-blue-400/15"
  },
  {
    id: "gallery",
    pageName: "Media Gallery",
    route: "/gallery",
    image: "/images/hero_expressway.jpg",
    title: "ETEF Media Gallery",
    subtitle: "Highlights from national transport forums, tripartite dialogues, and member events.",
    badge: "Visual Archive",
    brightness: "brightness-100",
    overlay: "from-primary-900/75 via-blue-700/35 to-blue-400/15"
  }
];

export const defaultBoard: BoardMemberItem[] = [
  {
    bioKey: "berehane",
    nameEng: "Ato Berehane Zeru",
    nameAm: "አቶ ብርሃኔ ዘርዑ",
    roleEng: "President",
    roleAm: "የዳይሬክተሮች ቦርድ ፕሬዝዳንት",
    roleBadgeEng: "President",
    roleBadgeAm: "ፕሬዝዳንት",
    descEng: "President of the Board of Directors. Leading executive governance and national policy advocacy.",
    descAm: "የዳይሬክተሮች ቦርድ ፕሬዝዳንት። የፌዴሬሽኑን ከፍተኛ አመራርና ሀገራዊ የጥብቅና ስራዎችን በበላይነት ይመራሉ፤ የአባላትን መብት ያስከብራሉ።",
    image: "/images/Ato Berehane Zeru.jpg",
    isPlaceholder: false
  },
  {
    bioKey: "mesele",
    nameEng: "Ato Mesele Hagos",
    nameAm: "አቶ መሠለ ሐጎስ",
    roleEng: "Vice President",
    roleAm: "የዳይሬክተሮች ቦርድ ም/ፕሬዝዳንት",
    roleBadgeEng: "Vice President",
    roleBadgeAm: "ም/ፕሬዝዳንት",
    descEng: "Vice President of the Board of Directors. Directing collective bargaining and operational efficiency.",
    descAm: "የዳይሬክተሮች ቦርድ ም/ፕሬዝዳንት። የጋራ ድርድር ስምምነቶችንና የትራንስፖርት ስምሪት ቅልጥፍናን በበላይነት ይመራሉ።",
    image: "/images/Ato Mesele Hagos.jpg",
    isPlaceholder: false
  },
  {
    bioKey: "derje",
    nameEng: "Ato Derje Legesse",
    nameAm: "አቶ ደረጀ ለገሠ",
    roleEng: "Secretary",
    roleAm: "የዳይሬክተሮች ቦርድ ዋና ፀሐፊ",
    roleBadgeEng: "Secretary",
    roleBadgeAm: "ዋና ፀሐፊ",
    descEng: "Secretary of the Board of Directors. Managing institutional governance, statutory filings, and legal records.",
    descAm: "የዳይሬክተሮች ቦርድ ዋና ፀሐፊ። የተቋማዊ አስተዳደር መዛግብትን፣ ሕጋዊ ሰነዶችን እና የአባላት ግንኙነትን ይመራሉ።",
    image: "/images/Ato Derje Legesse.jpg",
    isPlaceholder: false
  },
  {
    bioKey: "tadsse",
    nameEng: "Ato Tadsse Ejegu",
    nameAm: "አቶ ታደሰ እጅጉ",
    roleEng: "Board Member",
    roleAm: "የዳይሬክተሮች ቦርድ አባል",
    roleBadgeEng: "Board Member",
    roleBadgeAm: "የቦርድ አባል",
    descEng: "Commercial Haulier Operations & Fleet Coordination. Advising on route operations and regional transport logistics.",
    descAm: "የንግድ ጭነት ትራንስፖርት ኦፕሬሽን እና የስምሪት ቅንጅት። በመስመር ስምሪት እና በክልላዊ ትራንስፖርት ሎጂስቲክስ ላይ የማማከር ድጋፍ መስጠት።",
    image: "/images/placeholder_avatar.svg",
    isPlaceholder: true
  },
  {
    bioKey: "dejene",
    nameEng: "Ato Dejene Luchie",
    nameAm: "አቶ ደጀኔ ሉጬ",
    roleEng: "Board Member",
    roleAm: "የዳይሬክተሮች ቦርድ አባል",
    roleBadgeEng: "Board Member",
    roleBadgeAm: "የቦርድ አባል",
    descEng: "Dry Cargo Logistics & Fleet Governance. Championing transport operators and cross-regional haulier interests.",
    descAm: "የደረቅ ጭነት ሎጂስቲክስ እና የክልል ማኅበራት ጉዳዮች። የጭነት አጓጓዦች እና የአባል ማኅበራት ድምፅ ሆነው ያገለግላሉ።",
    image: "/images/Ato Dejene Luchie.jpg",
    isPlaceholder: false
  },
  {
    bioKey: "nurdin",
    nameEng: "Ato Nurdin Ditamo",
    nameAm: "አቶ ኑረዲን ዲታሞ",
    roleEng: "Board Member",
    roleAm: "የዳይሬክተሮች ቦርድ አባል",
    roleBadgeEng: "Board Member",
    roleBadgeAm: "የቦርድ አባል",
    descEng: "Fleet Modernization & Kaizen Management. Driving vehicle safety standards and fleet maintenance best practices.",
    descAm: "የተሽከርካሪዎች አስተዳደር እና የንግድ አጓጓዦች ውክልና። ዘመናዊ የፍሊት ቴክኖሎጂዎችን እና የካይዘን የአሰራር ጥበቦችን ማስተዋወቅ።",
    image: "/images/Ato Nurdin Ditamo.jpg",
    isPlaceholder: false
  },
  {
    bioKey: "mekonnen",
    nameEng: "Ato Mekonnen Workie",
    nameAm: "አቶ መኮንን ወርቄ",
    roleEng: "Board Member",
    roleAm: "የዳይሬክተሮች ቦርድ አባል",
    roleBadgeEng: "Board Member",
    roleBadgeAm: "የቦርድ አባል",
    descEng: "Transport Economics & Business Planning. Spearheading market linkages, tariff models, and operator competitiveness.",
    descAm: "የትራንስፖርት ኦፕሬሽን እና ስትራቴጂካዊ የድርጅት እቅድ። የገበያ ትስስር እና የቢዝነስ ፕላን ተነሳሽነቶችን በበላይነት ይመራሉ።",
    image: "/images/Ato Mekonnen Workie.jpg",
    isPlaceholder: false
  },
  {
    bioKey: "seid",
    nameEng: "Ato Seid Ibrahim",
    nameAm: "አቶ ሰዒድ ኢብራሂም",
    roleEng: "Board Member",
    roleAm: "የዳይሬክተሮች ቦርድ አባል",
    roleBadgeEng: "Board Member",
    roleBadgeAm: "የቦርድ አባል",
    descEng: "Commercial Transport Operations & Member Support. Ensuring operational efficiency, employer rights, and driver welfare.",
    descAm: "የንግድ ትራንስፖርት ኦፕሬሽን እና የአባላት ድጋፍ። የአሠሪዎች መብትና ፍትሃዊ የዘርፍ አሰራር እንዲረጋገጥ ይሰራሉ።",
    image: "/images/Ato Seid Ibrahim.jpg",
    isPlaceholder: false
  },
  {
    bioKey: "msfin",
    nameEng: "Ato Msfin Eshetu",
    nameAm: "አቶ መስፍን እሸቱ",
    roleEng: "Board Member",
    roleAm: "የዳይሬክተሮች ቦርድ አባል",
    roleBadgeEng: "Board Member",
    roleBadgeAm: "የቦርድ አባል",
    descEng: "Passenger & Freight Operations. Coordinating vocational certifications, labor law standards, and fleet inspections.",
    descAm: "የተሳፋሪ እና የጭነት ተሽከርካሪዎች ስምሪት ቅንጅት። የደህንነት ደረጃዎችን መቆጣጠር እና የተሽከርካሪዎች የብቃት ማረጋገጫ ድጋፍ።",
    image: "/images/Ato Msfin Eshetu.jpg",
    isPlaceholder: false
  },
  {
    bioKey: "mohammed",
    nameEng: "Ato Mohammed Hassan",
    nameAm: "አቶ መሐመድ ሀሰን",
    roleEng: "Board Member",
    roleAm: "የዳይሬክተሮች ቦርድ አባል",
    roleBadgeEng: "Board Member",
    roleBadgeAm: "የቦርድ አባል",
    descEng: "Regional Operator Relations. Bridging inter-regional associations with national transport policy agendas.",
    descAm: "የክልል ትራንስፖርት ማኅበራት እና የንግድ ጭነት አገልግሎት። የክልል ትራንስፖርት ኦፕሬተሮችን ድምፅ ያሰማሉ።",
    image: "/images/Ato Mohammed Hassan.jpg",
    isPlaceholder: false
  },
  {
    bioKey: "abeba",
    nameEng: "Ato Abeba Kassa",
    nameAm: "አቶ አበባው ካሣ",
    roleEng: "Board Member",
    roleAm: "የዳይሬክተሮች ቦርድ አባል",
    roleBadgeEng: "Board Member",
    roleBadgeAm: "የቦርድ አባል",
    descEng: "Commercial Logistics & Transport Sector Growth. Promoting public-private dialogue and trade exhibitions.",
    descAm: "የንግድ ሎጂስቲክስ እና የትራንስፖርት ድርጅት ዕድገት። የመንግሥትና የግል ዘርፍ ውይይቶችንና የንግድ ኤግዚቢሽኖችን ማስተዋወቅ።",
    image: "/images/placeholder_avatar.svg",
    isPlaceholder: true
  },
  {
    bioKey: "yergalem",
    nameEng: "Ato Yergalem Sefani",
    nameAm: "አቶ ይርጋዓለም ሰፋኒ",
    roleEng: "Board Member",
    roleAm: "የዳይሬክተሮች ቦርድ አባል",
    roleBadgeEng: "Board Member",
    roleBadgeAm: "የቦርድ አባል",
    descEng: "Legal Defense & Regulatory Compliance. Advocating before arbitration benches, judicial forums, and statutory bodies.",
    descAm: "የትራንስፖርት ኦፕሬሽን እና የሕግ ድጋፍ አስተባባሪነት። የሕግ ምክር አገልግሎት፣ የክርክር አፈታት እና የፍርድ ቤት ውክልና ድጋፍ።",
    image: "/images/Ato Yergalem Sefani.jpg",
    isPlaceholder: false
  },
  {
    bioKey: "engeda",
    nameEng: "Ato Engeda H/Maryam",
    nameAm: "አቶ እንግዳ ኃ/ማርያም",
    roleEng: "Board Member",
    roleAm: "የዳይሬክተሮች ቦርድ አባል",
    roleBadgeEng: "Board Member",
    roleBadgeAm: "የቦርድ አባል",
    descEng: "Transport Innovation & Fleet Technology. Advancing digital logbooks, fuel conservation, and technical benchmarking.",
    descAm: "የንግድ ትራንስፖርት አስተዳደር እና የተሽከርካሪዎች ፈጠራ። ዘመናዊ የቴክኖሎጂ መሳሪያዎችን ተግባራዊ ለማድረግ ይሰራሉ።",
    image: "/images/Ato Engeda H.Maryam.jpg",
    isPlaceholder: false
  }
];

export const defaultVacancies: VacancyItem[] = [];

export const defaultNews: NewsItem[] = [
  {
    id: "conference-checklist",
    title: "A practical look at preventative maintenance checklists and developing an sector-wide...",
    category: "New Update",
    publishDate: "Oct 24, 2026",
    views: 1420,
    status: "Published",
    readTime: "4 min read",
    image: "/images/news_conference.jpg",
    author: "Communications Directorate",
    content: "ETEF highlights sector-wide preventative maintenance checklists and fleet readiness standards."
  },
  {
    id: "employer-voice",
    title: "How active member feedback channels help craft effective submissions",
    category: "Association Updates",
    publishDate: "Oct 20, 2026",
    views: 1820,
    status: "Published",
    readTime: "3 min read",
    image: "/images/news_association_meeting.jpg",
    author: "Secretariat Administration",
    content: "How active member feedback channels help craft effective submissions during tripartite labor dialogues."
  },
  {
    id: "safer-journeys",
    title: "A practical look at preventative maintenance checklists",
    category: "Safety & Skills",
    publishDate: "Sep 27, 2026",
    views: 940,
    status: "Published",
    readTime: "4 min read",
    image: "/images/news_mechanic_tire.jpg",
    author: "Eng. Dawit Kebede, Safety Director",
    content: "Why standard pre-departure inspections and routine maintenance reduce mechanical failure on commercial transport routes."
  },
  {
    id: "transit-dialogue",
    title: "Why constructive dialogue, safer transit operations, and institutional legal defense matter",
    category: "Report",
    publishDate: "Aug 15, 2026",
    views: 2890,
    status: "Published",
    readTime: "5 min read",
    image: "/images/news_mountain_truck.jpg",
    author: "Economics & Legal Directorate",
    content: "Why constructive dialogue, safer transit operations, and institutional legal defense matter for transport employers across Ethiopia."
  }
];

export const defaultPartners: PartnerItem[] = [
  {
    id: "nile-ins",
    name: "Nile Insurance Company S.C.",
    nameAm: "ናይል ኢንሹራንስ ኩባንያ አ.ማ.",
    sector: "Commercial & Transit Insurance",
    sectorAm: "የንግድና የትራንስፖርት ኢንሹራንስ",
    tier: "1st Level Sponsor",
    tierAm: "1ኛ ደረጃ ስፖንሰር",
    sortOrder: 1,
    logo: "/images/sponsors/partner_nile.png",
    websiteUrl: "https://nileinsurancesc.com",
    description: "Premier 1st level sponsor supporting fleet motor insurance, cargo protection, and federation programs.",
    descriptionAm: "የተሽከርካሪና የጭነት ኢንሹራንስ እንዲሁም የፌዴሬሽኑን ስትራቴጂካዊ መርሃ-ግብሮች የሚደግፍ የ1ኛ ደረጃ ስፖንሰር።",
    since: "2018",
    accordType: "1st Level Sponsor",
    status: "Published"
  },
  {
    id: "cbe",
    name: "Commercial Bank of Ethiopia",
    nameAm: "የኢትዮጵያ ንግድ ባንክ",
    sector: "Financial & Fleet Credit",
    sectorAm: "የፋይናንስ እና የተሽከርካሪ ብድር",
    tier: "1st Level Sponsor",
    tierAm: "1ኛ ደረጃ ስፖንሰር",
    sortOrder: 2,
    logo: "/images/sponsors/partner_cbe.png",
    websiteUrl: "https://combanketh.et",
    description: "Priority letters of credit, fuel voucher systems, and commercial vehicle financing as a premier 1st level sponsor.",
    descriptionAm: "ቅድሚያ የሚሰጣቸው የብድር ደብዳቤዎች፣ የነዳጅ ቫውቸር ሥርዓቶች እና የንግድ ተሽከርካሪ ፋይናንስ አገልግሎቶችን የሚደግፍ የ1ኛ ደረጃ ስፖንሰር።",
    since: "2018",
    accordType: "1st Level Sponsor",
    status: "Published"
  },
  {
    id: "esl",
    name: "Ethiopian Shipping & Logistics Services Enterprise",
    nameAm: "የኢትዮጵያ የባህር ትራንስፖርትና ሎጂስቲክስ አገልግሎት ድርጅት",
    sector: "Multimodal & Maritime Corridor",
    sectorAm: "መልቲሞዳል እና የባህር ሎጂስቲክስ",
    tier: "1st Level Sponsor",
    tierAm: "1ኛ ደረጃ ስፖንሰር",
    sortOrder: 3,
    logo: "/images/sponsors/partner_esl.png",
    websiteUrl: "https://www.eslse.et",
    description: "Dry port container turnaround coordination and multimodal transport integration across the Ethio-Djibouti corridor.",
    descriptionAm: "የደረቅ ወደብ ኮንቴይነር እንቅስቃሴ ቅንጅት እና የመልቲሞዳል ትራንስፖርት ውህደት የ1ኛ ደረጃ ስፖንሰር።",
    since: "2018",
    accordType: "1st Level Sponsor",
    status: "Published"
  },
  {
    id: "africa-ins",
    name: "Africa Insurance Company (S.C.)",
    nameAm: "አፍሪካ ኢንሹራንስ ኩባንያ (አ.ማ.)",
    sector: "Transport & Liability Assurance",
    sectorAm: "የትራንስፖርት እና የኃላፊነት ዋስትና",
    tier: "2nd Level Sponsor",
    tierAm: "2ኛ ደረጃ ስፖንሰር",
    sortOrder: 4,
    logo: "/images/sponsors/partner_africa_ins.png",
    websiteUrl: "https://www.africainsurancesc.com",
    description: "Committed to excellence and quality service across commercial vehicle and corridor cargo underwriting.",
    descriptionAm: "ለንግድ ተሽከርካሪዎች እና ለጭነት አገልግሎት ከፍተኛ ጥራት ያለው የኢንሹራንስ ሽፋን የሚሰጥ የ2ኛ ደረጃ ስፖንሰር።",
    since: "2019",
    accordType: "2nd Level Sponsor",
    status: "Published"
  },
  {
    id: "awash-ins",
    name: "Awash Insurance Company S.C.",
    nameAm: "አዋሽ ኢንሹራንስ ኩባንያ አ.ማ.",
    sector: "Fleet & Commercial Insurance",
    sectorAm: "የተሽከርካሪና የንግድ ኢንሹራንስ",
    tier: "3rd Level Sponsor",
    tierAm: "3ኛ ደረጃ ስፖንሰር",
    sortOrder: 5,
    logo: "/images/sponsors/partner_awash_ins.png",
    websiteUrl: "https://www.awashinsurance.com",
    description: "Supporting transport employers with rapid claims processing and motor fleet coverage nationwide.",
    descriptionAm: "ለትራንስፖርት አሠሪዎች ፈጣን የካሳ ክፍያና የተሽከርካሪ ዋስትና አገልግሎት የሚሰጥ የ3ኛ ደረጃ ስፖንሰር።",
    since: "2019",
    accordType: "3rd Level Sponsor",
    status: "Published"
  },
  {
    id: "bunna-ins",
    name: "Bunna Insurance S.C.",
    nameAm: "ቡና ኢንሹራንስ አ.ማ.",
    sector: "Motor & Goods-in-Transit",
    sectorAm: "የተሽከርካሪ እና የጭነት ዋስትና",
    tier: "3rd Level Sponsor",
    tierAm: "3ኛ ደረጃ ስፖንሰር",
    sortOrder: 6,
    logo: "/images/sponsors/partner_bunna_ins.jpg",
    websiteUrl: "https://bunnainsurance.com",
    description: "Dedicated third-level sponsor providing accessible insurance solutions for member freight and passenger operators.",
    descriptionAm: "ለአባል የጭነትና የተሳፋሪ አጓጓዦች ተደራሽ የኢንሹራንስ አገልግሎት የሚያቀርብ የ3ኛ ደረጃ ስፖንሰር።",
    since: "2020",
    accordType: "3rd Level Sponsor",
    status: "Published"
  },
  {
    id: "global-ins",
    name: "Global Insurance Company (S.C.)",
    nameAm: "ግሎባል ኢንሹራንስ ኩባንያ (አ.ማ.)",
    sector: "Commercial Fleet Coverage",
    sectorAm: "የንግድ ተሽከርካሪ ዋስትና",
    tier: "3rd Level Sponsor",
    tierAm: "3ኛ ደረጃ ስፖንሰር",
    sortOrder: 7,
    logo: "/images/sponsors/partner_global_ins.png",
    websiteUrl: "https://www.globalinsurancesc.com",
    description: "Safeguarding heavy freight corridors and fleet investments through tailored underwriting.",
    descriptionAm: "የከባድ ጭነት አገልግሎቶችንና የተሽከርካሪ ኢንቨስትመንቶችን በልዩ የዋስትና ሽፋን የሚደግፍ የ3ኛ ደረጃ ስፖንሰር።",
    since: "2020",
    accordType: "3rd Level Sponsor",
    status: "Published"
  },
  {
    id: "tsehay-ins",
    name: "Tsehay Insurance S.C.",
    nameAm: "ፀሐይ ኢንሹራንስ አ.ማ.",
    sector: "General & Motor Insurance",
    sectorAm: "አጠቃላይ እና የተሽከርካሪ ኢንሹራንስ",
    tier: "3rd Level Sponsor",
    tierAm: "3ኛ ደረጃ ስፖንሰር",
    sortOrder: 8,
    logo: "/images/sponsors/partner_tsehay_ins.png",
    websiteUrl: "https://tsehayinsurance.com",
    description: "Empowering commercial transport safety and operational resilience across regional corridors.",
    descriptionAm: "በክልል የንግድ መስመሮች ላይ የትራንስፖርት ደህንነትን የሚያጠናክር የ3ኛ ደረጃ ስፖንሰር።",
    since: "2020",
    accordType: "3rd Level Sponsor",
    status: "Published"
  },
  {
    id: "ebg",
    name: "Equatorial Business Group (EBG)",
    nameAm: "ኢኳቶሪያል ቢዝነስ ግሩፕ (EBG)",
    sector: "Heavy Trucks, Fleet & Energy Supply",
    sectorAm: "የከባድ ተሽከርካሪ፣ የመለዋወጫና የኃይል አቅርቦት",
    tier: "3rd Level Sponsor",
    tierAm: "3ኛ ደረጃ ስፖንሰር",
    sortOrder: 9,
    logo: "/images/sponsors/partner_ebg.png",
    websiteUrl: "https://ebg.com.et",
    description: "Supplying commercial heavy trucks, authentic spare parts, and maintenance support to Ethiopian fleet owners.",
    descriptionAm: "ለኢትዮጵያ ትራንስፖርት ድርጅቶች የከባድ ተሽከርካሪዎችን፣ ኦርጅናል መለዋወጫዎችንና የጥገና አገልግሎት የሚያቀርብ የ3ኛ ደረጃ ስፖንሰር።",
    since: "2020",
    accordType: "3rd Level Sponsor",
    status: "Published"
  },
  {
    id: "motl",
    name: "Ministry of Transport and Logistics",
    nameAm: "የትራንስፖርትና ሎጂስቲክስ ሚኒስቴር",
    sector: "Federal Regulatory Authority",
    sectorAm: "የፌዴራል ተቆጣጣሪ ባለሥልጣን",
    tier: "Partner",
    tierAm: "ስትራቴጂካዊ አጋር",
    sortOrder: 10,
    logo: "/images/partner_mot.png",
    websiteUrl: "https://motl.gov.et",
    description: "The federal executive ministry responsible for formulating national transport policy, regulatory governance, and transport infrastructure standards.",
    descriptionAm: "ብሔራዊ የትራንስፖርት ፖሊሲን፣ የቁጥጥር አስተዳደርንና የመሠረተ ልማት ደረጃዎችን የሚመራ የፌዴራል አስፈፃሚ አካል።",
    since: "2018",
    accordType: "Statutory Partner",
    status: "Published"
  },
  {
    id: "era",
    name: "Ethiopian Roads Administration (ERA)",
    nameAm: "የኢትዮጵያ መንገዶች አስተዳደር (ኢመአ)",
    sector: "Expressway & Highway Authority",
    sectorAm: "የፈጣን መንገዶች አስተዳደር",
    tier: "Partner",
    tierAm: "ስትራቴጂካዊ አጋር",
    sortOrder: 11,
    logo: "/images/partner_era.png",
    websiteUrl: "https://www.era.gov.et",
    description: "Collaborating on expressway network maintenance, freight weighbridge compliance standards, and road safety enforcement nationwide.",
    descriptionAm: "በሀገር አቀፍ የሀይዌይ አውታር ጥገና፣ የክብደት መቆጣጠሪያ ጣቢያዎች አሰራርና የመንገድ ደህንነት ላይ በቅርበት ይሰራል::",
    since: "2018",
    accordType: "Infrastructure Partner",
    status: "Published"
  }
];

export const defaultContent: ContentSettings = {
  federationNameEng: "Ethiopian Transport Employers' Federation",
  federationNameAm: "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  proclamationTextEng: "FDRE Constitution Art. 31 • Proclamation No. 1156/2012 • Ginbot 4, 2010 E.C. Certified",
  proclamationTextAm: "በኢ.ፌ.ዲ.ሪ. ሕገ-መንግሥት አንቀጽ 31 እና በአሠሪና ሠራተኛ ጉዳይ አዋጅ 1156/2012 መሠረት ግንቦት 4 ቀን 2010 ዓ.ም. የተመዘገበ",
  statMembers: "6,652+",
  statAssociations: "17+",
  statUnions: "39+",
  statDate: "May 12, 2018",
  contactEmail: "etef@etef.org.et",
  contactPhone: "+251 980724573",
  contactAddress: "Headquarters Shager City Building, 3rd Floor, B-No: 301 Akaki Kality, Addis Ababa Ethiopia",
  supportHours: "Monday - Friday: 8:30 AM - 5:30 PM",
  logoUrl: "/images/etef_logo_round.png",
  faviconUrl: "/favicon.png",
  facebookUrl: "https://facebook.com",
  telegramUrl: "https://t.me",
  linkedinUrl: "https://linkedin.com",
  twitterUrl: "https://x.com"
};

export const defaultServices: ServiceItem[] = [
  {
    id: "advocacy-lobby",
    title: "Legal Representation & Court Advocacy",
    description: "Represents employers before judicial courts and administrative tribunals, preventing disputes and defending carrier rights.",
    icon: "fa-handshake",
    category: "Advocacy & Lobby",
    status: "Published"
  },
  {
    id: "industrial-relations",
    title: "Industrial Relations & Collective Bargaining",
    description: "Advises and represents employers during Collective Agreement negotiations and facilitates peaceful tripartite social dialogue.",
    icon: "fa-users",
    category: "Industrial Relations",
    status: "Published"
  },
  {
    id: "global-linkages",
    title: "Exhibitions, Symposiums & Industry Linkages",
    description: "Conducts national and international exhibitions, symposiums, and domestic and international experience-sharing programs.",
    icon: "fa-globe",
    category: "Global Linkages",
    status: "Published"
  },
  {
    id: "regulatory-reform",
    title: "Policy Input & Law Enactment",
    description: "Participates in drafting national policies, proclamations, and directives to protect employers' constitutional rights.",
    icon: "fa-scale-balanced",
    category: "Regulatory Reform",
    status: "Published"
  },
  {
    id: "trainings",
    title: "Professional Capacity Building & Workforce Training",
    description: "Delivers accredited trainings on Management, Kaizen, Labor Law, Good Governance, and technical fleet safety.",
    icon: "fa-chalkboard-user",
    category: "Trainings & Capacity",
    status: "Published"
  },
  {
    id: "sector-growth",
    title: "Market Networking & Commercial Contracts",
    description: "Promotes market networking, facilitates commercial contracts, and supports business planning for transport operators.",
    icon: "fa-chart-line",
    category: "Sector Growth",
    status: "Published"
  }
];

export const defaultFaqs: FaqItem[] = [
  {
    id: "faq-1",
    question: "What is ETEF and what is its statutory mandate?",
    answer: "The Ethiopian Transport Employers Federation (ETEF) is the apex federation representing commercial transport employers, freight carriers, passenger transit operators, and regional associations across Ethiopia under FDRE Constitution Article 31 and Labor Proclamation No. 1156/2012.",
    category: "Institutional",
    status: "Published"
  },
  {
    id: "faq-2",
    question: "Who is eligible to join ETEF and what are the member tiers?",
    answer: "Membership is open to commercial dry and liquid cargo associations, cross-country passenger bus fleets, city transit operators, multimodal logistics providers, and private fleet sectors. ETEF offers Institutional and Corporate membership tiers.",
    category: "Membership",
    status: "Published"
  },
  {
    id: "faq-3",
    question: "What legal protection and court advocacy does ETEF provide to members?",
    answer: "ETEF maintains an experienced Legal Directorate providing direct representation before federal and regional judicial courts, administrative tribunals, and arbitration boards. We defend employers in collective labor disputes and roadside regulatory conflicts.",
    category: "Legal & Protection",
    status: "Published"
  },
  {
    id: "faq-4",
    question: "What core services does ETEF provide for transport employer associations?",
    answer: "ETEF provides court representation, collective bargaining negotiations, commercial contract facilitation, training in Kaizen and labor law, tax advisory, and policy advocacy.",
    category: "Core Services",
    status: "Published"
  },
  {
    id: "faq-5",
    question: "How are collective bargaining agreements (CBAs) negotiated?",
    answer: "Under Labor Proclamation No. 1156/2012, ETEF serves as the authorized employer representative in negotiations with transport labor syndicates, establishing balanced working conditions and safety standards.",
    category: "Labor Relations",
    status: "Published"
  },
  {
    id: "faq-6",
    question: "How does ETEF advocate regarding fuel subsidies, tariffs, and taxation?",
    answer: "ETEF participates actively in national tariff review commissions advocating for rationalized freight tariffs, targeted fuel subsidy transitions, import duty relief on commercial spare parts, and fleet modernization financing.",
    category: "Policy & Tariffs",
    status: "Published"
  },
  {
    id: "faq-7",
    question: "What professional training and capacity-building programs are available?",
    answer: "Through our Training and Research Institute, ETEF delivers accredited modules in defensive commercial driving, fleet telematics management, hazardous materials (HAZMAT) handling, and transport sector governance.",
    category: "Training & Capacity",
    status: "Published"
  }
];

export const defaultMembers: MemberItem[] = [
  {
    id: "mem-1",
    name: "Abay Express Freight PLC",
    sector: "Freight Transport",
    region: "Addis Ababa Hub",
    fleetCount: "140 Trucks",
    tier: "Executive Member",
    status: "Active",
    joinedDate: "2018-05-12"
  },
  {
    id: "mem-2",
    name: "Selam Bus Lines S.C.",
    sector: "Passenger Transport",
    region: "National Inter-City",
    fleetCount: "85 Coaches",
    tier: "Executive Member",
    status: "Active",
    joinedDate: "2018-06-20"
  },
  {
    id: "mem-3",
    name: "Dire Trans Logistics S.C.",
    sector: "Logistics & Customs",
    region: "Eastern Region",
    fleetCount: "62 Vehicles",
    tier: "Corporate Member",
    status: "Active",
    joinedDate: "2019-01-15"
  },
  {
    id: "mem-4",
    name: "Awash Bulk Petroleum Haulage",
    sector: "Fuel & Bulk Cargo",
    region: "Djibouti Arteries",
    fleetCount: "95 Tankers",
    tier: "Executive Member",
    status: "Active",
    joinedDate: "2019-03-10"
  },
  {
    id: "mem-5",
    name: "Oromia Freight Transporters Union",
    sector: "Freight Transport",
    region: "Oromia Regional State",
    fleetCount: "320 Trucks",
    tier: "Institutional Accord",
    status: "Active",
    joinedDate: "2018-05-12"
  },
  {
    id: "mem-6",
    name: "Modjo Dry Port Transit Association",
    sector: "Logistics & Customs",
    region: "Modjo Multimodal",
    fleetCount: "78 Vehicles",
    tier: "Corporate Member",
    status: "Active",
    joinedDate: "2020-08-04"
  }
];

export const defaultLogs: AuditLogItem[] = [
  {
    id: "log-1",
    timestamp: "2026-10-05 01:15:20",
    category: "Board",
    action: "UPDATE",
    target: "11 Board Photos Standardized (4:5 Uniform Executive Cover)",
    operator: "Secretariat Admin (HQ)",
    status: "SUCCESS"
  },
  {
    id: "log-2",
    timestamp: "2026-10-05 01:12:44",
    category: "Board",
    action: "CREATE",
    target: "Ato Tadsse Ejegu & Ato Abeba Kassa State Placeholders Added",
    operator: "Secretariat Admin (HQ)",
    status: "SUCCESS"
  },
  {
    id: "log-3",
    timestamp: "2026-10-05 00:58:10",
    category: "Heroes",
    action: "UPDATE",
    target: "Slow-Motion Background Covers Brightened with Cyan/Blue Light across 7 Pages",
    operator: "Secretariat Admin (HQ)",
    status: "SUCCESS"
  },
  {
    id: "log-4",
    timestamp: "2026-10-04 22:30:15",
    category: "Vacancies",
    action: "UPDATE",
    target: "Bilingual Vacancy Content Harmonized",
    operator: "Secretariat Admin (HQ)",
    status: "SUCCESS"
  },
  {
    id: "log-5",
    timestamp: "2026-10-04 21:10:00",
    category: "System",
    action: "SYSTEM_AUDIT",
    target: "Federation Secretariat Portal Initialization & Integrity Check",
    operator: "System Daemon",
    status: "SUCCESS"
  }
];

// ------------------------------------------
// Storage Helpers (Local Storage with Fallbacks)
// ------------------------------------------

const CMS_COLLECTION_KEYS = new Set([
  "etef_heroes", "etef_hero_promotions", "etef_board", "etef_vacancies", "etef_news",
  "etef_partners", "etef_services", "etef_faqs", "etef_documents", "etef_gallery",
  "etef_about_sections", "etef_members", "etef_content",
]);
const CMS_API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");
let adminCmsCsrfToken = "";
const collectionWriteQueues = new Map<string, Promise<void>>();

export function setAdminStoreCsrfToken(token: string | null): void {
  adminCmsCsrfToken = token || "";
}

export function getAdminStoreCsrfToken(): string {
  return adminCmsCsrfToken;
}

function dispatchCmsPersistenceError(key: string, message: string, status?: number): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("etef:cms-persistence-error", { detail: { key, message, status } }));
  }
}

async function persistCmsCollection(key: string, serialized: string): Promise<void> {
  if (!adminCmsCsrfToken || !CMS_COLLECTION_KEYS.has(key)) return;
  if (typeof window !== "undefined" && !window.location.pathname.toLowerCase().startsWith("/admin")) return;
  const previous = collectionWriteQueues.get(key) || Promise.resolve();
  let errorStatus: number | undefined;
  const next = previous.catch(() => undefined).then(async () => {
    const response = await fetch(`${CMS_API_BASE}/admin/content-store/${encodeURIComponent(key)}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": adminCmsCsrfToken },
      body: JSON.stringify({ content: JSON.parse(serialized) }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      errorStatus = response.status;
      if (response.status === 401) {
        setAdminStoreCsrfToken(null);
      }
      throw new Error(data.message || `CMS save failed (${response.status})`);
    }
  });
  collectionWriteQueues.set(key, next);
  try {
    await next;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save CMS changes.";
    if (errorStatus === 401) {
      console.warn(`CMS session expired while saving ${key}:`, message);
    } else {
      console.error(`CMS collection persistence failed (${key}):`, error);
    }
    dispatchCmsPersistenceError(key, message, errorStatus);
    throw error;
  }
}

function load<T>(key: string, defaultVal: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultVal;
    return JSON.parse(raw);
  } catch {
    return defaultVal;
  }
}

function saveLocalOnly<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.warn("Local cache update failed for key " + key, e);
  }
}

function save<T>(key: string, val: T): void {
  try {
    const serialized = JSON.stringify(val);
    localStorage.setItem(key, serialized);
    if (CMS_COLLECTION_KEYS.has(key)) void persistCmsCollection(key, serialized).catch(() => undefined);
  } catch (e) {
    console.warn("Storage save failed for key " + key, e);
  }
}

export async function syncAdminStoreFromBackend(csrfToken: string): Promise<void> {
  setAdminStoreCsrfToken(csrfToken);
  const response = await fetch(`${CMS_API_BASE}/admin/content-store`, { credentials: "include", cache: "no-store" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "Unable to load saved CMS content.");
  const collections = payload.collections && typeof payload.collections === "object" ? payload.collections : {};

  for (const key of CMS_COLLECTION_KEYS) {
    if (Object.prototype.hasOwnProperty.call(collections, key)) {
      localStorage.setItem(key, JSON.stringify(collections[key]));
      continue;
    }

    if (key === "etef_vacancies") {
      try {
        const vacRes = await fetch(`${CMS_API_BASE}/admin/vacancies`, { credentials: "include", cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
        if (vacRes?.items && Array.isArray(vacRes.items) && vacRes.items.length > 0) {
          const mapped: VacancyItem[] = vacRes.items.map((v: any) => ({
            id: String(v.id),
            title: v.title_en || v.title_am || "",
            titleAm: v.title_am || v.title_en || "",
            station: v.location || "Addis Ababa",
            type: v.employment_type || "Full-Time",
            candidates: 0,
            deadline: v.closing_date ? String(v.closing_date).slice(0, 10) : "Open",
            status: v.status === "CLOSED" ? "Closed" : "Active",
            category: "Operations",
            salary: "Competitive",
            overview: v.description_en || v.description_am || "",
            overviewAm: v.description_am || v.description_en || "",
            requirementsEng: v.requirements_en || "",
            requirementsAm: v.requirements_am || "",
          }));
          const serialized = JSON.stringify(mapped);
          localStorage.setItem("etef_vacancies", serialized);
          await persistCmsCollection("etef_vacancies", serialized);
        }
      } catch {
        // leave empty if none in backend
      }
      continue;
    }

    // One-time migration of this browser's existing CMS content to the shared
    // server store, without overwriting collections already saved remotely.
    const legacyLocalValue = localStorage.getItem(key);
    if (legacyLocalValue !== null) {
      await persistCmsCollection(key, legacyLocalValue);
    }
  }
}

export const defaultDocuments: DocumentItem[] = [
  {
    id: "doc-proclamation-1156",
    titleEng: "Labor Proclamation No. 1156/2019",
    titleAm: "የአሠሪና ሠራተኛ ጉዳይ አዋጅ ቁጥር 1156/2011",
    category: "Latest Proclamation",
    fileUrl: "/documents/Labor_Proclamation_1156_2019.pdf",
    size: "3.2 MB",
    format: "PDF",
    publishDate: "2019-09-05",
    sortOrder: 1,
    status: "Published"
  },
  {
    id: "doc-membership-form",
    titleEng: "Official ETEF Membership Registration Form",
    titleAm: "ይፋዊ የኢትራአፌ የአባልነት መመዝገቢያ ቅጽ",
    category: "Membership Rules",
    fileUrl: "/ETEF-Membership-Form.pdf",
    size: "1.1 MB",
    format: "PDF",
    publishDate: "2026-01-15",
    sortOrder: 2,
    status: "Published"
  },
  {
    id: "doc-fdre-art31",
    titleEng: "FDRE Constitution Article 31 & ILO Freedom of Association",
    titleAm: "የኢፌዲሪ ሕገ-መንግሥት አንቀጽ 31 እና የመደራጀት መብት",
    category: "Policies & Statements",
    fileUrl: "/documents/Labor_Proclamation_1156_2019.pdf",
    size: "1.8 MB",
    format: "PDF",
    publishDate: "2025-11-10",
    sortOrder: 3,
    status: "Published"
  }
];

export const defaultGallery: GalleryItem[] = [
  {
    id: "gal-1",
    titleEng: "ETEF Annual General Convention",
    titleAm: "የኢትራአፌ አመታዊ ጠቅላላ ጉባዔ",
    category: "General Assembly",
    mediaType: "image",
    mediaUrl: "/images/news_conference.jpg",
    captionEng: "Uniting leaders representing 17 employers' associations across Ethiopia.",
    captionAm: "ከ17 አባል ማኅበራት የተውጣጡ ተወካዮች የተሳተፉበት ታሪካዊ መድረክ።",
    sortOrder: 1,
    status: "Published"
  },
  {
    id: "gal-2",
    titleEng: "Nationwide Commercial Freight Network",
    titleAm: "አገር አቀፍ የከባድ ጭነት ስምሪት",
    category: "Fleet Operations",
    mediaType: "image",
    mediaUrl: "/images/fleet_convoys.jpg",
    captionEng: "Heavy freight carriers ensuring vital economic distribution across regional hubs.",
    captionAm: "የአባላት ተሽከርካሪዎች በዋና ዋና የንግድ መስመሮች ላይ የሚያደርጉት አስተማማኝ እንቅስቃሴ።",
    sortOrder: 2,
    status: "Published"
  },
  {
    id: "gal-3",
    titleEng: "Bipartite & Tripartite Consultations",
    titleAm: "የሁለትዮሽና የሶስትዮሽ የፖሊሲ ውይይት",
    category: "Social Dialogue",
    mediaType: "image",
    mediaUrl: "/images/news_association_meeting.jpg",
    captionEng: "Constructive dialogue with federal authorities and trade unions.",
    captionAm: "የአሠሪዎችን ፍላጎት ለማስጠበቅ ከመንግሥትና ከሠራተኛ ማኅበራት ጋር የተደረገ የምክክር መድረክ።",
    sortOrder: 3,
    status: "Published"
  },
  {
    id: "gal-4",
    titleEng: "Technical Workshop & Safety Training",
    titleAm: "የሙያ ስልጠና እና የደህንነት አውደ ጥናት",
    category: "Technical Training",
    mediaType: "image",
    mediaUrl: "/images/news_mechanic_tire.jpg",
    captionEng: "Hands-on preventative maintenance and corridor safety workshops for member fleets.",
    captionAm: "ለአባላት የቀረበ የቅድመ-ጉዞ ጥገናና የኮሪደር ደህንነት ስልጠና።",
    sortOrder: 4,
    status: "Published"
  }
];

export const defaultAboutSections: AboutSectionItem[] = [
  {
    id: "background",
    labelEng: "Background",
    labelAm: "ቅድመ ታሪክ",
    bodyEng: "Recognizing the need to move beyond operating individually, transporters initiated efforts to establish an organization by forming an organizing committee in 1993 E.C. Through their sustained efforts to secure government recognition, identify operational bottlenecks, and ensure their voices were heard, 39 associations founded the \"Dry Cargo Associations Union\" in Hidar 2009 E.C. (November 2016).",
    bodyAm: "ትራንስፖርተሩ በተናጠል ከመንቀሳቀስ ይልቅ አስፈላጊነቱን በማመን ድርጅት የመመስረት ጥረቱን አደራጅ ኮሚቴ በማቋቋም በ1993 ዓ.ም. ጀመረ። 39 ማኅበራት በመንግሥት እውቅና እንዲያገኙ፣ ችግሮቻቸው ተለይተው እንዲታወቁና ድምፃቸው እንዲሰማ በመንቀሳቀስ «የደረቅ ጭነት ማኅበራት ኅብረት»ን በኅዳር ወር 2009 ዓ.ም. መሠረቱ።"
  },
  {
    id: "establishment",
    labelEng: "Establishment",
    labelAm: "ምሥረታ",
    bodyEng: "The Ethiopian Transport Employers' Federation was formally established by uniting 17 employers' associations—representing over 6,652 individual members—under the constitutional right to organize enshrined in Article 31 of the FDRE Constitution, the Labor Proclamation No. 1156/2012, and international conventions ratified by Ethiopia pursuant to Article 9, Sub-article 9.4.",
    bodyAm: "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን በኢ.ፌ.ዲ.ሪ. ሕገ መንግሥት አንቀጽ 31 የመደራጀት መብት መሠረት፣ በአሠሪና ሠራተኛ ጉዳይ አዋጅ ቁጥር 1156/2012 እንዲሁም ኢትዮጵያ በሕገ መንግሥቱ አንቀጽ 9 ንዑስ አንቀጽ 9.4 መሠረት የሕገ መንግሥቷ አካል በማድረግ ዕውቅና ሰጥታ በተቀበለቻቸውና ባጸደቀቻቸው ዓለም አቀፍ ኮንቬንሽኖች እና ሬኮማንዴሽኖች መሠረት በስሩ ከ6,652 በላይ አባላት ያሏቸውን 17 የአሠሪ ማኅበራትን በማቀፍ ተመስርቷል።"
  },
  {
    id: "vision",
    labelEng: "Our Vision",
    labelAm: "ራዕያችን",
    bodyEng: "To become a strong and influential representative within Ethiopia's transport sector.",
    bodyAm: "በኢትዮጵያ የትራንስፖርት ዘርፍ ጠንካራ እና ተደማጭ ወኪል ሆኖ ማየት።"
  },
  {
    id: "mission",
    labelEng: "Our Mission",
    labelAm: "ተልዕኳችን",
    bodyEng: "To ensure industrial peace and the effectiveness and efficiency of operations, the Ethiopian Transport Employers' Federation works to safeguard the legal, economic, and other rights of its members.",
    bodyAm: "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን የኢንዱስትሪው ሰላም እንዲረጋገጥና ሥራዎች ውጤታማና ቀልጣፋ እንዲሆኑ የአባላቱን ሕጋዊ፣ ምጣኔ-ሃብታዊ እና ሌሎች መብቶቻቸውን ለማስከበር በትኩረት ይሠራል።"
  },
  {
    id: "goal",
    labelEng: "Strategic Goal",
    labelAm: "ስልታዊ ግብ",
    bodyEng: "Beyond advocating for the rights and interests of its members, to leave a lasting mark and play a significant role in the country's economic, social, political, and historical development.",
    bodyAm: "በኢትዮጵያ ትራንስፖርት ዘርፍ የተሰማሩ አባላቱን መብትና ጥቅም ከማስከበር ባለፈ በሃገራችን ምጣኔ-ሃብታዊ፣ ማህበራዊ፣ ፖለቲካዊ እና ታሪካዊ እድገት ላይ የራሱን አሻራ ማሳረፍና ጉልህ ሚና መጫወት።"
  }
];

export const defaultInquiries: ContactInquiryItem[] = [
  {
    id: "inq-sample-1",
    fullName: "Abebe Bikila Transport PLC",
    email: "operations@abebetrans.et",
    phone: "+251 911 452 108",
    subject: "Association Membership Affiliation Inquiry",
    message: "We operate 38 heavy dry cargo trucks on the Modjo-Djibouti corridor and would like to affiliate with ETEF.",
    status: "New",
    submittedAt: "2026-10-05 09:30"
  },
  {
    id: "inq-sample-2",
    fullName: "Selam Intercity Bus Syndicate",
    email: "legal@selambus.et",
    phone: "+251 912 889 341",
    subject: "Collective Bargaining Advisory Request",
    message: "Requesting legal representation consultation ahead of our Q4 collective agreement renewal.",
    status: "Read",
    submittedAt: "2026-10-03 14:15"
  }
];

export const defaultHeroPromotions: HeroPromotionItem[] = [
  {
    id: "promo-membership-2026",
    badgeEng: "Promotion & Sector Drive",
    badgeAm: "ልዩ ማስተዋወቂያ",
    titleEng: "Join Ethiopia's Unified Transport Employers' Network",
    titleAm: "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን አባል ይሁኑ",
    subtitleEng: "Access legal representation, collective bargaining support, and national corridor advocacy.",
    subtitleAm: "የሕግ ውክልና፣ የጋራ ድርድር ድጋፍ እና ብሔራዊ የዘርፍ ጥብቅና አገልግሎቶችን ያግኙ።",
    mediaType: "image",
    image: "/images/about_hero_fleet.jpg",
    videoUrl: "",
    ctaLabelEng: "Apply for Membership",
    ctaLabelAm: "አባልነት ይመዝገቡ",
    ctaHref: "/membership",
    active: true,
    updatedAt: "2026-10-01T08:00:00.000Z"
  }
];

export const adminStore = {
  getHeroes(): HeroItem[] {
    const stored = load<HeroItem[]>("etef_heroes", defaultHeroes);
    const existingIds = new Set(stored.map(h => h.id));
    const missing = defaultHeroes.filter(d => !existingIds.has(d.id));
    return missing.length > 0 ? [...stored, ...missing] : stored;
  },
  saveHeroes(items: HeroItem[]): void {
    save("etef_heroes", items);
  },
  updateHero(id: string, updates: Partial<HeroItem>): HeroItem | null {
    const heroes = this.getHeroes();
    const idx = heroes.findIndex(h => h.id === id);
    if (idx === -1) return null;
    heroes[idx] = { ...heroes[idx], ...updates, updatedAt: new Date().toISOString() };
    this.saveHeroes(heroes);
    this.addLog("Heroes", "UPDATE", `Hero Section '${heroes[idx].pageName}' updated (Image: ${updates.image || heroes[idx].image})`);
    return heroes[idx];
  },

  getHeroPromotions(): HeroPromotionItem[] {
    return load<HeroPromotionItem[]>("etef_hero_promotions", defaultHeroPromotions);
  },
  saveHeroPromotions(items: HeroPromotionItem[]): void {
    save("etef_hero_promotions", items);
  },
  addHeroPromotion(item: Omit<HeroPromotionItem, "updatedAt">): HeroPromotionItem {
    const list = this.getHeroPromotions();
    const created: HeroPromotionItem = { ...item, updatedAt: new Date().toISOString() };
    list.unshift(created);
    this.saveHeroPromotions(list);
    this.addLog("Heroes", "CREATE", `Home Hero Post '${created.titleEng}' published`);
    return created;
  },
  updateHeroPromotion(id: string, updates: Partial<HeroPromotionItem>): HeroPromotionItem | null {
    const list = this.getHeroPromotions();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return null;
    const updated: HeroPromotionItem = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    list.splice(idx, 1);
    list.unshift(updated);
    this.saveHeroPromotions(list);
    this.addLog("Heroes", "UPDATE", `Home Hero Post '${updated.titleEng}' updated`);
    return updated;
  },
  deleteHeroPromotion(id: string): boolean {
    const list = this.getHeroPromotions();
    const item = list.find(p => p.id === id);
    if (!item) return false;
    this.saveHeroPromotions(list.filter(p => p.id !== id));
    this.addLog("Heroes", "DELETE", `Home Hero Post '${item.titleEng}' deleted`);
    return true;
  },

  getHomeHeroSlides(isAm: boolean): HomeHeroSlide[] {
    const slides: HomeHeroSlide[] = [];
    const heroes = this.getHeroes();
    const homeHero = heroes.find(h => h.id === "home") || defaultHeroes[0];

    // If localStorage still holds the legacy default hero title/image, map cleanly to the current Figma hero defaults
    const isLegacyUntouched =
      homeHero.image === "/images/hero_transport_hub.jpg" &&
      homeHero.title === "Ethiopian Transport Employers' Federation";

    const mainImage = isLegacyUntouched ? "/images/figma_hero_traffic.png" : (homeHero.image || "/images/figma_hero_traffic.png");
    const mainTitle = isLegacyUntouched
      ? (isAm ? "የኢትዮጵያ ትራንስፖርት አሠሪዎች የጋራ ድምፅ።" : "Voice of Ethiopia's transport employers.")
      : (isAm ? (homeHero.titleAm || homeHero.title) : homeHero.title);
    const mainBadge = isLegacyUntouched
      ? (isAm ? "አዲስ መረጃ" : "New Update")
      : (isAm ? (homeHero.badgeAm || homeHero.badge || "አዲስ መረጃ") : (homeHero.badge || "New Update"));
    const mainSubtitle = isAm ? (homeHero.subtitleAm || "") : (isLegacyUntouched ? "" : (homeHero.subtitle || ""));

    slides.push({
      id: "home-main-hero",
      source: "hero",
      badge: mainBadge,
      title: mainTitle,
      subtitle: mainSubtitle,
      targetHref: "/about",
      mediaType: homeHero.mediaType === "video" && homeHero.videoUrl ? "video" : "image",
      image: mainImage,
      videoUrl: homeHero.videoUrl || "",
      primaryCtaLabel: isAm ? "አሁን ይቀላቀሉ" : "Join Now",
      primaryCtaHref: "/signup",
      secondaryCtaLabel: isAm ? "ስለ እኛ ይወቁ" : "Explorer About Us",
      secondaryCtaHref: "/about"
    });

    // 2. Most Recently Updated Published News
    const latestNews = this.getNews().find(n => n.status === "Published") || this.getNews()[0];
    if (latestNews) {
      slides.push({
        id: `hero-news-${latestNews.id}`,
        source: "news",
        badge: isAm ? `አዲስ ዜና • ${latestNews.publishDate}` : `Latest News • ${latestNews.publishDate}`,
        title: latestNews.title,
        subtitle: latestNews.content,
        targetHref: "/news",
        mediaType: "image",
        image: latestNews.image || "/images/news_conference.jpg",
        primaryCtaLabel: isAm ? "ዜናውን ያንብቡ" : "Read Latest News",
        primaryCtaHref: "/news",
        secondaryCtaLabel: isAm ? "ሁሉንም ዜናዎች" : "All News & Updates",
        secondaryCtaHref: "/news"
      });
    }

    // 3. Most Recently Updated Active Job Vacancy
    const latestVacancy = this.getVacancies().find(v => v.status === "Active") || this.getVacancies()[0];
    if (latestVacancy) {
      slides.push({
        id: `hero-vacancy-${latestVacancy.id}`,
        source: "vacancy",
        badge: isAm ? `የሥራ ማስታወቂያ • ${latestVacancy.type}` : `Job Vacancy • ${latestVacancy.type}`,
        title: latestVacancy.title,
        subtitle: `${latestVacancy.station} — ${isAm ? "የማመልከቻ ቀነ-ገደብ፦ " : "Deadline: "}${latestVacancy.deadline}`,
        targetHref: "/vacancies",
        mediaType: "image",
        image: "/images/vacancy_hero_career.jpg",
        primaryCtaLabel: isAm ? "አሁን ያመልክቱ" : "Apply Now",
        primaryCtaHref: "/vacancies",
        secondaryCtaLabel: isAm ? "ሁሉንም ክፍት ቦታዎች" : "View All Vacancies",
        secondaryCtaHref: "/vacancies"
      });
    }

    // 4. Most Recently Updated Promotions & Slow-Motion Video Slides
    const activePromos = this.getHeroPromotions()
      .filter(p => p.active)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    activePromos.forEach((promo) => {
      slides.push({
        id: `hero-promo-${promo.id}`,
        source: "promotion",
        badge: isAm ? promo.badgeAm : promo.badgeEng,
        title: isAm ? promo.titleAm : promo.titleEng,
        subtitle: isAm ? promo.subtitleAm : promo.subtitleEng,
        targetHref: promo.ctaHref || "/membership",
        mediaType: promo.mediaType === "video" && promo.videoUrl ? "video" : "image",
        image: promo.image || "/images/about_hero_fleet.jpg",
        videoUrl: promo.videoUrl || "",
        primaryCtaLabel: isAm ? promo.ctaLabelAm : promo.ctaLabelEng,
        primaryCtaHref: promo.ctaHref || "/membership",
        secondaryCtaLabel: isAm ? "ስለ እኛ ይወቁ" : "Explorer About Us",
        secondaryCtaHref: "/about"
      });
    });

    return slides;
  },

  getBoard(): BoardMemberItem[] {
    return load<BoardMemberItem[]>("etef_board", defaultBoard);
  },
  saveBoard(items: BoardMemberItem[]): void {
    save("etef_board", items);
  },
  updateBoardMember(bioKey: string, updates: Partial<BoardMemberItem>): BoardMemberItem | null {
    const board = this.getBoard();
    const idx = board.findIndex(b => b.bioKey === bioKey);
    if (idx === -1) return null;
    board[idx] = { ...board[idx], ...updates };
    this.saveBoard(board);
    this.addLog("Board", "UPDATE", `Board Member '${board[idx].nameEng}' updated`);
    return board[idx];
  },
  addBoardMember(item: BoardMemberItem): void {
    const board = this.getBoard();
    board.push(item);
    this.saveBoard(board);
    this.addLog("Board", "CREATE", `Board Member '${item.nameEng}' added`);
  },
  deleteBoardMember(bioKey: string): boolean {
    const board = this.getBoard();
    const member = board.find(b => b.bioKey === bioKey);
    if (!member) return false;
    const filtered = board.filter(b => b.bioKey !== bioKey);
    this.saveBoard(filtered);
    this.addLog("Board", "DELETE", `Board Member '${member.nameEng}' deleted`);
    return true;
  },

  getVacancies(): VacancyItem[] {
    return load<VacancyItem[]>("etef_vacancies", defaultVacancies);
  },
  saveVacancies(items: VacancyItem[]): void {
    save("etef_vacancies", items);
  },
  updateVacancy(id: string, updates: Partial<VacancyItem>): VacancyItem | null {
    const list = this.getVacancies();
    const idx = list.findIndex(v => v.id === id);
    if (idx === -1) return null;
    const updated = { ...list[idx], ...updates };
    list.splice(idx, 1);
    list.unshift(updated);
    this.saveVacancies(list);
    this.addLog("Vacancies", "UPDATE", `Vacancy '${updated.title}' updated`);
    return updated;
  },
  addVacancy(item: VacancyItem): void {
    const list = this.getVacancies();
    list.unshift(item);
    this.saveVacancies(list);
    this.addLog("Vacancies", "CREATE", `Vacancy '${item.title}' published`);
  },
  deleteVacancy(id: string): boolean {
    const list = this.getVacancies();
    const item = list.find(v => v.id === id);
    if (!item) return false;
    const filtered = list.filter(v => v.id !== id);
    this.saveVacancies(filtered);
    this.addLog("Vacancies", "DELETE", `Vacancy '${item.title}' deleted`);
    return true;
  },
  toggleVacancyStatus(id: string): string | null {
    const list = this.getVacancies();
    const item = list.find(v => v.id === id);
    if (!item) return null;
    item.status = item.status === "Active" ? "Closed" : "Active";
    this.saveVacancies(list);
    this.addLog("Vacancies", "STATUS_CHANGE", `Vacancy '${item.title}' status set to ${item.status}`);
    return item.status;
  },

  getNews(): NewsItem[] {
    return load<NewsItem[]>("etef_news", defaultNews);
  },
  saveNews(items: NewsItem[]): void {
    save("etef_news", items);
  },
  updateNews(id: string, updates: Partial<NewsItem>): NewsItem | null {
    const list = this.getNews();
    const idx = list.findIndex(n => n.id === id);
    if (idx === -1) return null;
    const updated = { ...list[idx], ...updates };
    list.splice(idx, 1);
    list.unshift(updated);
    this.saveNews(list);
    this.addLog("News", "UPDATE", `News Article '${updated.title}' updated`);
    return updated;
  },
  addNews(item: NewsItem): void {
    const list = this.getNews();
    list.unshift(item);
    this.saveNews(list);
    this.addLog("News", "CREATE", `News Article '${item.title}' created`);
  },
  deleteNews(id: string): boolean {
    const list = this.getNews();
    const item = list.find(n => n.id === id);
    if (!item) return false;
    const filtered = list.filter(n => n.id !== id);
    this.saveNews(filtered);
    this.addLog("News", "DELETE", `News Article '${item.title}' deleted`);
    return true;
  },
  toggleNewsStatus(id: string): string | null {
    const list = this.getNews();
    const item = list.find(n => n.id === id);
    if (!item) return null;
    item.status = item.status === "Published" ? "Draft" : "Published";
    this.saveNews(list);
    this.addLog("News", "STATUS_CHANGE", `News Article '${item.title}' set to ${item.status}`);
    return item.status;
  },

  getPartners(): PartnerItem[] {
    return load<PartnerItem[]>("etef_partners", defaultPartners);
  },
  savePartners(items: PartnerItem[]): void {
    save("etef_partners", items);
  },
  updatePartner(id: string, updates: Partial<PartnerItem>): PartnerItem | null {
    const list = this.getPartners();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.savePartners(list);
    this.addLog("Partners", "UPDATE", `Partner '${list[idx].name}' updated`);
    return list[idx];
  },
  addPartner(item: PartnerItem): void {
    const list = this.getPartners();
    list.unshift(item);
    this.savePartners(list);
    this.addLog("Partners", "CREATE", `Partner '${item.name}' added`);
  },
  deletePartner(id: string): boolean {
    const list = this.getPartners();
    const item = list.find(p => p.id === id);
    if (!item) return false;
    const filtered = list.filter(p => p.id !== id);
    this.savePartners(filtered);
    this.addLog("Partners", "DELETE", `Partner '${item.name}' deleted`);
    return true;
  },
  togglePartnerStatus(id: string): string | null {
    const list = this.getPartners();
    const item = list.find(p => p.id === id);
    if (!item) return null;
    item.status = item.status === "Draft" ? "Published" : "Draft";
    this.savePartners(list);
    this.addLog("Partners", "STATUS_CHANGE", `Partner '${item.name}' status set to ${item.status}`);
    return item.status;
  },

  getServices(): ServiceItem[] {
    return load<ServiceItem[]>("etef_services", defaultServices);
  },
  saveServices(items: ServiceItem[]): void {
    save("etef_services", items);
  },
  updateService(id: string, updates: Partial<ServiceItem>): ServiceItem | null {
    const list = this.getServices();
    const idx = list.findIndex(s => s.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.saveServices(list);
    this.addLog("Services", "UPDATE", `Service '${list[idx].title}' updated`);
    return list[idx];
  },
  addService(item: ServiceItem): void {
    const list = this.getServices();
    list.unshift(item);
    this.saveServices(list);
    this.addLog("Services", "CREATE", `Service '${item.title}' created`);
  },
  deleteService(id: string): boolean {
    const list = this.getServices();
    const item = list.find(s => s.id === id);
    if (!item) return false;
    const filtered = list.filter(s => s.id !== id);
    this.saveServices(filtered);
    this.addLog("Services", "DELETE", `Service '${item.title}' deleted`);
    return true;
  },
  toggleServiceStatus(id: string): string | null {
    const list = this.getServices();
    const item = list.find(s => s.id === id);
    if (!item) return null;
    item.status = item.status === "Published" ? "Draft" : "Published";
    this.saveServices(list);
    this.addLog("Services", "STATUS_CHANGE", `Service '${item.title}' set to ${item.status}`);
    return item.status;
  },

  getFaqs(): FaqItem[] {
    return load<FaqItem[]>("etef_faqs", defaultFaqs).sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  },
  saveFaqs(items: FaqItem[]): void {
    save("etef_faqs", items);
  },
  updateFaq(id: string, updates: Partial<FaqItem>): FaqItem | null {
    const list = this.getFaqs();
    const idx = list.findIndex(f => f.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.saveFaqs(list);
    this.addLog("FAQs", "UPDATE", `FAQ '${list[idx].question}' updated`);
    return list[idx];
  },
  addFaq(item: FaqItem): void {
    const list = this.getFaqs();
    list.unshift(item);
    this.saveFaqs(list);
    this.addLog("FAQs", "CREATE", `FAQ '${item.question}' created`);
  },
  deleteFaq(id: string): boolean {
    const list = this.getFaqs();
    const item = list.find(f => f.id === id);
    if (!item) return false;
    const filtered = list.filter(f => f.id !== id);
    this.saveFaqs(filtered);
    this.addLog("FAQs", "DELETE", `FAQ '${item.question}' deleted`);
    return true;
  },
  toggleFaqStatus(id: string): string | null {
    const list = this.getFaqs();
    const item = list.find(f => f.id === id);
    if (!item) return null;
    item.status = item.status === "Published" ? "Draft" : "Published";
    this.saveFaqs(list);
    this.addLog("FAQs", "STATUS_CHANGE", `FAQ '${item.question}' set to ${item.status}`);
    return item.status;
  },

  getDocuments(): DocumentItem[] {
    return load<DocumentItem[]>("etef_documents", defaultDocuments).sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  },
  saveDocuments(items: DocumentItem[]): void {
    save("etef_documents", items);
  },
  addDocument(item: DocumentItem): void {
    const list = this.getDocuments();
    list.unshift(item);
    this.saveDocuments(list);
    this.addLog("Documents", "CREATE", `Document '${item.titleEng}' added`);
  },
  updateDocument(id: string, updates: Partial<DocumentItem>): DocumentItem | null {
    const list = this.getDocuments();
    const idx = list.findIndex(d => d.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.saveDocuments(list);
    this.addLog("Documents", "UPDATE", `Document '${list[idx].titleEng}' updated`);
    return list[idx];
  },
  deleteDocument(id: string): boolean {
    const list = this.getDocuments();
    const item = list.find(d => d.id === id);
    if (!item) return false;
    this.saveDocuments(list.filter(d => d.id !== id));
    this.addLog("Documents", "DELETE", `Document '${item.titleEng}' deleted`);
    return true;
  },

  getGallery(): GalleryItem[] {
    return load<GalleryItem[]>("etef_gallery", defaultGallery).sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  },
  saveGallery(items: GalleryItem[]): void {
    save("etef_gallery", items);
  },
  addGalleryItem(item: GalleryItem): void {
    const list = this.getGallery();
    list.unshift(item);
    this.saveGallery(list);
    this.addLog("Gallery", "CREATE", `Gallery item '${item.titleEng}' added`);
  },
  updateGalleryItem(id: string, updates: Partial<GalleryItem>): GalleryItem | null {
    const list = this.getGallery();
    const idx = list.findIndex(g => g.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.saveGallery(list);
    this.addLog("Gallery", "UPDATE", `Gallery item '${list[idx].titleEng}' updated`);
    return list[idx];
  },
  deleteGalleryItem(id: string): boolean {
    const list = this.getGallery();
    const item = list.find(g => g.id === id);
    if (!item) return false;
    this.saveGallery(list.filter(g => g.id !== id));
    this.addLog("Gallery", "DELETE", `Gallery item '${item.titleEng}' deleted`);
    return true;
  },

  getAboutSections(): AboutSectionItem[] {
    return load<AboutSectionItem[]>("etef_about_sections", defaultAboutSections);
  },
  saveAboutSections(items: AboutSectionItem[]): void {
    save("etef_about_sections", items);
  },
  updateAboutSection(id: AboutSectionItem["id"], updates: Partial<AboutSectionItem>): AboutSectionItem | null {
    const list = this.getAboutSections();
    const idx = list.findIndex(s => s.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.saveAboutSections(list);
    this.addLog("About", "UPDATE", `About section '${list[idx].labelEng}' updated`);
    return list[idx];
  },

  getInquiries(): ContactInquiryItem[] {
    return load<ContactInquiryItem[]>("etef_inquiries", defaultInquiries);
  },
  saveInquiries(items: ContactInquiryItem[]): void {
    save("etef_inquiries", items);
  },
  addInquiry(item: ContactInquiryItem): void {
    const list = this.getInquiries();
    list.unshift(item);
    this.saveInquiries(list);
    this.addLog("Inquiries", "CREATE", `New contact inquiry from '${item.fullName}'`);
  },
  updateInquiry(id: string, updates: Partial<ContactInquiryItem>): ContactInquiryItem | null {
    const list = this.getInquiries();
    const idx = list.findIndex(i => i.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.saveInquiries(list);
    this.addLog("Inquiries", "UPDATE", `Inquiry from '${list[idx].fullName}' marked ${list[idx].status}`);
    return list[idx];
  },
  deleteInquiry(id: string): boolean {
    const list = this.getInquiries();
    const item = list.find(i => i.id === id);
    if (!item) return false;
    this.saveInquiries(list.filter(i => i.id !== id));
    this.addLog("Inquiries", "DELETE", `Inquiry from '${item.fullName}' deleted`);
    return true;
  },

  getMembers(): MemberItem[] {
    return load<MemberItem[]>("etef_members", defaultMembers);
  },
  saveMembers(items: MemberItem[]): void {
    save("etef_members", items);
  },
  updateMember(id: string, updates: Partial<MemberItem>): MemberItem | null {
    const list = this.getMembers();
    const idx = list.findIndex(m => m.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    this.saveMembers(list);
    this.addLog("Memberships", "UPDATE", `Member '${list[idx].name}' updated`);
    return list[idx];
  },
  addMember(item: MemberItem): void {
    const list = this.getMembers();
    list.unshift(item);
    this.saveMembers(list);
    this.addLog("Memberships", "CREATE", `Member '${item.name}' added`);
  },
  deleteMember(id: string): boolean {
    const list = this.getMembers();
    const item = list.find(m => m.id === id);
    if (!item) return false;
    const filtered = list.filter(m => m.id !== id);
    this.saveMembers(filtered);
    this.addLog("Memberships", "DELETE", `Member '${item.name}' deleted`);
    return true;
  },
  toggleMemberStatus(id: string): string | null {
    const list = this.getMembers();
    const item = list.find(m => m.id === id);
    if (!item) return null;
    item.status = item.status === "Active" ? "Suspended" : "Active";
    this.saveMembers(list);
    this.addLog("Memberships", "STATUS_CHANGE", `Member '${item.name}' status set to ${item.status}`);
    return item.status;
  },

  addHero(item: HeroItem): void {
    const heroes = this.getHeroes();
    heroes.push(item);
    this.saveHeroes(heroes);
    this.addLog("Heroes", "CREATE", `Hero Cover '${item.pageName}' added`);
  },
  deleteHero(id: string): boolean {
    const heroes = this.getHeroes();
    const item = heroes.find(h => h.id === id);
    if (!item) return false;
    const filtered = heroes.filter(h => h.id !== id);
    this.saveHeroes(filtered);
    this.addLog("Heroes", "DELETE", `Hero Cover '${item.pageName}' deleted`);
    return true;
  },


  getContent(): ContentSettings {
    const c = load<ContentSettings>("etef_content", defaultContent);
    let migrated = false;
    const addr = String(c.contactAddress || "");
    if (!addr || /kirkos/i.test(addr) || /commercial building/i.test(addr) || addr.trim() === "Addis Ababa, Ethiopia") {
      c.contactAddress = defaultContent.contactAddress;
      migrated = true;
    }
    const ph = String(c.contactPhone || "");
    if (!ph || /550\s*4040/i.test(ph) || /550\s*4880/i.test(ph) || /4717787/i.test(ph) || ph.trim() === "+251 980 724 573") {
      c.contactPhone = defaultContent.contactPhone;
      migrated = true;
    }
    if (migrated) save("etef_content", c);
    return c;
  },
  saveContent(settings: ContentSettings): void {
    save("etef_content", settings);
    this.addLog("Content", "UPDATE", "Federation Public Content & Proclamation Settings updated");
  },

  getLogs(): AuditLogItem[] {
    return load<AuditLogItem[]>("etef_logs", defaultLogs);
  },
  saveLogs(logs: AuditLogItem[]): void {
    save("etef_logs", logs);
  },
  addLog(category: AuditLogItem["category"], action: AuditLogItem["action"], target: string, status: AuditLogItem["status"] = "SUCCESS"): void {
    const logs = this.getLogs();
    const now = new Date();
    const ts = now.toISOString().replace("T", " ").substring(0, 19);
    logs.unshift({
      id: "log-" + Date.now(),
      timestamp: ts,
      category,
      action,
      target,
      operator: "Secretariat Admin (HQ)",
      status
    });
    // Keep last 100 logs
    if (logs.length > 100) logs.length = 100;
    this.saveLogs(logs);
  },
  clearLogs(): void {
    this.saveLogs([]);
  },

  // Synchronize published collections from PostgreSQL before rendering public pages.
  async syncFromBackend(): Promise<void> {
    try {
      const storeRes = await fetch(`${CMS_API_BASE}/public/content-store`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      const remoteCollections = storeRes?.collections && typeof storeRes.collections === "object" ? storeRes.collections : {};
      for (const [key, value] of Object.entries(remoteCollections)) {
        if (CMS_COLLECTION_KEYS.has(key)) localStorage.setItem(key, JSON.stringify(value));
      }

      // Existing normalized tables remain the fallback for collections not yet
      // migrated into the unified page CMS store.
      // 1. FAQs from backend
      const faqsRes = await fetch(`${CMS_API_BASE}/faqs`).then(r => r.ok ? r.json() : null).catch(() => null);
      if (!Object.prototype.hasOwnProperty.call(remoteCollections, "etef_faqs") && faqsRes?.items && Array.isArray(faqsRes.items) && faqsRes.items.length > 0) {
        const backendFaqs: FaqItem[] = faqsRes.items.map((f: any) => ({
          id: String(f.id),
          question: f.question_en || f.question_am || "",
          answer: f.answer_en || f.answer_am || "",
          category: String(f.category || "Others"),
          status: "Published",
        }));
        saveLocalOnly("etef_faqs", backendFaqs);
      }

      // 2. Vacancies from backend
      if (!Object.prototype.hasOwnProperty.call(remoteCollections, "etef_vacancies")) {
        const vacRes = await fetch(`${CMS_API_BASE}/vacancies`, { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
        if (vacRes?.items && Array.isArray(vacRes.items)) {
          const backendVacancies: VacancyItem[] = vacRes.items.map((v: any) => ({
            id: String(v.id),
            title: v.title_en || v.title_am || "",
            titleAm: v.title_am || v.title_en || "",
            station: v.location || "Addis Ababa",
            type: v.employment_type || "Full-Time",
            candidates: 0,
            deadline: v.closing_date ? String(v.closing_date).slice(0, 10) : "Open",
            status: "Active",
            category: "Operations",
            salary: "Competitive",
            overview: v.description_en || v.description_am || "",
            overviewAm: v.description_am || v.description_en || "",
            requirementsEng: v.requirements_en || "",
            requirementsAm: v.requirements_am || "",
          }));
          saveLocalOnly("etef_vacancies", backendVacancies);
        }
      }

      // 3. News from backend
      const newsRes = await fetch(`${CMS_API_BASE}/news`).then(r => r.ok ? r.json() : null).catch(() => null);
      if (!Object.prototype.hasOwnProperty.call(remoteCollections, "etef_news") && newsRes?.items && Array.isArray(newsRes.items) && newsRes.items.length > 0) {
        const backendNews: NewsItem[] = newsRes.items.map((n: any) => ({
          id: String(n.id),
          title: n.title_en || n.title_am || "",
          category: "Official Bulletin",
          publishDate: n.published_at ? new Date(n.published_at).toLocaleDateString() : "Recent",
          views: 120,
          status: "Published",
          readTime: "4 min read",
          image: n.image_url || "/images/news_hero_media.jpg",
          author: "ETEF Secretariat",
          content: n.body_en || n.body_am || n.excerpt_en || "",
        }));
        saveLocalOnly("etef_news", backendNews);
      }

      // 4. Partners from backend
      const partRes = await fetch(`${CMS_API_BASE}/partners`).then(r => r.ok ? r.json() : null).catch(() => null);
      if (!Object.prototype.hasOwnProperty.call(remoteCollections, "etef_partners") && partRes?.items && Array.isArray(partRes.items) && partRes.items.length > 0) {
        const backendPartners: PartnerItem[] = partRes.items.map((p: any) => ({
          id: String(p.id),
          name: p.name_en || p.name_am || p.name,
          sector: p.sector || "Institutional Partner",
          tier: p.tier || "Strategic",
          logo: p.logo_url || "/images/partner_cbe.svg",
          description: p.description_en || p.description_am || "",
          since: "2018",
          accordType: "Memorandum of Understanding",
          status: "Published",
        }));
        saveLocalOnly("etef_partners", backendPartners);
      }

      // 5. Site Settings from backend
      const settingsRes = await fetch(`${CMS_API_BASE}/settings`).then(r => r.ok ? r.json() : null).catch(() => null);
      if (settingsRes?.settings && !Object.prototype.hasOwnProperty.call(remoteCollections, "etef_content")) {
        const currentContent = this.getContent();
        if (settingsRes.settings.organization_email) currentContent.contactEmail = settingsRes.settings.organization_email;
        if (settingsRes.settings.facebook_url) currentContent.facebookUrl = settingsRes.settings.facebook_url;
        if (settingsRes.settings.telegram_url) currentContent.telegramUrl = settingsRes.settings.telegram_url;
        if (settingsRes.settings.linkedin_url) currentContent.linkedinUrl = settingsRes.settings.linkedin_url;
        saveLocalOnly("etef_content", currentContent);
      }
    } catch (e) {
      // Graceful fallback to cached state
    }
  },

  // Hydrate Public Page Elements dynamically if customized in Admin
  hydratePublicPage(pathname: string, lang: string): void {
    const isAm = lang === "አማ";

    // 1. Hero image & copy (applies admin customizations across all public pages)
    const pageIdMap: Record<string, string> = {
      "/": "home",
      "/home": "home",
      "/about": "about",
      "/services": "services",
      "/service": "services",
      "/news": "news",
      "/vacancies": "vacancies",
      "/vacancy": "vacancies",
      "/partners": "partners",
      "/partner": "partners",
      "/faq": "faq",
      "/faqs": "faq",
      "/documents": "documents",
      "/gallery": "gallery",
      "/contact": "contact",
      "/contact-us": "contact"
    };

    const heroId = pageIdMap[pathname];
    if (heroId && pathname !== "/home" && pathname !== "/") {
      const heroes = this.getHeroes();
      const hero = heroes.find(h => h.id === heroId);
      if (hero && hero.updatedAt) {
        const heroImg =
          document.querySelector<HTMLImageElement>("main > section:first-child > img") ||
          document.querySelector<HTMLImageElement>("main div img.animate-slow-motion");
        if (heroImg && hero.image && heroImg.getAttribute("src") !== hero.image) {
          heroImg.src = hero.image;
        }
        if (heroImg && hero.brightness) {
          heroImg.className = heroImg.className.replace(/brightness-[0-9]+/g, hero.brightness);
        }
        const heroH1 = document.querySelector<HTMLElement>("main > section:first-child h1");
        if (heroH1) {
          const customTitle = isAm ? (hero.titleAm || hero.title || "") : hero.title;
          if (customTitle) heroH1.textContent = customTitle;
        }
        const heroSubtitle = document.querySelector<HTMLElement>("main > section:first-child p, #hero-subtitle");
        if (heroSubtitle) {
          const customSub = isAm ? (hero.subtitleAm || hero.subtitle || "") : hero.subtitle;
          if (customSub) heroSubtitle.textContent = customSub;
        }
      }
    }

    // 2. Board of Directors & About Sections hydration on /about
    if (pathname === "/about") {
      if (localStorage.getItem("etef_about_sections")) {
        this.getAboutSections().forEach((sec) => {
          const el =
            document.querySelector<HTMLElement>(`[data-about-body="${sec.id}"]`) ||
            (sec.id === "background"
              ? document.querySelector<HTMLElement>("#history p:nth-of-type(1)")
              : sec.id === "establishment"
              ? document.querySelector<HTMLElement>("#history p:nth-of-type(2)")
              : null);
          const text = isAm ? (sec.bodyAm || sec.bodyEng) : sec.bodyEng;
          if (el && text) el.textContent = text;
        });
      }
      const boardContainer = document.querySelector<HTMLElement>("#leadership-section .grid");
      if (boardContainer) {
        const board = this.getBoard();
        if (board && board.length > 0) {
          boardContainer.innerHTML = board.map(m => {
            const name = isAm ? m.nameAm : m.nameEng;
            const role = isAm ? (m.roleBadgeAm || m.roleAm) : (m.roleBadgeEng || m.roleEng);
            const desc = isAm ? m.descAm : m.descEng;
            const btnText = isAm ? "ሙሉ የሕይወት ታሪክ አንብብ" : "Read Full Biography";
            const boardTitle = isAm ? "የዳይሬክተሮች ቦርድ" : "Board of Directors";

            return `
              <div class="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-slate-200 group flex flex-col">
                  <div class="relative h-72 overflow-hidden bg-gradient-to-b from-slate-900 via-primary-950 to-slate-950 flex ${m.isPlaceholder ? "flex-col items-center justify-center p-6 border-b border-white/5" : "items-center justify-center"}">
                      ${m.isPlaceholder ? `
                          <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary-600/20 via-transparent to-transparent pointer-events-none"></div>
                          <div class="relative z-10 w-24 h-24 rounded-full bg-slate-800/90 border-2 border-primary-400/40 flex items-center justify-center shadow-xl mb-3 group-hover:scale-105 group-hover:border-primary-400/70 transition-all duration-300">
                              <i class="fa-solid fa-user-tie text-4xl text-primary-300"></i>
                          </div>
                          <span class="relative z-10 px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 text-blue-200 text-[11px] font-semibold rounded-full uppercase tracking-wider shadow-sm">
                              ${boardTitle}
                          </span>
                      ` : `
                          <img src="${m.image}" alt="${name}" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 filter brightness-[1.02] contrast-[1.02]">
                      `}
                      <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent pointer-events-none"></div>
                      <div class="absolute bottom-3 left-4 right-4 text-white z-10">
                          <span class="px-2.5 py-0.5 bg-primary-600 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm">${role}</span>
                          <h3 class="text-lg sm:text-xl font-bold text-white mt-1 drop-shadow-md">${name}</h3>
                      </div>
                  </div>
                  <div class="p-5 flex-grow flex flex-col justify-between">
                      <p class="text-slate-600 text-xs leading-relaxed line-clamp-3 mb-4">
                          ${desc}
                      </p>
                      <button type="button" data-bio="${m.bioKey}" class="bio-modal-trigger text-xs font-bold text-primary-600 hover:text-primary-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer bg-transparent border-none p-0">
                          <span>${btnText}</span>
                          <i class="fa-solid fa-arrow-right text-[10px]"></i>
                      </button>
                  </div>
              </div>
            `;
          }).join("");
        }
      }
    }

    // 3. Proclamation and Contact info hydration
    const content = this.getContent();
    if (content) {
      document.querySelectorAll<HTMLElement>(".footer-contact-phone").forEach(el => el.textContent = content.contactPhone);
      document.querySelectorAll<HTMLElement>(".footer-contact-email").forEach(el => el.textContent = content.contactEmail);
      const addressText =
        isAm && content.contactAddress === defaultContent.contactAddress
          ? "ዋናው መሥሪያ ቤት፤ ሸገር ሲቲ ሕንፃ፣ 3ኛ ፎቅ፣ ቢሮ ቁ. 301፣ አቃቂ ቃሊቲ፣ አዲስ አበባ ኢትዮጵያ"
          : content.contactAddress;
      document.querySelectorAll<HTMLElement>(".footer-contact-address").forEach(el => el.textContent = addressText);
      
      // Update federation logos if customized
      if (content.logoUrl) {
        document.querySelectorAll<HTMLImageElement>("header img[alt*='ETEF'], footer img[alt*='ETEF']").forEach(img => {
          if (img.getAttribute("src") !== content.logoUrl) {
            img.src = content.logoUrl!;
          }
        });
      }

      // Update Home & About Video Slots dynamically when Admin uploads page videos (direct inline play, zero navigation)
      if (pathname === "/" || pathname === "/home") {
        const homeVideoSlot = document.querySelector<HTMLElement>("#home-feature-video-slot");
        if (homeVideoSlot) {
          homeVideoSlot.innerHTML = renderInlineFeatureVideoCard({
            videoUrl: content.homeVideoUrl,
            title: isAm ? content.homeVideoTitleAm || content.homeVideoTitle : content.homeVideoTitle,
            lang,
            variant: "home",
          });
        }
      }
      if (pathname === "/about") {
        const aboutVideoSlot = document.querySelector<HTMLElement>("#about-feature-video-slot");
        if (aboutVideoSlot) {
          aboutVideoSlot.classList.remove("hidden");
          aboutVideoSlot.innerHTML = renderInlineFeatureVideoCard({
            videoUrl: content.aboutVideoUrl,
            title: (isAm ? content.aboutVideoTitleAm || content.aboutVideoTitle : content.aboutVideoTitle) || (isAm ? "የኢትራአፌ ተቋማዊ ቪዲዮ" : "ETEF Institutional Video"),
            lang,
            variant: "about",
          });
        }
      }

      // Hydrate Contact page details when customized
      if (pathname === "/contact" || pathname === "/contact-us") {
        const phoneLink = document.querySelector<HTMLAnchorElement>("#phone a");
        if (phoneLink && content.contactPhone) {
          phoneLink.textContent = content.contactPhone;
          phoneLink.href = `tel:${content.contactPhone.replace(/\s+/g, "")}`;
        }
        const emailLink = document.querySelector<HTMLAnchorElement>("#email a");
        if (emailLink && content.contactEmail) {
          emailLink.textContent = content.contactEmail;
          emailLink.href = `mailto:${content.contactEmail}`;
        }
        const hoursEl = document.querySelector<HTMLElement>("#working-hours p:first-child");
        if (hoursEl && content.supportHours) {
          hoursEl.textContent = content.supportHours;
        }
      }
    }

    // 4. Hydrate Home News Highlights if customized by Admin
    if ((pathname === "/" || pathname === "/home") && localStorage.getItem("etef_news")) {
      const homeNewsGrid = document.querySelector<HTMLElement>("main > section:nth-of-type(2) .grid");
      const publishedNews = this.getNews().filter(n => n.status === "Published").slice(0, 4);
      if (homeNewsGrid && publishedNews.length > 0) {
        homeNewsGrid.innerHTML = publishedNews.map(n => {
          const title = isAm ? (n.titleAm || n.title) : n.title;
          return `
          <article class="bg-white rounded-[3px] overflow-hidden shadow-xs flex flex-col group hover:-translate-y-1 transition-transform cursor-pointer article-modal-trigger" data-article-id="${n.id}">
            <div class="aspect-[16/10] overflow-hidden bg-slate-100">
              <img src="${n.image || "/images/news_conference.jpg"}" alt="${title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div class="bg-[#00158a] text-white p-2.5 sm:p-4 flex-1 flex flex-col justify-start min-h-[78px] sm:min-h-[112px]">
              <span class="text-[9px] sm:text-[10.5px] font-medium text-blue-100/95 block mb-1 sm:mb-1.5 truncate">
                ${n.category} • ${n.publishDate}
              </span>
              <p class="text-[10.5px] sm:text-xs font-medium leading-[1.35] sm:leading-[1.45] line-clamp-3">
                ${title}
              </p>
            </div>
          </article>`;
        }).join("");
      }
    }

    // 5. Hydrate News page if customized by Admin
    if (pathname === "/news" && localStorage.getItem("etef_news")) {
      const newsGrid = document.querySelector<HTMLElement>("#news-section .grid");
      const publishedNews = this.getNews().filter(n => n.status === "Published");
      if (newsGrid && publishedNews.length > 0) {
        newsGrid.innerHTML = publishedNews.map(n => {
          const title = isAm ? (n.titleAm || n.title) : n.title;
          const content = isAm ? (n.contentAm || n.content) : n.content;
          return `
          <article data-article-id="${n.id}" data-category="all" class="news-card article-modal-trigger bg-white rounded-[3px] border border-slate-200/90 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col group cursor-pointer">
            <div class="h-44 overflow-hidden bg-slate-100 relative">
              <img src="${n.image || "/images/news_conference.jpg"}" alt="${title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            </div>
            <div class="p-5 flex flex-col flex-grow justify-between">
              <div>
                <div class="flex items-center gap-2 text-[11px] font-medium mb-2">
                  <span class="text-[#00158a] font-bold">${n.category}</span>
                  <span class="w-1 h-1 rounded-full bg-slate-300"></span>
                  <span class="text-slate-400">${n.publishDate}</span>
                </div>
                <h3 class="text-sm font-bold text-slate-900 mb-2 group-hover:text-[#00158a] transition leading-snug">
                  ${title}
                </h3>
                <p class="text-slate-600 text-xs line-clamp-2 leading-relaxed mb-4">
                  ${content}
                </p>
              </div>
              <button type="button" data-article-id="${n.id}" class="article-modal-trigger text-[#00158a] text-xs font-bold inline-flex items-center gap-1.5 hover:text-[#00106e] transition w-max bg-transparent border-none p-0 cursor-pointer">
                <span>${isAm ? "ሙሉውን ያንብቡ" : "Read More"}</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </button>
            </div>
          </article>`;
        }).join("");
      }
    }

    // 6. Hydrate Vacancies page dynamically from Admin CMS & Backend
    if (pathname === "/vacancies" || pathname === "/vacancy") {
      const listContainer =
        document.querySelector<HTMLElement>("#vacancy-list-container") ||
        document.querySelector<HTMLElement>(".job-listing-card")?.parentElement ||
        null;
      const countLabel = document.querySelector<HTMLElement>("#vacancy-count-label");
      const noResults = document.querySelector<HTMLElement>("#job-no-results");
      const todayMs = new Date().setHours(0, 0, 0, 0);
      const activeVacancies = this.getVacancies().filter((v) => {
        if (v.status !== "Active") return false;
        const dl = Date.parse(v.deadline);
        return Number.isNaN(dl) || dl >= todayMs;
      });
      if (listContainer) {
        listContainer.innerHTML = renderPublicVacancyCardsMarkup(activeVacancies, lang);
      }
      if (countLabel) {
        countLabel.textContent = isAm
          ? `${activeVacancies.length} ክፍት የሥራ መደቦች ይገኛሉ`
          : `Showing ${activeVacancies.length} open ${activeVacancies.length === 1 ? "position" : "positions"}`;
      }
      if (noResults) {
        noResults.classList.toggle("hidden", activeVacancies.length > 0);
      }
    }

    // 7. Hydrate Partners & Sponsors page from Admin CMS
    if (pathname === "/partners" || pathname === "/partner") {
      const activePartners = this.getPartners()
        .filter((p) => p.status !== "Draft")
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

      const s1Grid = document.querySelector<HTMLElement>("#sponsors-level-1-grid");
      const s2Grid = document.querySelector<HTMLElement>("#sponsors-level-2-grid");
      const s3Grid = document.querySelector<HTMLElement>("#sponsors-level-3-grid");
      const ptGrid = document.querySelector<HTMLElement>("#partners-list-grid") || document.querySelector<HTMLElement>("#strategic-partners .grid");

      const s1 = activePartners.filter((p) => normalizePartnerTierBucket(p.tier) === "sponsor_1");
      const s2 = activePartners.filter((p) => normalizePartnerTierBucket(p.tier) === "sponsor_2");
      const s3 = activePartners.filter((p) => normalizePartnerTierBucket(p.tier) === "sponsor_3");
      const pts = activePartners.filter((p) => normalizePartnerTierBucket(p.tier) === "partner");

      const setBucket = (el: HTMLElement | null, items: PartnerItem[], emptyText: string) => {
        if (!el) return;
        el.innerHTML = items.length > 0
          ? renderPartnerOrSponsorCards(items, lang)
          : `<div class="col-span-full bg-white border border-dashed border-slate-200 rounded-xl p-5 text-center text-xs text-slate-400">${escapeVacancyHtml(emptyText)}</div>`;
      };

      setBucket(s1Grid, s1, isAm ? "ምንም የ1ኛ ደረጃ ስፖንሰር የለም" : "No 1st level sponsors published yet.");
      setBucket(s2Grid, s2, isAm ? "ምንም የ2ኛ ደረጃ ስፖንሰር የለም" : "No 2nd level sponsors published yet.");
      setBucket(s3Grid, s3, isAm ? "ምንም የ3ኛ ደረጃ ስፖንሰር የለም" : "No 3rd level sponsors published yet.");
      setBucket(ptGrid, pts, isAm ? "ምንም አጋር አልተጨመረም" : "No strategic partners published yet.");
    }

    // 8. Hydrate FAQ page if customized by Admin
    if ((pathname === "/faq" || pathname === "/faqs") && localStorage.getItem("etef_faqs")) {
      const faqList = document.querySelector<HTMLElement>("#faq-accordion-list");
      const publishedFaqs = this.getFaqs().filter(f => f.status === "Published");
      if (faqList && publishedFaqs.length > 0) {
        faqList.innerHTML = publishedFaqs.map((f, idx) => {
          const question = isAm ? (f.questionAm || f.question) : f.question;
          const answer = isAm ? (f.answerAm || f.answer) : f.answer;
          const catSlug = normalizeFaqCategory(f.category);
          const rawCatAttr = String(f.category || "").toLowerCase().replace(/"/g, "&quot;");
          return `
          <div data-category="${catSlug}" data-raw-category="${rawCatAttr}" class="faq-item bg-white rounded-[3px] border border-slate-200/90 shadow-2xs overflow-hidden transition-all duration-200">
            <button type="button" class="faq-accordion-header w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition cursor-pointer border-none bg-transparent">
              <span class="text-xs sm:text-sm font-bold text-slate-900 leading-snug">${question}</span>
              <div class="faq-icon w-7 h-7 rounded-full ${idx === 0 ? "bg-blue-50 text-[#00158a]" : "bg-slate-100 text-slate-500"} flex items-center justify-center shrink-0 transition-transform duration-200">
                <i class="fa-solid ${idx === 0 ? "fa-chevron-up" : "fa-chevron-down"} text-xs"></i>
              </div>
            </button>
            <div class="faq-accordion-content ${idx === 0 ? "" : "hidden "}px-4 sm:px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
              ${answer}
            </div>
          </div>`;
        }).join("");
        window.dispatchEvent(new CustomEvent("etef:faq-hydrated"));
      }
    }

    // 9. Hydrate Services page if customized by Admin
    if ((pathname === "/services" || pathname === "/service") && localStorage.getItem("etef_services")) {
      const servicesGrid = document.querySelector<HTMLElement>("#core-services .grid");
      const publishedServices = this.getServices().filter(s => s.status === "Published");
      const imageMap: Record<string, string> = {
        "advocacy-lobby": "/images/advocacyh.webp",
        "industrial-relations": "/images/Collective Bargaining & Social Dialogue.webp",
        "global-linkages": "/images/Exhibitions & Experience Sharing.webp",
        "regulatory-reform": "/images/Policy Input & Law Enactment.jpg",
        "trainings": "/images/Professional Capacity Building.png",
        "sector-growth": "/images/Market Networking & Commercial Contracts.webp"
      };
      if (servicesGrid && publishedServices.length > 0) {
        servicesGrid.innerHTML = publishedServices.map(s => {
          const imgSrc = imageMap[s.id] || "/images/advocacyh.webp";
          const href = imageMap[s.id] ? `/services/${s.id}` : "/services#core-services";
          const title = isAm ? (s.titleAm || s.title) : s.title;
          const desc = isAm ? (s.descriptionAm || s.description) : s.description;
          return `
            <a href="${href}" class="etef-hover-card bg-white rounded-[3px] overflow-hidden border border-slate-200/80 shadow-xs flex flex-col group no-underline">
              <div class="h-36 sm:h-40 overflow-hidden bg-slate-100 relative">
                <img src="${imgSrc}" alt="${title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-xs rounded-[3px] px-2.5 py-1 text-[10px] font-bold text-[#00158a] shadow-xs">
                  <i class="fa-solid ${s.icon || "fa-briefcase"} mr-1"></i> ${s.category}
                </div>
              </div>
              <div class="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 class="text-base font-bold text-[#00158a] mb-1 group-hover:text-[#091f8e] transition">${title}</h3>
                  <p class="text-xs text-slate-500 font-medium leading-relaxed mb-3">${desc}</p>
                </div>
                <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#00158a]">
                  <span>${isAm ? "ዝርዝር ይመልከቱ" : "Learn More"}</span>
                  <i class="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                </div>
              </div>
            </a>
          `;
        }).join("");
      }
    }

    // 10. Hydrate Gallery page if customized by Admin
    if (pathname === "/gallery" && localStorage.getItem("etef_gallery")) {
      const galGrid = document.querySelector<HTMLElement>("#etef-gallery-grid");
      const publishedGal = this.getGallery().filter(g => g.status === "Published");
      if (galGrid && publishedGal.length > 0) {
        galGrid.innerHTML = publishedGal.map(g => `
          <div class="etef-hover-card bg-white rounded-[3px] overflow-hidden border border-slate-200/90 shadow-xs transition group">
            <div class="h-52 overflow-hidden bg-slate-100 relative">
              ${
                g.mediaType === "video"
                  ? `<video src="${g.mediaUrl}" controls muted playsinline class="w-full h-full object-cover"></video>`
                  : `<img src="${g.mediaUrl || "/images/news_conference.jpg"}" alt="${isAm ? g.titleAm : g.titleEng}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />`
              }
              <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-xs rounded-[3px] px-2.5 py-1 text-[10px] font-bold text-[#00158a] shadow-xs">
                ${g.category}
              </div>
            </div>
            <div class="p-5">
              <h3 class="text-sm font-bold text-slate-900 mb-1 group-hover:text-[#00158a] transition">
                ${isAm ? (g.titleAm || g.titleEng) : g.titleEng}
              </h3>
              <p class="text-xs text-slate-500 font-normal leading-relaxed">
                ${isAm ? (g.captionAm || g.captionEng) : g.captionEng}
              </p>
            </div>
          </div>
        `).join("");
      }
    }

    // 11. Hydrate Documents page custom additions if customized by Admin
    if ((pathname === "/documents" || pathname === "/document" || pathname === "/resources" || pathname === "/resource") && localStorage.getItem("etef_documents")) {
      const mount = document.querySelector<HTMLElement>("#latest-proclamation");
      const customDocs = this.getDocuments().filter(d => d.status === "Published");
      if (mount && customDocs.length > 0) {
        let existingCustom = document.getElementById("admin-custom-documents-list");
        if (!existingCustom) {
          existingCustom = document.createElement("div");
          existingCustom.id = "admin-custom-documents-list";
          existingCustom.className = "mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4";
          mount.appendChild(existingCustom);
        }
        existingCustom.innerHTML = customDocs.map(d => `
          <a href="/download-status?file=${encodeURIComponent(d.fileUrl)}&title=${encodeURIComponent(isAm ? (d.titleAm || d.titleEng) : d.titleEng)}&category=${encodeURIComponent(d.category)}&size=${encodeURIComponent(d.size)}&format=${encodeURIComponent(d.format)}" class="etef-hover-card bg-white border border-slate-200 rounded-[3px] p-4 flex items-center justify-between gap-3 no-underline">
            <div class="min-w-0">
              <span class="inline-block text-[10px] font-bold uppercase text-[#00158a] mb-0.5">${d.category} • ${d.format}</span>
              <h4 class="text-xs sm:text-sm font-bold text-slate-900 truncate">${isAm ? (d.titleAm || d.titleEng) : d.titleEng}</h4>
              <span class="text-[11px] text-slate-500">${d.size} • ${d.publishDate}</span>
            </div>
            <span class="px-3 py-1.5 rounded-[3px] bg-[#00158a] text-white text-xs font-bold shrink-0">
              ${isAm ? "አውርድ" : "Download"}
            </span>
          </a>
        `).join("");
      }
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("etef:public-hydrated"));
    }
  }
};

