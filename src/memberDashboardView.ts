import { setCurrentLang, type Lang } from "./i18n";
import { evaluatePasswordStrength } from "./adminProfileSecurity";
import { validateFormRules } from "./formValidation";
import { renderJoinApexModalHtml, openJoinApexModal, bindJoinApexWizardEvents } from "./joinApexWizard";
import { showFlashToast, openLeaveAuthConfirmModal, installAuthPageLeaveGuard, safeParseJson } from "./portalUi";
import type { MemberUser, MemberApplication } from "./memberPortal";

const esc = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c)
  );

type MemberTab = "overview" | "applications" | "documents" | "messages" | "services" | "profile" | "settings";

interface MemberNotification {
  id: string;
  title: string;
  titleAm: string;
  detail: string;
  detailAm: string;
  time: string;
  targetTab: MemberTab;
  unread: boolean;
}

interface MemberDocItem {
  id: string;
  title: string;
  titleAm: string;
  category: string;
  format: string;
  size: string;
  href: string;
}

interface MemberMessageItem {
  id: string;
  sender: string;
  subject: string;
  subjectAm: string;
  preview: string;
  previewAm: string;
  date: string;
  tag: string;
}

export async function renderFormalMemberDashboard(opts: {
  container: HTMLElement;
  token: string;
  user: MemberUser;
  isAm: boolean;
  apiBase: string;
  onUpdateUserSession: (token: string, user: MemberUser) => void;
  onSignOut: () => void;
  onClearSessionOnly?: () => void;
}) {
  const { container, isAm, apiBase, onUpdateUserSession, onSignOut, onClearSessionOnly } = opts;
  let activeToken = opts.token;
  let currentUser: MemberUser = { ...opts.user };
  let liveApp: MemberApplication | null = null;
  let liveServerNotifs: Array<{
    id: string;
    application_id?: string;
    category?: string;
    status_code?: string;
    title_en: string;
    title_am?: string;
    message_en: string;
    message_am?: string;
    is_read?: boolean;
    created_at?: string;
  }> = [];
  let queueStats = {
    applicationsAhead: 0,
    estimatedWait: "1-2 Business Days",
    estimatedWaitAm: "ከ1-2 የሥራ ቀናት",
    activeUsersOnline: 1,
    totalPendingApps: 0,
    approvedToday: 0,
  };
  let certId = `ETEF-CERT-${String(currentUser.id || "0001").replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase()}`;
  const requestedInitialTab = new URLSearchParams(window.location.search).get("tab") as MemberTab | null;
  let activeTab: MemberTab =
    requestedInitialTab && ["overview", "applications", "documents", "messages", "services", "profile", "settings"].includes(requestedInitialTab)
      ? requestedInitialTab
      : "overview";
  let searchQuery = "";

  const notifPrefKey = `etef_member_notif_prefs_${currentUser.id || "default"}`;
  const notifReadKey = `etef_member_notif_read_${currentUser.id || "default"}`;

  const loadPrefs = () => {
    try {
      const raw = localStorage.getItem(notifPrefKey);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return { appAlerts: true, circulars: true, smsReminders: false };
  };

  const getReadIds = (): Set<string> => {
    try {
      const raw = localStorage.getItem(notifReadKey);
      return new Set<string>(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  };

  const saveReadIds = (ids: Set<string>) => {
    try {
      localStorage.setItem(notifReadKey, JSON.stringify(Array.from(ids)));
    } catch {
      // ignore
    }
  };

  const getMemberDocs = (): MemberDocItem[] => [
    {
      id: "doc-const",
      title: "ETEF Constitution & Statutory Bylaws",
      titleAm: "የኢትራአፌ መተዳደሪያ ደንብና ሕገ-ደንብ",
      category: isAm ? "መመሪያ" : "Governance",
      format: "PDF",
      size: "1.8 MB",
      href: "/documents/ETEF_Constitution_Bylaws.pdf",
    },
    {
      id: "doc-form",
      title: "Commercial Transport Membership Registration Form (ቅጽ)",
      titleAm: "የትራንስፖርት ድርጅቶች የአባልነት መመዝገቢያ ቅጽ",
      category: isAm ? "ቅጽ" : "Registration",
      format: "DOCX",
      size: "480 KB",
      href: "/download-status?file=%2Fdownloads%2FETEF_Membership_Registration_Form.docx&filename=ETEF-Membership-Registration-Form.docx&title=ETEF%20Membership%20Registration%20Form&category=Registration&size=600%20KB&format=DOCX",
    },
    {
      id: "doc-safety",
      title: "Fleet Corridor Compliance & Preventative Safety Checklist",
      titleAm: "የተሽከርካሪ ደህንነትና የኮሪደር ቁጥጥር መመሪያ",
      category: isAm ? "ደህንነት" : "Operations",
      format: "PDF",
      size: "2.1 MB",
      href: "/documents",
    },
  ];

  const getBoardMessages = (): MemberMessageItem[] => [
    {
      id: "msg-1",
      sender: isAm ? "የኢትራአፌ ዋና ጽሕፈት ቤት" : "ETEF Secretariat Directorate",
      subject: "2026 Tripartite Labor Dialogue & Tariff Alignment Notice",
      subjectAm: "የ2026 የሶስትዮሽ የሥራ ውይይት እና የታሪፍ ማስተካከያ ማሳሰቢያ",
      preview:
        "Member associations are invited to submit corridor operating cost data prior to the Q4 Federal Ministry transport tariff review session.",
      previewAm:
        "አባል ማኅበራት ከፌዴራል ትራንስፖርት የታሪፍ ግምገማ በፊት የኮሪደር የሥራ ማስኬጃ ወጪ መረጃዎችን እንዲያቀርቡ ተጋብዘዋል።",
      date: "Dec 04, 2026",
      tag: isAm ? "ይፋዊ ማስታወቂያ" : "Official Circular",
    },
    {
      id: "msg-2",
      sender: isAm ? "የሕግና ጥብቅና ዳይሬክቶሬት" : "Legal & Advocacy Directorate",
      subject: "Corridor Customs Checkpoint Legal Advisory Desk Open",
      subjectAm: "የኮሪደር ጉምሩክ ኬላ የሕግ ድጋፍ አገልግሎት ክፍት ነው",
      preview:
        "Employers encountering unscheduled weighbridge or transit permit disputes along Modjo–Galafi may escalate directly via +251 980724573.",
      previewAm:
        "በሞጆ–ገላፊ መስመር ላይ የመጋዘን ወይም የትራንዚት ፈቃድ ችግር የሚያጋጥማቸው አሠሪዎች በ +251 980724573 በቀጥታ ማመልከት ይችላሉ።",
      date: "Nov 28, 2026",
      tag: isAm ? "የሕግ ድጋፍ" : "Legal Desk",
    },
    {
      id: "msg-3",
      sender: isAm ? "የአባልነት ኮሚቴ" : "Membership Review Board",
      subject: "Digital Document Verification & Certificate Issuance",
      subjectAm: "ዲጂታል የሰነድ ማረጋገጫና የአባልነት የምሥክር ወረቀት አሰጣጥ",
      preview:
        "Keep your commercial business license, TIN certificate, and fleet roster current in your online account for expedited annual renewal.",
      previewAm:
        "ዓመታዊ እድሳት በፍጥነት እንዲከናወን የንግድ ፈቃድዎን፣ የTIN ሰነድዎንና የተሽከርካሪ ዝርዝርዎን ወቅታዊ ያድርጉ።",
      date: "Nov 19, 2026",
      tag: isAm ? "አባልነት" : "Membership",
    },
  ];

  const buildNotifications = (): MemberNotification[] => {
    const readIds = getReadIds();
    const list: MemberNotification[] = [
      {
        id: "n-welcome",
        title: "Member Online Portal Active",
        titleAm: "የአባላት የመስመር ላይ ፖርታል ተከፍቷል",
        detail: `Account verified for ${currentUser.organizationName || currentUser.fullName}.`,
        detailAm: `መለያዎ ለ${currentUser.organizationName || currentUser.fullName} በትክክል ተረጋግጧል።`,
        time: isAm ? "ዛሬ" : "Today",
        targetTab: "overview",
        unread: !readIds.has("n-welcome"),
      },
      {
        id: "n-circular",
        title: "New Secretariat Circular Published",
        titleAm: "አዲስ የጽሕፈት ቤት ማስታወቂያ ወጥቷል",
        detail: "2026 Tripartite Labor Dialogue submissions are open.",
        detailAm: "የ2026 የሶስትዮሽ ውይይት ግብአት መሰብሰብ ተጀምሯል።",
        time: "Dec 04",
        targetTab: "messages",
        unread: !readIds.has("n-circular"),
      },
      {
        id: "n-docs",
        title: "Official Bylaws & Form Available",
        titleAm: "ሕገ-ደንብና የምዝገባ ቅጽ ዝግጁ ናቸው",
        detail: "Download ETEF Constitution PDF & Registration Form.",
        detailAm: "የኢትራአፌ ሕገ-ደንብና የአባልነት ቅጽ ማውረድ ይችላሉ።",
        time: "Nov 19",
        targetTab: "documents",
        unread: !readIds.has("n-docs"),
      },
    ];

    if (liveServerNotifs.length > 0) {
      for (let i = liveServerNotifs.length - 1; i >= 0; i--) {
        const sn = liveServerNotifs[i];
        list.unshift({
          id: String(sn.id),
          title: sn.title_en,
          titleAm: sn.title_am || sn.title_en,
          detail: sn.message_en,
          detailAm: sn.message_am || sn.message_en,
          time: sn.created_at ? new Date(sn.created_at).toLocaleDateString() : (isAm ? "ቀጥታ" : "Live"),
          targetTab: "applications",
          unread: !sn.is_read && !readIds.has(String(sn.id)),
        });
      }
    } else if (liveApp) {
      const nAppId = `n-app-${liveApp.status}`;
      list.unshift({
        id: nAppId,
        title: `Application ${liveApp.reference || ""}: ${liveApp.status}`,
        titleAm: `ማመልከቻ ${liveApp.reference || ""}፦ ${liveApp.status}`,
        detail:
          liveApp.status === "REVISION" && liveApp.review_note
            ? liveApp.review_note
            : `Organization: ${liveApp.organization_name || currentUser.organizationName}`,
        detailAm:
          liveApp.status === "REVISION" && liveApp.review_note
            ? liveApp.review_note
            : `ድርጅት፦ ${liveApp.organization_name || currentUser.organizationName}`,
        time: isAm ? "ቀጥታ" : "Live",
        targetTab: "applications",
        unread: !readIds.has(nAppId),
      });
    }
    return list;
  };

  // Remove public navbar, breadcrumb, and footer when the Member Online Portal is active
  document.documentElement.classList.add("etef-member-portal");
  document.body.classList.add("etef-member-portal");
  (window as any).__etefDestroyLenis?.();
  document.documentElement.style.scrollBehavior = "auto";
  const pageContentRoot = document.getElementById("page-content");
  const authMain = container.closest("main");
  if (pageContentRoot && authMain) {
    Array.from(pageContentRoot.children).forEach((child) => {
      if (child !== authMain) child.remove();
    });
    authMain.className = "figma-auth font-sans bg-[#f8fafc] min-h-dvh p-0";
  }
  container.className = "w-full min-h-dvh";

  container.innerHTML = `
    <div id="etef-member-portal-shell" class="bg-[#f8fafc] flex items-start min-h-dvh w-full relative">
      <!-- Mobile Backdrop -->
      <div id="member-mobile-backdrop" class="fixed inset-0 bg-slate-900/50 z-40 hidden md:hidden backdrop-blur-xs"></div>

      <!-- Formal Sticky Side Menu (Persistent Icon-Only Rail on Mobile, Expandable via Hamburger) -->
      <aside id="member-sidebar" data-lenis-prevent class="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 select-none">
        <!-- Brand Header -->
        <div class="member-brand-header h-14 px-4 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70 shrink-0">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="/images/etef_logo_round.png" alt="ETEF" class="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0" />
            <div class="member-brand-text min-w-0">
              <div class="font-bold text-xs text-[#00158a] truncate">${isAm ? "የአባላት ፖርታል" : "Member Account"}</div>
              <div class="text-[10px] font-semibold text-slate-500 truncate">ETEF Digital Desk</div>
            </div>
          </div>
          <button type="button" id="member-mobile-close" class="member-footer-meta md:hidden text-slate-500 hover:text-slate-800 p-1 bg-transparent border-0 cursor-pointer" aria-label="Collapse menu">
            <i class="fa-solid fa-xmark text-sm"></i>
          </button>
        </div>

        <!-- Grouped Side Menu -->
        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2.5 space-y-4">
          <div>
            <span class="member-nav-group-title px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
              ${isAm ? "ዋና ክፍል" : "Workspace"}
            </span>
            <nav class="space-y-1 text-xs font-medium">
              <button type="button" data-mtab="overview" title="${isAm ? "ዳሽቦርድ" : "Overview"}" class="mnav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-left cursor-pointer transition-colors">
                <span class="flex items-center gap-2.5"><i class="fa-solid fa-gauge-high w-4 text-center text-xs shrink-0"></i><span class="member-nav-label">${isAm ? "ዳሽቦርድ" : "Overview"}</span></span>
              </button>
              <button type="button" data-mtab="applications" title="${isAm ? "ማመልከቻዎቼ" : "Applications"}" class="mnav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-left cursor-pointer transition-colors">
                <span class="flex items-center gap-2.5"><i class="fa-solid fa-file-signature w-4 text-center text-xs shrink-0"></i><span class="member-nav-label">${isAm ? "ማመልከቻዎቼ" : "Applications"}</span></span>
                <span id="mnav-app-badge" class="member-nav-badge px-1.5 py-0.5 text-[9.5px] font-bold rounded-[3px] bg-slate-100 text-slate-600">—</span>
              </button>
              <button type="button" data-mtab="documents" title="${isAm ? "ሰነዶች እና የምሥክር ወረቀት" : "My Documents"}" class="mnav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-left cursor-pointer transition-colors">
                <span class="flex items-center gap-2.5"><i class="fa-solid fa-folder-open w-4 text-center text-xs shrink-0"></i><span class="member-nav-label">${isAm ? "ሰነዶች እና የምሥክር ወረቀት" : "My Documents"}</span></span>
              </button>
              <button type="button" data-mtab="messages" title="${isAm ? "የቦርድ መልእክቶች" : "Board Messages"}" class="mnav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-left cursor-pointer transition-colors">
                <span class="flex items-center gap-2.5"><i class="fa-solid fa-envelope-open-text w-4 text-center text-xs shrink-0"></i><span class="member-nav-label">${isAm ? "የቦርድ መልእክቶች" : "Board Messages"}</span></span>
                <span class="member-nav-badge px-1.5 py-0.5 text-[9.5px] font-bold rounded-[3px] bg-blue-50 text-[#00158a]">3</span>
              </button>
              <button type="button" data-mtab="services" title="${isAm ? "የአባላት አገልግሎት" : "Member Services"}" class="mnav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-left cursor-pointer transition-colors">
                <span class="flex items-center gap-2.5"><i class="fa-solid fa-scale-balanced w-4 text-center text-xs shrink-0"></i><span class="member-nav-label">${isAm ? "የአባላት አገልግሎት" : "Member Services"}</span></span>
              </button>
            </nav>
          </div>

          <div>
            <span class="member-nav-group-title px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1.5">
              ${isAm ? "መለያ እና ቅንብሮች" : "Account"}
            </span>
            <nav class="space-y-1 text-xs font-medium">
              <button type="button" data-mtab="profile" title="${isAm ? "የግል እና የድርጅት መረጃ" : "Profile Details"}" class="mnav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-left cursor-pointer transition-colors">
                <span class="flex items-center gap-2.5"><i class="fa-regular fa-id-badge w-4 text-center text-xs shrink-0"></i><span class="member-nav-label">${isAm ? "የግል እና የድርጅት መረጃ" : "Profile Details"}</span></span>
              </button>
              <button type="button" data-mtab="settings" title="${isAm ? "የመለያ ቅንብሮች እና ደህንነት" : "Account Settings"}" class="mnav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-left cursor-pointer transition-colors">
                <span class="flex items-center gap-2.5"><i class="fa-solid fa-sliders w-4 text-center text-xs shrink-0"></i><span class="member-nav-label">${isAm ? "የመለያ ቅንብሮች እና ደህንነት" : "Account Settings"}</span></span>
              </button>
            </nav>
          </div>
        </div>

        <!-- Bottom Identity + Sign Out -->
        <div class="p-2.5 border-t border-slate-200 bg-slate-50/80 shrink-0 space-y-2">
          <div class="member-footer-row flex items-center gap-2.5 px-1">
            <div id="member-sidebar-avatar" class="w-8 h-8 rounded-full bg-[#00158a] text-white flex items-center justify-center text-xs font-bold shrink-0">MB</div>
            <div class="member-footer-meta min-w-0 flex-1">
              <div id="member-sidebar-name" class="text-xs font-bold text-slate-900 truncate">${esc(currentUser.fullName)}</div>
              <div id="member-sidebar-org" class="text-[10px] text-slate-500 truncate">${esc(currentUser.organizationName || currentUser.email)}</div>
            </div>
          </div>
          <a href="/" data-auth-leave-link="1" data-leave-label="${isAm ? "ዋና ድረ-ገጽ" : "Public Website"}" title="${isAm ? "ዋና ድረ-ገጽ" : "Public Website"}" class="member-footer-row flex items-center justify-between w-full px-3 py-1.5 rounded-[3px] border border-slate-200 bg-white hover:border-[#00158a] text-slate-700 hover:text-[#00158a] text-[11px] font-bold no-underline transition-colors">
            <span class="flex items-center gap-2"><i class="fa-solid fa-globe text-[11px] shrink-0"></i><span class="member-footer-meta">${isAm ? "ዋና ድረ-ገጽ" : "Public Website"}</span></span>
            <i class="member-footer-meta fa-solid fa-arrow-up-right-from-square text-[9px]"></i>
          </a>
          <button type="button" id="member-signout-btn" title="${isAm ? "በጥንቃቄ ውጣ" : "Secure Sign Out"}" class="member-footer-row w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[3px] border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors cursor-pointer">
            <i class="fa-solid fa-right-from-bracket text-[11px] shrink-0"></i>
            <span class="member-footer-meta">${isAm ? "በጥንቃቄ ውጣ" : "Secure Sign Out"}</span>
          </button>
        </div>
      </aside>

      <!-- Main Right Workspace -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- Top Member Utility Bar: Sticky Top Header with Hamburger, Search, Language, Notifications, Profile Dropdown -->
        <header id="member-topbar" class="h-14 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 shrink-0 sticky top-0 left-0 z-30">
          <div class="flex items-center gap-2.5 min-w-0">
            <button type="button" id="member-hamburger-btn" class="inline-flex items-center justify-center w-8 h-8 rounded-[3px] border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-[#00158a] transition-colors cursor-pointer shrink-0" title="${isAm ? "ምናሌውን ክፈት / ዝጋ" : "Expand / Collapse Sidebar"}" aria-label="Expand or collapse sidebar">
              <i class="fa-solid fa-bars text-xs"></i>
            </button>
            <h2 id="member-topbar-title" class="text-sm sm:text-base font-bold text-slate-900 truncate">
              ${isAm ? "የአባላት ዳሽቦርድ" : "Member Overview"}
            </h2>
          </div>

          <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <!-- Search Functionality -->
            <div class="relative w-28 sm:w-52 md:w-60">
              <input type="search" id="member-portal-search" placeholder="${isAm ? "ፈልግ..." : "Search portal..."}" class="w-full pl-7 sm:pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] focus:bg-white" />
              <i class="fa-solid fa-magnifying-glass absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[11px]"></i>
            </div>

            <!-- Language Switcher -->
            <select id="member-lang-select" aria-label="Language" class="px-1.5 sm:px-2 py-1.5 text-[11px] font-bold border border-slate-200 rounded-[3px] bg-white hover:border-[#00158a] text-slate-700 cursor-pointer outline-none">
              <option value="ENG" ${!isAm ? "selected" : ""}>ENG</option>
              <option value="አማ" ${isAm ? "selected" : ""}>አማ</option>
            </select>

            <!-- Notification Center -->
            <div class="relative">
              <button type="button" id="member-notif-btn" class="relative w-8 h-8 rounded-[3px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#00158a] flex items-center justify-center cursor-pointer" title="${isAm ? "ማሳወቂያዎች" : "Notifications"}">
                <i class="fa-regular fa-bell text-xs"></i>
                <span id="member-notif-badge" class="hidden absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">0</span>
              </button>
              <div id="member-notif-dropdown" class="hidden absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-slate-200 rounded-[3px] shadow-xl z-50 overflow-hidden">
                <div class="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                  <span class="text-xs font-bold text-slate-900">${isAm ? "የማሳወቂያ ማዕከል" : "Notification Center"}</span>
                  <button type="button" id="member-notif-mark-all" class="text-[10px] font-bold text-[#00158a] hover:underline bg-transparent border-0 p-0 cursor-pointer">
                    ${isAm ? "ሁሉንም እንደተነበበ ምልክት አድርግ" : "Mark all read"}
                  </button>
                </div>
                <div id="member-notif-list" class="max-h-72 overflow-y-auto divide-y divide-slate-100"></div>
              </div>
            </div>

            <!-- Top Profile Dropdown -->
            <div class="relative">
              <button type="button" id="member-profile-btn" class="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-[3px] border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer">
                <span id="member-topbar-avatar" class="w-6 h-6 rounded-full bg-[#00158a] text-white text-[10px] font-bold flex items-center justify-center shrink-0">MB</span>
                <span id="member-topbar-name" class="hidden sm:inline text-xs font-bold text-slate-800 max-w-[110px] truncate">${esc(currentUser.fullName)}</span>
                <i class="fa-solid fa-chevron-down text-[9px] text-slate-400"></i>
              </button>
              <div id="member-profile-dropdown" class="hidden absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-[3px] shadow-xl z-50 overflow-hidden">
                <div class="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50">
                  <div id="member-dd-name" class="text-xs font-bold text-slate-900 truncate">${esc(currentUser.fullName)}</div>
                  <div id="member-dd-email" class="text-[10px] text-slate-500 truncate">${esc(currentUser.email)}</div>
                </div>
                <div class="p-1.5 space-y-0.5 text-xs">
                  <button type="button" data-quick-tab="profile" class="w-full flex items-center gap-2 px-2.5 py-2 rounded-[3px] font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#00158a] text-left cursor-pointer">
                    <i class="fa-regular fa-id-badge w-4 text-center text-[11px]"></i>
                    <span>${isAm ? "መገለጫ" : "Profile Details"}</span>
                  </button>
                  <button type="button" data-quick-tab="settings" class="w-full flex items-center gap-2 px-2.5 py-2 rounded-[3px] font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#00158a] text-left cursor-pointer">
                    <i class="fa-solid fa-sliders w-4 text-center text-[11px]"></i>
                    <span>${isAm ? "የመለያ ቅንብሮች" : "Account Settings"}</span>
                  </button>
                  <button type="button" id="member-dd-signout" class="w-full flex items-center gap-2 px-2.5 py-2 rounded-[3px] font-semibold text-rose-600 hover:bg-rose-50 text-left cursor-pointer">
                    <i class="fa-solid fa-right-from-bracket w-4 text-center text-[11px]"></i>
                    <span>${isAm ? "ውጣ" : "Secure Sign Out"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <!-- Dynamic Workspace -->
        <div id="member-workspace" class="flex-1 p-3.5 sm:p-6 space-y-5"></div>
      </div>
    </div>

    ${renderJoinApexModalHtml()}
  `;

  bindJoinApexWizardEvents();

  const workspace = container.querySelector<HTMLElement>("#member-workspace")!;
  const sidebar = container.querySelector<HTMLElement>("#member-sidebar")!;
  const backdrop = container.querySelector<HTMLElement>("#member-mobile-backdrop")!;
  const notifDropdown = container.querySelector<HTMLElement>("#member-notif-dropdown")!;
  const profileDropdown = container.querySelector<HTMLElement>("#member-profile-dropdown")!;
  const topTitle = container.querySelector<HTMLElement>("#member-topbar-title")!;

  const syncChrome = () => {
    const initials =
      (currentUser.fullName || currentUser.organizationName || "MB")
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "MB";

    const setText = (sel: string, txt: string) => {
      const el = container.querySelector<HTMLElement>(sel);
      if (el) el.textContent = txt;
    };
    setText("#member-sidebar-avatar", initials);
    setText("#member-topbar-avatar", initials);
    setText("#member-sidebar-name", currentUser.fullName);
    setText("#member-sidebar-org", currentUser.organizationName || currentUser.email);
    setText("#member-topbar-name", currentUser.fullName);
    setText("#member-dd-name", currentUser.fullName);
    setText("#member-dd-email", currentUser.email);

    const appBadge = container.querySelector<HTMLElement>("#mnav-app-badge");
    if (appBadge) {
      appBadge.textContent = liveApp ? String(liveApp.status || "PENDING") : "0";
    }
  };

  const renderNotifs = () => {
    const notifs = buildNotifications();
    const unread = notifs.filter((n) => n.unread).length;
    const badge = container.querySelector<HTMLElement>("#member-notif-badge");
    const listEl = container.querySelector<HTMLElement>("#member-notif-list");
    if (badge) {
      badge.textContent = String(unread);
      badge.classList.toggle("hidden", unread === 0);
    }
    if (listEl) {
      listEl.innerHTML = notifs
        .map(
          (n) => `
        <button type="button" data-notif-id="${esc(n.id)}" data-notif-tab="${n.targetTab}" class="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 transition-colors flex items-start gap-2.5 cursor-pointer bg-white border-0">
          <span class="w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.unread ? "bg-[#00158a]" : "bg-slate-200"}"></span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-900 truncate">${esc(isAm ? n.titleAm : n.title)}</span>
              <span class="text-[10px] text-slate-400 shrink-0">${esc(n.time)}</span>
            </div>
            <p class="text-[11px] text-slate-600 line-clamp-2 mt-0.5">${esc(isAm ? n.detailAm : n.detail)}</p>
          </div>
        </button>`
        )
        .join("");

      listEl.querySelectorAll<HTMLButtonElement>("[data-notif-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.notifId || "";
          const readIds = getReadIds();
          readIds.add(id);
          saveReadIds(readIds);
          if (/^[0-9a-f-]{36}$/i.test(id)) {
            const match = liveServerNotifs.find((n) => String(n.id) === id);
            if (match) match.is_read = true;
            void fetch(`${apiBase}/notifications/read`, {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: `Bearer ${activeToken}` },
              body: JSON.stringify({ id }),
            }).catch(() => {});
          }
          notifDropdown.classList.add("hidden");
          renderNotifs();
          switchTab((btn.dataset.notifTab as MemberTab) || "overview");
        });
      });
    }
  };

  const statusMeta = (statusRaw?: string) => {
    const key = String(statusRaw || "NONE").toUpperCase();
    const map: Record<string, { en: string; am: string; cls: string }> = {
      PENDING: { en: "Pending Review", am: "ግምገማ በመጠባበቅ ላይ", cls: "bg-amber-50 text-amber-800 border-amber-200" },
      REVIEW: { en: "Under Review", am: "በግምገማ ላይ", cls: "bg-blue-50 text-[#00158a] border-blue-200" },
      REVISION: { en: "Revision Requested", am: "ማሻሻያ ተጠይቋል", cls: "bg-orange-50 text-orange-800 border-orange-200" },
      APPROVED: { en: "Approved Member", am: "የጸደቀ አባል", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
      REJECTED: { en: "Declined", am: "ተቀባይነት አላገኘም", cls: "bg-rose-50 text-rose-800 border-rose-200" },
      NONE: { en: "Not Submitted", am: "ገና አልቀረበም", cls: "bg-slate-100 text-slate-600 border-slate-200" },
    };
    return map[key] || map.PENDING;
  };

  const renderSearchPanel = (queryStr: string) => {
    const q = queryStr.trim().toLowerCase();
    const docs = getMemberDocs().filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.titleAm.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );
    const msgs = getBoardMessages().filter(
      (m) =>
        m.subject.toLowerCase().includes(q) ||
        m.subjectAm.toLowerCase().includes(q) ||
        m.preview.toLowerCase().includes(q)
    );
    const notifs = buildNotifications().filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.detail.toLowerCase().includes(q) ||
        n.titleAm.toLowerCase().includes(q)
    );

    topTitle.textContent = isAm ? `ፍለጋ፦ "${queryStr}"` : `Search Results: "${queryStr}"`;
    workspace.innerHTML = `
      <div class="space-y-4">
        <div class="bg-white border border-slate-200 rounded-[3px] p-4 flex items-center justify-between">
          <div class="text-xs text-slate-600">
            ${isAm ? `ውጤቶች ለ` : `Showing matches for`} <strong class="text-slate-900">"${esc(queryStr)}"</strong>
            (${docs.length + msgs.length + notifs.length})
          </div>
          <button type="button" id="member-clear-search-btn" class="px-3 py-1.5 rounded-[3px] border border-slate-300 text-xs font-bold text-slate-700 hover:border-[#00158a] cursor-pointer bg-white">
            ${isAm ? "ፍለጋን አጽዳ" : "Clear Search"}
          </button>
        </div>

        ${
          docs.length + msgs.length + notifs.length === 0
            ? `<div class="bg-white border border-slate-200 rounded-[3px] p-8 text-center text-xs text-slate-500">${isAm ? "ምንም ተዛማጅ ውጤት አልተገኘም።" : "No documents, messages, or notifications matched your search."}</div>`
            : `
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 space-y-2.5">
              <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-500">${isAm ? "ሰነዶች" : "Matching Documents"} (${docs.length})</h4>
              ${
                docs.length
                  ? docs
                      .map(
                        (d) => `
                  <a href="${esc(d.href)}" class="flex items-center justify-between p-2.5 border border-slate-200 rounded-[3px] hover:border-[#00158a] text-xs no-underline text-slate-800">
                    <span class="font-bold truncate">${esc(isAm ? d.titleAm : d.title)}</span>
                    <span class="text-[10px] font-bold text-[#00158a] shrink-0">${esc(d.format)}</span>
                  </a>`
                      )
                      .join("")
                  : `<p class="text-xs text-slate-400">${isAm ? "ምንም ሰነድ የለም" : "None"}</p>`
              }
            </div>
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 space-y-2.5">
              <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-500">${isAm ? "የቦርድ መልእክቶች" : "Matching Messages"} (${msgs.length})</h4>
              ${
                msgs.length
                  ? msgs
                      .map(
                        (m) => `
                  <button type="button" data-jump-tab="messages" class="w-full text-left p-2.5 border border-slate-200 rounded-[3px] hover:border-[#00158a] bg-white cursor-pointer">
                    <div class="text-xs font-bold text-slate-900">${esc(isAm ? m.subjectAm : m.subject)}</div>
                    <div class="text-[11px] text-slate-500 truncate mt-0.5">${esc(isAm ? m.previewAm : m.preview)}</div>
                  </button>`
                      )
                      .join("")
                  : `<p class="text-xs text-slate-400">${isAm ? "ምንም መልእክት የለም" : "None"}</p>`
              }
            </div>
          </div>`
        }
      </div>
    `;

    workspace.querySelector("#member-clear-search-btn")?.addEventListener("click", () => {
      const searchInput = container.querySelector<HTMLInputElement>("#member-portal-search");
      if (searchInput) searchInput.value = "";
      searchQuery = "";
      switchTab(activeTab);
    });
    workspace.querySelectorAll<HTMLElement>("[data-jump-tab]").forEach((el) => {
      el.addEventListener("click", () => {
        const searchInput = container.querySelector<HTMLInputElement>("#member-portal-search");
        if (searchInput) searchInput.value = "";
        searchQuery = "";
        switchTab((el.dataset.jumpTab as MemberTab) || "overview");
      });
    });
  };

  const renderWorkspaceTab = () => {
    if (searchQuery.trim().length > 0) {
      renderSearchPanel(searchQuery);
      return;
    }

    const meta = statusMeta(liveApp?.status);
    const docs = getMemberDocs();
    const msgs = getBoardMessages();
    const unreadCount = buildNotifications().filter((n) => n.unread).length;

    if (activeTab === "overview") {
      topTitle.textContent = isAm ? "የአባላት ዳሽቦርድ" : "Member Overview";
      const submittedDate = liveApp?.submitted_at
        ? new Date(liveApp.submitted_at).toLocaleDateString(isAm ? "am-ET" : "en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })
        : "—";

      workspace.innerHTML = `
        <!-- Top Formal Organization Banner -->
        <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-[3px] bg-[#eef5fd] text-[#00158a] text-[10px] font-extrabold uppercase tracking-wider">${esc(certId)}</span>
              <span class="inline-block px-2 py-0.5 rounded-[3px] border text-[10px] font-bold ${meta.cls}">${esc(isAm ? meta.am : meta.en)}</span>
            </div>
            <h1 class="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
              ${isAm ? `እንኳን ደህና መጡ፣ ${esc(currentUser.fullName)}` : `Welcome, ${esc(currentUser.fullName)}`}
            </h1>
            <p class="text-xs text-slate-500">
              ${isAm
                ? `ድርጅት፦ ${esc(currentUser.organizationName || "የትራንስፖርት አሠሪ")} • የኢትራአፌ የመስመር ላይ አባላት አገልግሎት`
                : `Organization: ${esc(currentUser.organizationName || "Transport Employer Sector")} • Official ETEF Online Member Desk`}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            ${
              liveApp && ["PENDING", "REVISION", "REJECTED"].includes(String(liveApp.status || "").toUpperCase())
                ? `<button type="button" id="dash-edit-app-btn" class="px-4 py-2 bg-[#00158a] hover:bg-[#00116e] text-white font-bold rounded-[3px] text-xs cursor-pointer flex items-center gap-1.5">
                    <i class="fa-solid fa-pencil text-[11px]"></i>
                    <span>${isAm ? "ማመልከቻ አስተካክል" : "Edit Application"}</span>
                  </button>`
                : !liveApp
                ? `<button type="button" id="dash-join-now-btn" class="px-4 py-2 bg-[#00158a] hover:bg-[#00116e] text-white font-bold rounded-[3px] text-xs cursor-pointer flex items-center gap-1.5">
                    <i class="fa-solid fa-file-circle-plus text-[11px]"></i>
                    <span>${isAm ? "የአባልነት ማመልከቻ ጀምር" : "Start Membership Application"}</span>
                  </button>`
                : `<button type="button" data-jump="applications" class="px-4 py-2 bg-[#00158a] hover:bg-[#00116e] text-white font-bold rounded-[3px] text-xs cursor-pointer flex items-center gap-1.5">
                    <i class="fa-solid fa-file-lines text-[11px]"></i>
                    <span>${isAm ? "ማመልከቻውን ይመልከቱ" : "View Application"}</span>
                  </button>`
            }
            <button type="button" data-jump="profile" class="px-3.5 py-2 border border-slate-300 hover:border-[#00158a] bg-white text-slate-700 hover:text-[#00158a] font-bold rounded-[3px] text-xs cursor-pointer">
              ${isAm ? "መገለጫ አስተካክል" : "Edit Profile"}
            </button>
          </div>
        </div>

        <!-- 4 Compact KPI Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="bg-white border border-slate-200 rounded-[3px] p-3.5 cursor-pointer hover:border-[#00158a]" data-jump="applications">
            <div class="text-[10.5px] font-bold text-slate-500 uppercase">${isAm ? "የማመልከቻ ሁኔታ" : "Application Status"}</div>
            <div class="text-sm sm:text-base font-extrabold text-slate-900 mt-1 truncate">${esc(isAm ? meta.am : meta.en)}</div>
            <div class="text-[10.5px] text-[#00158a] font-semibold mt-1">${esc(liveApp?.reference || (isAm ? "ገና አልተላከም" : "No filing yet"))}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-[3px] p-3.5 cursor-pointer hover:border-[#00158a]" data-jump="documents">
            <div class="text-[10.5px] font-bold text-slate-500 uppercase">${isAm ? "ይፋዊ ሰነዶች" : "Available Documents"}</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${docs.length}</div>
            <div class="text-[10.5px] text-[#00158a] font-semibold mt-1">${isAm ? "ለማውረድ ዝግጁ" : "Bylaws & Forms"}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-[3px] p-3.5 cursor-pointer hover:border-[#00158a]" data-jump="messages">
            <div class="text-[10.5px] font-bold text-slate-500 uppercase">${isAm ? "የቦርድ መልእክቶች" : "Board Circulars"}</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${msgs.length}</div>
            <div class="text-[10.5px] text-[#00158a] font-semibold mt-1">${isAm ? "አዲስ መመሪያዎች" : "Secretariat Updates"}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-[3px] p-3.5 cursor-pointer hover:border-[#00158a]" data-jump="settings">
            <div class="text-[10.5px] font-bold text-slate-500 uppercase">${isAm ? "ያልተነበቡ ማሳወቂያዎች" : "Unread Alerts"}</div>
            <div class="text-xl font-extrabold text-slate-900 mt-1">${unreadCount}</div>
            <div class="text-[10.5px] text-[#00158a] font-semibold mt-1">${isAm ? "የመለያ ቅንብር" : "Account & Security"}</div>
          </div>
        </div>

        <!-- Two Column Queue + Details -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div class="lg:col-span-7 space-y-4">
            <!-- Retained Live Application Queue Card -->
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <h3 class="text-sm font-bold text-slate-900">${isAm ? "የቀጥታ ማመልከቻ ቅደም ተከተል" : "Live Application Queue"}</h3>
                  <p class="text-[11px] text-slate-500">${isAm ? "የኢትራአፌ ገምጋሚ ቦርድ የቀጥታ ሁኔታ።" : "Real-Time Status Of The ETEF Review Board."}</p>
                </div>
                <button type="button" data-jump="applications" class="text-xs font-bold text-[#00158a] hover:underline bg-transparent border-0 p-0 cursor-pointer">
                  ${isAm ? "ዝርዝር ይመልከቱ" : "Full Details"}
                </button>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-stretch">
                <!-- Left Highlight Box: Applications Ahead + Estimated Wait + Application Status -->
                <div class="sm:col-span-5 bg-[#eef5fd] border border-blue-200 rounded-[3px] p-4 flex flex-col items-center justify-center text-center">
                  <span class="text-[10.5px] font-bold uppercase tracking-wider text-[#00158a]">
                    ${isAm ? "ከእርስዎ በፊት ያሉ ማመልከቻዎች" : "APPLICATIONS AHEAD OF YOU"}
                  </span>
                  <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 my-1.5 leading-none">
                    ${queueStats.applicationsAhead}
                  </div>
                  <div class="text-[11px] font-bold text-[#00158a]">
                    ${isAm ? "ግምታዊ ጥበቃ፦" : "Estimated Wait:"} ${esc(isAm ? queueStats.estimatedWaitAm : queueStats.estimatedWait)}
                  </div>
                  <span class="mt-2 inline-block px-2 py-0.5 rounded-[3px] border text-[10px] font-bold ${meta.cls}">
                    ${isAm ? "ሁኔታ፦" : "Status:"} ${esc(isAm ? meta.am : meta.en)}
                  </span>
                </div>

                <!-- Right Live Board Counters -->
                <div class="sm:col-span-7 flex flex-col justify-between gap-2.5">
                  <div class="border border-slate-200 rounded-[3px] px-4 py-3 bg-white flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-700">${isAm ? "ቀጥታ ተጠቃሚዎች" : "Active Users Online"}</span>
                    <strong class="text-sm font-extrabold text-slate-900">${queueStats.activeUsersOnline}</strong>
                  </div>
                  <div class="border border-slate-200 rounded-[3px] px-4 py-3 bg-white flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-700">${isAm ? "በሂደት ላይ ያሉ ማመልከቻዎች" : "Total Pending Apps"}</span>
                    <strong class="text-sm font-extrabold text-slate-900">${queueStats.totalPendingApps}</strong>
                  </div>
                  <div class="border border-slate-200 rounded-[3px] px-4 py-3 bg-white flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-700">${isAm ? "ዛሬ የጸደቁ" : "Approved Today"}</span>
                    <strong class="text-sm font-extrabold text-slate-900">${queueStats.approvedToday}</strong>
                  </div>
                </div>
              </div>

              ${
                liveApp
                  ? `
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-[3px] p-3 text-xs">
                  <div>
                    <div class="text-[10px] font-bold uppercase text-slate-500">${isAm ? "ማጣቀሻ ቁጥር" : "Reference ID"}</div>
                    <div class="font-bold text-slate-900 mt-0.5">${esc(liveApp.reference || "—")}</div>
                  </div>
                  <div>
                    <div class="text-[10px] font-bold uppercase text-slate-500">${isAm ? "የቀረበበት ቀን" : "Submitted Date"}</div>
                    <div class="font-semibold text-slate-900 mt-0.5">${esc(submittedDate)}</div>
                  </div>
                  <div>
                    <div class="text-[10px] font-bold uppercase text-slate-500">${isAm ? "ሁኔታ" : "Review Status"}</div>
                    <div class="mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span class="inline-block px-2 py-0.5 rounded-[3px] border text-[10px] font-bold ${meta.cls}">${esc(isAm ? meta.am : meta.en)}</span>
                      ${
                        ["PENDING", "REVISION", "REJECTED"].includes(String(liveApp.status || "").toUpperCase())
                          ? `<button type="button" id="dash-queue-edit-pencil" title="${isAm ? "ማመልከቻውን አስተካክል" : "Edit Application"}" aria-label="${isAm ? "ማመልከቻውን አስተካክል" : "Edit Application"}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] border border-blue-200 bg-white hover:bg-blue-50 text-[#00158a] text-[10px] font-bold cursor-pointer transition">
                              <i class="fa-solid fa-pencil"></i>
                              <span>${isAm ? "አስተካክል" : "Edit"}</span>
                            </button>`
                          : ""
                      }
                    </div>
                  </div>
                </div>
                ${
                  liveApp.status === "REVISION" && liveApp.review_note
                    ? `<div class="p-3 rounded-[3px] border border-orange-200 bg-orange-50 text-xs text-orange-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div><strong>${isAm ? "የማሻሻያ ማሳሰቢያ፦" : "Reviewer Note:"}</strong> ${esc(liveApp.review_note)}</div>
                        <button type="button" id="dash-revision-edit-btn" class="px-3 py-1.5 rounded-[3px] bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-bold cursor-pointer shrink-0 inline-flex items-center gap-1.5">
                          <i class="fa-solid fa-pencil text-[10px]"></i>
                          <span>${isAm ? "አስተካክለህ ላክ" : "Edit & Fix"}</span>
                        </button>
                      </div>`
                    : ""
                }`
                  : `<div class="p-3 rounded-[3px] bg-slate-50 border border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span>${isAm ? "ከዚህ መለያ ጋር የተያያዘ የአባልነት ማመልከቻ ገና አልቀረበም።" : "No formal membership filing is linked to this account yet."}</span>
                      <button type="button" id="dash-queue-apply-btn" class="px-3 py-1.5 rounded-[3px] bg-[#00158a] text-white text-[11px] font-bold cursor-pointer shrink-0">${isAm ? "ማመልከቻ ጀምር" : "Submit Application"}</button>
                    </div>`
              }
            </div>

            <!-- Retained Vertical 4-Step Your Applications Progress Card -->
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "የማመልከቻዎ ሂደት ደረጃዎች" : "Your Applications Progress"}</h3>
                <span class="text-[11px] font-semibold text-slate-500">${esc(liveApp?.reference || (isAm ? "ገና አልተላከም" : "Not Submitted"))}</span>
              </div>
              ${(() => {
                const stKey = String(liveApp?.status || "NONE").toUpperCase();
                const revDate = (liveApp as any)?.reviewed_at
                  ? new Date((liveApp as any).reviewed_at).toLocaleDateString(isAm ? "am-ET" : "en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "";
                const steps = [
                  {
                    title: isAm ? "ማመልከቻ ቀርቧል" : "Application Submitted",
                    sub: liveApp ? submittedDate : isAm ? "ማመልከቻ በመጠባበቅ ላይ" : "Awaiting submission",
                    state: liveApp ? "done" : "pending",
                    icon: "fa-check",
                  },
                  {
                    title: isAm ? "የሰነድ ማረጋገጫ" : "Document Verification",
                    sub:
                      stKey === "NONE"
                        ? isAm ? "ማመልከቻ ገና አልተላከም" : "Pending filing"
                        : stKey === "PENDING"
                        ? isAm ? "በማረጋገጥ ላይ" : "In Progress"
                        : stKey === "REVISION"
                        ? isAm ? "ማሻሻያ ተጠይቋል" : "Revision Requested"
                        : revDate || (isAm ? "ተረጋግጧል" : "Verified"),
                    state:
                      stKey === "NONE"
                        ? "pending"
                        : stKey === "PENDING"
                        ? "active"
                        : stKey === "REVISION"
                        ? "warn"
                        : "done",
                    icon: stKey === "PENDING" ? "fa-wave-square" : stKey === "REVISION" ? "fa-triangle-exclamation" : "fa-check",
                  },
                  {
                    title: isAm ? "የቦርድ ግምገማ" : "Board Review",
                    sub:
                      stKey === "REVIEW"
                        ? isAm ? "በሂደት ላይ" : "In Progress"
                        : stKey === "APPROVED" || stKey === "REJECTED"
                        ? revDate || (isAm ? "ተጠናቋል" : "Completed")
                        : stKey === "REVISION"
                        ? isAm ? "እንደገና መላክ ይጠበቃል" : "Paused for revision"
                        : isAm ? "በመጠባበቅ ላይ..." : "Pending...",
                    state:
                      stKey === "REVIEW"
                        ? "active"
                        : stKey === "APPROVED" || stKey === "REJECTED"
                        ? "done"
                        : stKey === "REVISION"
                        ? "warn"
                        : "pending",
                    icon: stKey === "REVIEW" ? "fa-wave-square" : stKey === "REVISION" ? "fa-triangle-exclamation" : stKey === "APPROVED" || stKey === "REJECTED" ? "fa-check" : "fa-rotate-right",
                  },
                  {
                    title: isAm ? "የመጨረሻ ማረጋገጫና የምሥክር ወረቀት" : "Final Approval & Certification",
                    sub:
                      stKey === "APPROVED"
                        ? `${isAm ? "ጸድቋል" : "Approved & Certified"}${revDate ? ` • ${revDate}` : ""}`
                        : stKey === "REJECTED"
                        ? isAm ? "ተቀባይነት አላገኘም" : "Declined"
                        : isAm ? "በመጠባበቅ ላይ..." : "Pending...",
                    state: stKey === "APPROVED" ? "done" : stKey === "REJECTED" ? "error" : "pending",
                    icon: stKey === "APPROVED" ? "fa-check" : stKey === "REJECTED" ? "fa-xmark" : "fa-rotate-right",
                  },
                ];
                return `
                  <div class="relative pl-11 space-y-5 before:content-[''] before:absolute before:left-[17px] before:top-4 before:bottom-4 before:w-px before:bg-slate-200">
                    ${steps
                      .map((s) => {
                        const circleCls =
                          s.state === "done"
                            ? "bg-[#00158a] border-[#00158a] text-white"
                            : s.state === "active"
                            ? "bg-blue-100 border-[#00158a] text-[#00158a]"
                            : s.state === "warn"
                            ? "bg-amber-100 border-amber-500 text-amber-700"
                            : s.state === "error"
                            ? "bg-rose-600 border-rose-600 text-white"
                            : "bg-white border-slate-300 text-slate-400";
                        return `
                          <div class="relative flex items-start gap-3">
                            <span class="absolute -left-11 top-0.5 w-9 h-9 rounded-full border-2 flex items-center justify-center text-xs shrink-0 z-10 ${circleCls}">
                              <i class="fa-solid ${s.icon}"></i>
                            </span>
                            <div class="min-w-0">
                              <div class="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug">${esc(s.title)}</div>
                              <div class="text-[11px] text-slate-500 mt-0.5">${esc(s.sub)}</div>
                            </div>
                          </div>`;
                      })
                      .join("")}
                  </div>
                `;
              })()}
            </div>
          </div>

          <!-- Organization Identity & Support -->
          <div class="lg:col-span-5 space-y-4">
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 space-y-3">
              <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 class="text-sm font-bold text-slate-900">${isAm ? "የተመዘገበ መገለጫ" : "Registered Organization"}</h3>
                <button type="button" data-jump="profile" class="text-xs font-bold text-[#00158a] hover:underline bg-transparent border-0 p-0 cursor-pointer">${isAm ? "አርም" : "Edit"}</button>
              </div>
              <dl class="space-y-2 text-xs">
                <div>
                  <dt class="text-[10px] font-bold uppercase text-slate-400">${isAm ? "ተወካይ" : "Authorized Contact"}</dt>
                  <dd class="font-bold text-slate-900">${esc(currentUser.fullName)}</dd>
                </div>
                <div>
                  <dt class="text-[10px] font-bold uppercase text-slate-400">${isAm ? "የተመዘገበው ድርጅት ስም" : "Registered Organization Name"}</dt>
                  <dd class="font-bold text-slate-900">${esc(currentUser.organizationName || liveApp?.organization_name || "Not Specified")}</dd>
                </div>
                <div>
                  <dt class="text-[10px] font-bold uppercase text-slate-400">${isAm ? "የተመዘገበው የድርጅት ኢሜይል" : "Registered Organization Email"}</dt>
                  <dd class="font-semibold text-slate-700">${esc(currentUser.email)}</dd>
                </div>
                <div>
                  <dt class="text-[10px] font-bold uppercase text-slate-400">${isAm ? "ስልክ" : "Phone"}</dt>
                  <dd class="font-semibold text-slate-700">${esc(currentUser.phone || "—")}</dd>
                </div>
              </dl>
            </div>

            <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 space-y-2.5">
              <h3 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">${isAm ? "ቀጥታ ድጋፍ" : "Secretariat Helpdesk"}</h3>
              <p class="text-xs text-slate-600">${isAm ? "ዋናው መሥሪያ ቤት፤ ሸገር ሲቲ ሕንፃ 3ኛ ፎቅ፣ ቢሮ 301" : "Headquarters Shager City Building, 3rd Floor, B-No: 301 Akaki Kality"}</p>
              <div class="flex flex-wrap gap-2 pt-1 text-xs font-bold">
                <a href="tel:+251980724573" class="px-3 py-1.5 rounded-[3px] bg-[#eef5fd] text-[#00158a] no-underline">+251 980724573</a>
                <a href="/contact" class="px-3 py-1.5 rounded-[3px] border border-slate-300 text-slate-700 hover:border-[#00158a] no-underline">${isAm ? "መልእክት ላክ" : "Contact Desk"}</a>
              </div>
            </div>
          </div>
        </div>
      `;

      workspace.querySelector("#dash-join-now-btn")?.addEventListener("click", () => openJoinApexModal());
      workspace.querySelector("#dash-queue-apply-btn")?.addEventListener("click", () => openJoinApexModal());
      workspace.querySelector("#dash-edit-app-btn")?.addEventListener("click", () => openJoinApexModal(liveApp));
      workspace.querySelector("#dash-queue-edit-pencil")?.addEventListener("click", () => openJoinApexModal(liveApp));
      workspace.querySelector("#dash-revision-edit-btn")?.addEventListener("click", () => openJoinApexModal(liveApp));
      workspace.querySelectorAll<HTMLElement>("[data-jump]").forEach((el) => {
        el.addEventListener("click", () => switchTab((el.dataset.jump as MemberTab) || "overview"));
      });
      return;
    }

    if (activeTab === "applications") {
      topTitle.textContent = isAm ? "ማመልከቻዎቼ" : "Membership Applications & Filings";
      const canEditApp = Boolean(liveApp && ["PENDING", "REVISION", "REJECTED"].includes(String(liveApp.status || "").toUpperCase()));
      workspace.innerHTML = `
        <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-sm sm:text-base font-bold text-slate-900">${isAm ? "የአባልነት ማመልከቻ መዝገብ" : "Formal Membership Filings"}</h2>
            <p class="text-xs text-slate-500">${isAm ? "የማመልከቻዎን ደረጃ ይከታተሉ፣ ስህተት ካለ ያስተካክሉ ወይም አዲስ ማመልከቻ ያስገቡ።" : "Track statutory review milestones, correct details if needed, or submit a new application."}</p>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <a href="/membership/register" class="px-3.5 py-2 rounded-[3px] border border-slate-300 text-xs font-bold text-slate-700 hover:border-[#00158a] no-underline">
              ${isAm ? "ሙሉ ቅጽ ክፈት" : "Open Full Application Form"}
            </a>
            ${
              canEditApp
                ? `<button type="button" id="app-edit-header-btn" class="px-4 py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-pencil text-[11px]"></i>
                    <span>${isAm ? "ማመልከቻ አስተካክል" : "Edit Application"}</span>
                  </button>`
                : !liveApp
                ? `<button type="button" id="app-wizard-btn" class="px-4 py-2 rounded-[3px] bg-[#00158a] text-white text-xs font-bold cursor-pointer">
                    + ${isAm ? "ፈጣን ማመልከቻ" : "Quick Wizard"}
                  </button>`
                : ""
            }
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-[3px] p-5">
          ${
            liveApp
              ? `
            <div class="space-y-4 text-xs">
              ${
                liveApp.status === "REVISION" && liveApp.review_note
                  ? `<div class="p-3.5 rounded-[3px] border border-orange-300 bg-orange-50 text-xs text-orange-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span class="block text-[10px] font-extrabold uppercase tracking-wider text-orange-800 mb-0.5"><i class="fa-solid fa-triangle-exclamation mr-1"></i>${isAm ? "የማሻሻያ ጥያቄ ከአስተዳዳሪ" : "Admin Revision Requested"}</span>
                        <p class="whitespace-pre-wrap">${esc(liveApp.review_note)}</p>
                      </div>
                      <button type="button" id="app-revision-edit-btn" class="px-3.5 py-2 rounded-[3px] bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer shrink-0 inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-pencil text-[11px]"></i>
                        <span>${isAm ? "አሁን አስተካክል" : "Edit Now"}</span>
                      </button>
                    </div>`
                  : ""
              }
              <div class="grid grid-cols-1 sm:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div><span class="text-[10px] font-bold uppercase text-slate-400 block">${isAm ? "ማጣቀሻ" : "Reference"}</span><strong class="text-slate-900">${esc(liveApp.reference)}</strong></div>
                <div><span class="text-[10px] font-bold uppercase text-slate-400 block">${isAm ? "የተመዘገበው ድርጅት" : "Registered Organization"}</span><strong class="text-slate-900">${esc(currentUser.organizationName || liveApp.organization_name)}</strong><span class="block text-[10px] text-slate-500">${esc(currentUser.email || liveApp.email || "")}</span></div>
                <div><span class="text-[10px] font-bold uppercase text-slate-400 block">${isAm ? "ዘርፍ እና ክልል" : "Sector &amp; Region"}</span><span class="text-slate-700">${esc(liveApp.transport_sector || "Transport")} • ${esc(liveApp.region || "Addis Ababa")}</span></div>
                <div>
                  <span class="text-[10px] font-bold uppercase text-slate-400 block">${isAm ? "ሁኔታ" : "Status"}</span>
                  <div class="mt-0.5 flex items-center gap-1.5 flex-wrap">
                    <span class="inline-block px-2 py-0.5 rounded-[3px] border font-bold text-[10px] ${meta.cls}">${esc(isAm ? meta.am : meta.en)}</span>
                    ${
                      canEditApp
                        ? `<button type="button" id="app-card-edit-pencil" title="${isAm ? "ማመልከቻውን አስተካክል" : "Edit submitted application"}" aria-label="${isAm ? "ማመልከቻውን አስተካክል" : "Edit submitted application"}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] border border-blue-200 bg-[#eef5fd] hover:bg-blue-100 text-[#00158a] text-[10px] font-bold cursor-pointer transition">
                            <i class="fa-solid fa-pencil"></i>
                            <span>${isAm ? "አስተካክል" : "Edit"}</span>
                          </button>`
                        : ""
                    }
                  </div>
                </div>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div class="p-3 bg-slate-50 rounded-[3px] border border-slate-200"><span class="text-[10px] font-bold text-slate-400 uppercase block">${isAm ? "አባላት ብዛት" : "Members Declared"}</span><strong class="text-sm text-slate-900">${esc(liveApp.member_count ?? "—")}</strong></div>
                <div class="p-3 bg-slate-50 rounded-[3px] border border-slate-200"><span class="text-[10px] font-bold text-slate-400 uppercase block">${isAm ? "ተሽከርካሪዎች" : "Fleet Count"}</span><strong class="text-sm text-slate-900">${esc(liveApp.vehicle_count ?? "—")}</strong></div>
                <div class="p-3 bg-slate-50 rounded-[3px] border border-slate-200"><span class="text-[10px] font-bold text-slate-400 uppercase block">${isAm ? "ክፍያ እና ማጣቀሻ" : "Payment &amp; Ref"}</span><strong class="text-xs text-slate-900 block">${esc((liveApp as any).payment_channel || (isAm ? "አልተመዘገበም" : "Not Recorded"))}</strong><span class="text-[10px] font-mono text-slate-500">${esc((liveApp as any).payment_reference || "")}</span></div>
                <div class="p-3 bg-slate-50 rounded-[3px] border border-slate-200"><span class="text-[10px] font-bold text-slate-400 uppercase block">${isAm ? "ምሥክር ወረቀት መለያ" : "Certificate Preview"}</span><strong class="text-xs text-[#00158a]">${esc(certId)}</strong></div>
              </div>
            </div>`
              : `<div class="py-10 text-center space-y-3">
                  <p class="text-xs text-slate-500">${isAm ? "ምንም ማመልከቻ ገና አልቀረበም።" : "You have not submitted a membership application from this account yet."}</p>
                  <button type="button" id="app-empty-btn" class="px-4 py-2 rounded-[3px] bg-[#00158a] text-white text-xs font-bold cursor-pointer">${isAm ? "ማመልከቻ ጀምር" : "Begin Membership Application"}</button>
                </div>`
          }
        </div>
      `;
      workspace.querySelector("#app-wizard-btn")?.addEventListener("click", () => openJoinApexModal());
      workspace.querySelector("#app-empty-btn")?.addEventListener("click", () => openJoinApexModal());
      workspace.querySelector("#app-edit-header-btn")?.addEventListener("click", () => openJoinApexModal(liveApp));
      workspace.querySelector("#app-card-edit-pencil")?.addEventListener("click", () => openJoinApexModal(liveApp));
      workspace.querySelector("#app-revision-edit-btn")?.addEventListener("click", () => openJoinApexModal(liveApp));
      return;
    }

    if (activeTab === "documents") {
      topTitle.textContent = isAm ? "ሰነዶች እና የምሥክር ወረቀት" : "My Documents & Certificates";
      workspace.innerHTML = `
        <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-sm sm:text-base font-bold text-slate-900">${isAm ? "የአባልነት ሰነዶችና የምሥክር ወረቀት" : "Statutory Documents & Digital Credential"}</h2>
            <p class="text-xs text-slate-500">${isAm ? "ሕጋዊ ሰነዶችን፣ ቅጾችንና የፌዴሬሽን መመሪያዎችን ያውርዱ።" : "Official bylaws, downloadable membership forms, and member verification credential."}</p>
          </div>
          <span class="px-3 py-1.5 rounded-[3px] bg-[#eef5fd] text-[#00158a] text-xs font-mono font-bold border border-blue-200">${esc(certId)}</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${docs
            .map(
              (d) => `
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 flex flex-col justify-between gap-3">
              <div>
                <span class="inline-block px-2 py-0.5 rounded-[3px] bg-slate-100 text-slate-700 text-[10px] font-bold uppercase">${esc(d.category)} • ${esc(d.format)}</span>
                <h4 class="text-xs sm:text-sm font-bold text-slate-900 mt-2">${esc(isAm ? d.titleAm : d.title)}</h4>
                <p class="text-[11px] text-slate-500 mt-1">${isAm ? "መጠን" : "Size"}: ${esc(d.size)}</p>
              </div>
              <a href="${esc(d.href)}" class="px-3.5 py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white text-xs font-bold text-center no-underline">
                <i class="fa-solid fa-download mr-1"></i> ${isAm ? "አውርድ" : "Download Document"}
              </a>
            </div>`
            )
            .join("")}
        </div>
      `;
      return;
    }

    if (activeTab === "messages") {
      topTitle.textContent = isAm ? "የቦርድ መልእክቶች" : "Board & Secretariat Messages";
      workspace.innerHTML = `
        <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5">
          <h2 class="text-sm sm:text-base font-bold text-slate-900">${isAm ? "ይፋዊ የቦርድ እና የጽሕፈት ቤት ማስታወቂያዎች" : "Official Board Circulars & Advisories"}</h2>
          <p class="text-xs text-slate-500">${isAm ? "ለአባላት የተላኩ ወቅታዊ የፖሊሲ እና የዘርፍ መልእክቶች።" : "Statutory notices, tripartite roundtables, and corridor legal advisories."}</p>
        </div>
        <div class="space-y-3">
          ${msgs
            .map(
              (m) => `
            <article class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-[3px] bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase">${esc(m.tag)}</span>
                <span class="text-[11px] text-slate-400 font-mono">${esc(m.date)}</span>
              </div>
              <h3 class="text-sm font-bold text-slate-900">${esc(isAm ? m.subjectAm : m.subject)}</h3>
              <p class="text-xs text-slate-600 leading-relaxed">${esc(isAm ? m.previewAm : m.preview)}</p>
              <div class="text-[11px] font-semibold text-slate-500 pt-1">${isAm ? "ላኪ" : "From"}: ${esc(m.sender)}</div>
            </article>`
            )
            .join("")}
        </div>
      `;
      return;
    }

    if (activeTab === "services") {
      topTitle.textContent = isAm ? "የአባላት አገልግሎቶች" : "Member Services & Benefits";
      const memberServices = [
        { icon: "fa-scale-balanced", title: "Legal Defense & Court Advocacy", titleAm: "የሕግ ጥበቃና የፍርድ ቤት ውክልና", desc: "Representation before labor tribunals, customs checkpoints, and federal courts.", href: "/services/advocacy-lobby" },
        { icon: "fa-handshake", title: "Collective Bargaining & Social Dialogue", titleAm: "የጋራ ስምምነትና የሶስትዮሽ ምክክር", desc: "Advisory support for employer-labor agreements and industrial peace.", href: "/services/industrial-relations" },
        { icon: "fa-chalkboard-user", title: "Capacity Building & Driver Safety", titleAm: "የአቅም ግንባታና የአሽከርካሪ ደህንነት ሥልጠና", desc: "Subsidized fleet management, defensive driving, and compliance workshops.", href: "/services/trainings" },
        { icon: "fa-globe", title: "Exhibitions & Commercial Contracts", titleAm: "ዓለም አቀፍ ትስስርና የንግድ ውሎች", desc: "B2B linkages, freight corridor partnerships, and cross-border forums.", href: "/services/sector-growth" },
      ];
      workspace.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${memberServices
            .map(
              (s) => `
            <a href="${s.href}" class="bg-white border border-slate-200 hover:border-[#00158a] rounded-[3px] p-5 flex items-start gap-3.5 no-underline transition-colors group">
              <div class="w-10 h-10 rounded-[3px] bg-[#eef5fd] text-[#00158a] flex items-center justify-center shrink-0">
                <i class="fa-solid ${s.icon} text-sm"></i>
              </div>
              <div class="min-w-0">
                <h3 class="text-sm font-bold text-slate-900 group-hover:text-[#00158a]">${esc(isAm ? s.titleAm : s.title)}</h3>
                <p class="text-xs text-slate-600 mt-1 leading-relaxed">${esc(s.desc)}</p>
                <span class="inline-block text-[11px] font-bold text-[#00158a] mt-2">${isAm ? "ዝርዝር ይመልከቱ →" : "Access Service →"}</span>
              </div>
            </a>`
            )
            .join("")}
        </div>
      `;
      return;
    }

    if (activeTab === "profile") {
      topTitle.textContent = isAm ? "መገለጫ እና የድርጅት መረጃ" : "Profile Details";
      workspace.innerHTML = `
        <div class="max-w-3xl space-y-4">
          <form id="member-profile-form" novalidate class="bg-white border border-slate-200 rounded-[3px] p-5 sm:p-6 space-y-4">
            <div class="border-b border-slate-100 pb-3">
              <h3 class="text-sm font-bold text-slate-900">${isAm ? "የተመዘገበ የአባል እና የድርጅት መረጃ" : "Representative & Organization Profile"}</h3>
              <p class="text-xs text-slate-500 mt-0.5">${isAm ? "የመገናኛ መረጃዎን ወቅታዊ ያድርጉ።" : "Keep your authorized contact person and organization records up to date."}</p>
            </div>
            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? "ሙሉ ስም *" : "Full Name *"}</label>
                <input name="fullName" required value="${esc(currentUser.fullName)}" class="w-full px-3.5 py-2 border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? "የድርጅት / የማኅበር ስም *" : "Organization Name *"}</label>
                <input name="organizationName" required value="${esc(currentUser.organizationName || "")}" class="w-full px-3.5 py-2 border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
              </div>
            </div>
            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? "ኢሜይል አድራሻ *" : "Official Email *"}</label>
                <input name="email" type="email" required value="${esc(currentUser.email)}" class="w-full px-3.5 py-2 border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? "ስልክ ቁጥር *" : "Phone Number *"}</label>
                <input name="phone" type="tel" required placeholder="+251 9..." value="${esc(currentUser.phone || "")}" class="w-full px-3.5 py-2 border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
              </div>
            </div>
            <div id="member-profile-feedback" class="hidden p-3 rounded-[3px] border text-xs"></div>
            <div class="pt-2 border-t border-slate-100 flex justify-end">
              <button type="submit" id="member-profile-save-btn" class="px-5 py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white text-xs font-bold cursor-pointer">
                ${isAm ? "መገለጫን አስቀምጥ" : "Save Profile Changes"}
              </button>
            </div>
          </form>
        </div>
      `;

      const form = workspace.querySelector<HTMLFormElement>("#member-profile-form")!;
      const fb = workspace.querySelector<HTMLElement>("#member-profile-feedback")!;
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const valid = validateFormRules(
          form,
          [
            { name: "fullName", label: "Full Name", labelAm: "ሙሉ ስም", required: true, minLength: 2, maxLength: 150 },
            { name: "organizationName", label: "Organization Name", labelAm: "የድርጅት ስም", required: true, minLength: 2, maxLength: 255 },
            { name: "email", label: "Official Email", labelAm: "ኢሜይል", required: true, type: "email" },
            { name: "phone", label: "Phone Number", labelAm: "ስልክ ቁጥር", required: true, type: "phone" },
          ],
          isAm
        );
        if (!valid) {
          showFlashToast(isAm ? "እባክዎ የተመለከቱትን መስኮች ያስተካክሉ።" : "Please fix the highlighted profile fields.", "error");
          return;
        }

        const fd = new FormData(form);
        const btn = workspace.querySelector<HTMLButtonElement>("#member-profile-save-btn")!;
        btn.disabled = true;
        fb.className = "hidden";

        try {
          const payload = {
            fullName: String(fd.get("fullName") || "").trim(),
            organizationName: String(fd.get("organizationName") || "").trim(),
            email: String(fd.get("email") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
          };
          const res = await fetch(`${apiBase}/profile`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${activeToken}`,
            },
            body: JSON.stringify(payload),
          });
          const data = await safeParseJson(res);
          if (!res.ok || !data.success) throw new Error(data.message || "Unable to update profile.");
          currentUser = { ...currentUser, ...data.user };
          onUpdateUserSession(activeToken, currentUser);
          syncChrome();
          const okMsg = isAm ? "መገለጫዎ በተሳካ ሁኔታ ተዘምኗል።" : "Member profile saved successfully.";
          fb.className = "p-3 rounded-[3px] border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-semibold";
          fb.textContent = okMsg;
          showFlashToast(okMsg, "success");
        } catch (err) {
          const errMsg = (err as Error).message || (isAm ? "መገለጫ ማዘመን አልተቻለም።" : "Failed to save profile changes.");
          fb.className = "p-3 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
          fb.textContent = errMsg;
          showFlashToast(errMsg, "error");
        } finally {
          btn.disabled = false;
        }
      });
      return;
    }

    if (activeTab === "settings") {
      topTitle.textContent = isAm ? "የመለያ ቅንብሮች እና ደህንነት" : "Account Settings & Security";
      const prefs = loadPrefs();
      workspace.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <!-- Change Password Card -->
          <form id="member-change-pwd-form" novalidate class="lg:col-span-7 bg-white border border-slate-200 rounded-[3px] p-5 sm:p-6 space-y-4">
            <div class="border-b border-slate-100 pb-3">
              <h3 class="text-sm font-bold text-slate-900">${isAm ? "የይለፍ ቃል ቀይር" : "Change Account Password"}</h3>
              <p class="text-xs text-slate-500 mt-0.5">${isAm ? "ጠንካራ የይለፍ ቃል ይምረጡ (ቢያንስ 8 ቁምፊዎች)።" : "Protect your organization account with a strong password."}</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? "አሁን ያለው የይለፍ ቃል *" : "Current Password *"}</label>
              <div class="relative">
                <input id="mem-cur-pwd" name="currentPassword" type="password" required class="w-full pl-3.5 pr-10 py-2 border border-slate-300 rounded-[3px] text-xs" />
                <button type="button" data-eye="mem-cur-pwd" class="mem-eye-btn absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 bg-transparent border-0 cursor-pointer"><i class="fa-regular fa-eye text-xs"></i></button>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? "አዲስ የይለፍ ቃል *" : "New Password *"}</label>
              <div class="relative">
                <input id="mem-new-pwd" name="newPassword" type="password" required minlength="8" class="w-full pl-3.5 pr-10 py-2 border border-slate-300 rounded-[3px] text-xs" />
                <button type="button" data-eye="mem-new-pwd" class="mem-eye-btn absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 bg-transparent border-0 cursor-pointer"><i class="fa-regular fa-eye text-xs"></i></button>
              </div>
              <div class="mt-2 space-y-1.5">
                <div class="flex justify-between text-[11px]">
                  <span class="text-slate-500">${isAm ? "ጥንካሬ" : "Strength"}</span>
                  <span id="mem-pwd-strength-lbl" class="font-bold text-slate-700">Enter password</span>
                </div>
                <div class="w-full h-1.5 bg-slate-100 rounded-[3px] overflow-hidden">
                  <div id="mem-pwd-strength-bar" class="h-1.5 bg-slate-200 rounded-[3px]" style="width:0%"></div>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? "አዲሱን የይለፍ ቃል አረጋግጥ *" : "Confirm New Password *"}</label>
              <div class="relative">
                <input id="mem-confirm-pwd" name="confirmPassword" type="password" required minlength="8" class="w-full pl-3.5 pr-10 py-2 border border-slate-300 rounded-[3px] text-xs" />
                <button type="button" data-eye="mem-confirm-pwd" class="mem-eye-btn absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 bg-transparent border-0 cursor-pointer"><i class="fa-regular fa-eye text-xs"></i></button>
              </div>
            </div>

            <div id="mem-pwd-feedback" class="hidden p-3 rounded-[3px] border text-xs"></div>

            <div class="pt-2 border-t border-slate-100 flex justify-end">
              <button type="submit" id="mem-pwd-submit" class="px-5 py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white text-xs font-bold cursor-pointer">
                ${isAm ? "የይለፍ ቃል አዘምን" : "Update Password"}
              </button>
            </div>
          </form>

          <!-- Notification Preferences -->
          <form id="member-prefs-form" class="lg:col-span-5 bg-white border border-slate-200 rounded-[3px] p-5 sm:p-6 space-y-4">
            <div class="border-b border-slate-100 pb-3">
              <h3 class="text-sm font-bold text-slate-900">${isAm ? "የማሳወቂያ ምርጫዎች" : "Notification Preferences"}</h3>
              <p class="text-xs text-slate-500 mt-0.5">${isAm ? "የመልእክት እና የማንቂያ ቅንብሮችን ይምረጡ።" : "Choose which Secretariat communications you receive."}</p>
            </div>
            <label class="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input type="checkbox" name="appAlerts" ${prefs.appAlerts ? "checked" : ""} class="mt-0.5 rounded border-slate-300 text-[#00158a]" />
              <span>${isAm ? "የማመልከቻ ሁኔታ ለውጥ ማሳወቂያዎች" : "Membership review & status updates"}</span>
            </label>
            <label class="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input type="checkbox" name="circulars" ${prefs.circulars ? "checked" : ""} class="mt-0.5 rounded border-slate-300 text-[#00158a]" />
              <span>${isAm ? "የቦርድ ማስታወቂያዎችና የታሪፍ መረጃዎች" : "Board circulars & policy advisories"}</span>
            </label>
            <label class="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input type="checkbox" name="smsReminders" ${prefs.smsReminders ? "checked" : ""} class="mt-0.5 rounded border-slate-300 text-[#00158a]" />
              <span>${isAm ? "የኤስኤምኤስ የእድሳት ማስታወሻዎች" : "SMS renewal & assembly reminders"}</span>
            </label>
            <div id="mem-prefs-fb" class="hidden p-2.5 rounded-[3px] border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold"></div>
            <div class="pt-2 border-t border-slate-100 flex justify-end">
              <button type="submit" class="px-4 py-2 rounded-[3px] border border-[#00158a] text-[#00158a] hover:bg-[#eef5fd] text-xs font-bold cursor-pointer bg-white">
                ${isAm ? "ምርጫዎችን አስቀምጥ" : "Save Preferences"}
              </button>
            </div>
          </form>
        </div>
      `;

      workspace.querySelectorAll<HTMLButtonElement>(".mem-eye-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const inp = workspace.querySelector<HTMLInputElement>(`#${btn.dataset.eye}`);
          if (!inp) return;
          inp.type = inp.type === "password" ? "text" : "password";
        });
      });

      const newPwdInp = workspace.querySelector<HTMLInputElement>("#mem-new-pwd");
      newPwdInp?.addEventListener("input", () => {
        const res = evaluatePasswordStrength(newPwdInp.value);
        const lbl = workspace.querySelector<HTMLElement>("#mem-pwd-strength-lbl");
        const bar = workspace.querySelector<HTMLElement>("#mem-pwd-strength-bar");
        if (lbl) lbl.textContent = newPwdInp.value ? res.label : "Enter password";
        if (bar) {
          bar.className = `h-1.5 rounded-[3px] transition-all ${res.color}`;
          bar.style.width = `${Math.max(newPwdInp.value ? 15 : 0, res.score * 20)}%`;
        }
      });

      const pwdForm = workspace.querySelector<HTMLFormElement>("#member-change-pwd-form")!;
      const pwdFb = workspace.querySelector<HTMLElement>("#mem-pwd-feedback")!;
      pwdForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const valid = validateFormRules(
          pwdForm,
          [
            { name: "currentPassword", label: "Current Password", labelAm: "አሁን ያለው የይለፍ ቃል", required: true },
            {
              name: "newPassword",
              label: "New Password",
              labelAm: "አዲስ የይለፍ ቃል",
              required: true,
              minLength: 8,
              custom: (v) => {
                const s = evaluatePasswordStrength(v);
                return s.score < 5
                  ? isAm
                    ? "አዲሱ የይለፍ ቃል ትልቅ ፊደል፣ ትንሽ ፊደል፣ ቁጥር እና ልዩ ምልክት መያዝ አለበት።"
                    : "Include uppercase, lowercase, number, and special character."
                  : null;
              },
            },
            {
              name: "confirmPassword",
              label: "Confirm Password",
              labelAm: "ማረጋገጫ የይለፍ ቃል",
              required: true,
              custom: (v) =>
                v !== (workspace.querySelector<HTMLInputElement>("#mem-new-pwd")?.value || "")
                  ? isAm
                    ? "የይለፍ ቃሎቹ አይመሳሰሉም።"
                    : "New password and confirmation do not match."
                  : null,
            },
          ],
          isAm
        );
        if (!valid) {
          showFlashToast(isAm ? "እባክዎ የይለፍ ቃል መስፈርቶችን ያሟሉ።" : "Please fix the password validation errors.", "error");
          return;
        }

        const fd = new FormData(pwdForm);
        const submitBtn = workspace.querySelector<HTMLButtonElement>("#mem-pwd-submit")!;
        submitBtn.disabled = true;
        pwdFb.className = "hidden";

        try {
          const res = await fetch(`${apiBase}/change-password`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${activeToken}`,
            },
            body: JSON.stringify({
              currentPassword: String(fd.get("currentPassword") || ""),
              newPassword: String(fd.get("newPassword") || ""),
              confirmPassword: String(fd.get("confirmPassword") || ""),
            }),
          });
          const data = await safeParseJson(res);
          if (!res.ok || !data.success) throw new Error(data.message || "Unable to update password.");
          if (data.token) {
            activeToken = data.token;
            onUpdateUserSession(activeToken, currentUser);
          }
          pwdForm.reset();
          const okMsg = data.message || (isAm ? "የይለፍ ቃል በተሳካ ሁኔታ ተቀይሯል።" : "Password updated successfully.");
          pwdFb.className = "p-3 rounded-[3px] border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-semibold";
          pwdFb.textContent = okMsg;
          showFlashToast(okMsg, "success");
        } catch (err) {
          const errMsg = (err as Error).message || (isAm ? "የይለፍ ቃል መቀየር አልተቻለም።" : "Unable to update password.");
          pwdFb.className = "p-3 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold";
          pwdFb.textContent = errMsg;
          showFlashToast(errMsg, "error");
        } finally {
          submitBtn.disabled = false;
        }
      });

      const prefsForm = workspace.querySelector<HTMLFormElement>("#member-prefs-form")!;
      prefsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(prefsForm);
        localStorage.setItem(
          notifPrefKey,
          JSON.stringify({
            appAlerts: fd.get("appAlerts") === "on",
            circulars: fd.get("circulars") === "on",
            smsReminders: fd.get("smsReminders") === "on",
          })
        );
        const fbEl = workspace.querySelector<HTMLElement>("#mem-prefs-fb");
        const okMsg = isAm ? "የማሳወቂያ ምርጫዎች ተቀምጠዋል።" : "Notification preferences saved.";
        if (fbEl) {
          fbEl.textContent = okMsg;
          fbEl.classList.remove("hidden");
        }
        showFlashToast(okMsg, "success");
      });
      return;
    }
  };

  const portalShell = container.querySelector<HTMLElement>("#etef-member-portal-shell")!;
  const hamburgerBtn = container.querySelector<HTMLButtonElement>("#member-hamburger-btn");

  const closeMobile = () => {
    portalShell.classList.remove("member-sidebar-mobile-expanded");
    backdrop.classList.add("hidden");
  };

  if (localStorage.getItem("etef_member_sidebar_collapsed") === "true") {
    portalShell.classList.add("member-sidebar-collapsed");
  }

  const switchTab = (tab: MemberTab) => {
    activeTab = tab;
    closeMobile();
    notifDropdown.classList.add("hidden");
    profileDropdown.classList.add("hidden");

    container.querySelectorAll<HTMLButtonElement>(".mnav-btn").forEach((btn) => {
      const isActive = btn.dataset.mtab === tab && !searchQuery.trim();
      btn.className = isActive
        ? "mnav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-left cursor-pointer transition-colors bg-[#00158a] text-white font-semibold"
        : "mnav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-left cursor-pointer transition-colors text-slate-700 hover:bg-slate-100 hover:text-[#00158a] font-medium";
    });

    renderWorkspaceTab();
  };

  hamburgerBtn?.addEventListener("click", () => {
    if (window.innerWidth < 768) {
      const expanded = portalShell.classList.toggle("member-sidebar-mobile-expanded");
      backdrop.classList.toggle("hidden", !expanded);
    } else {
      const collapsed = portalShell.classList.toggle("member-sidebar-collapsed");
      try {
        localStorage.setItem("etef_member_sidebar_collapsed", String(collapsed));
      } catch {
        // ignore
      }
    }
  });
  container.querySelector("#member-mobile-close")?.addEventListener("click", closeMobile);
  backdrop.addEventListener("click", closeMobile);

  container.querySelector<HTMLSelectElement>("#member-lang-select")?.addEventListener("change", (e) => {
    const nextLang: Lang = (e.target as HTMLSelectElement).value === "አማ" ? "አማ" : "ENG";
    setCurrentLang(nextLang);
    showFlashToast(nextLang === "አማ" ? "ቋንቋ ወደ አማርኛ ተቀይሯል።" : "Language switched to English.", "info");
  });

  container.querySelectorAll<HTMLButtonElement>(".mnav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const searchInput = container.querySelector<HTMLInputElement>("#member-portal-search");
      if (searchInput) searchInput.value = "";
      searchQuery = "";
      switchTab((btn.dataset.mtab as MemberTab) || "overview");
    });
  });

  container.querySelector<HTMLInputElement>("#member-portal-search")?.addEventListener("input", (e) => {
    searchQuery = (e.target as HTMLInputElement).value;
    renderWorkspaceTab();
  });

  container.querySelector("#member-notif-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    profileDropdown.classList.add("hidden");
    renderNotifs();
    notifDropdown.classList.toggle("hidden");
  });
  container.querySelector("#member-notif-mark-all")?.addEventListener("click", () => {
    const readIds = getReadIds();
    buildNotifications().forEach((n) => readIds.add(n.id));
    saveReadIds(readIds);
    liveServerNotifs = liveServerNotifs.map((n) => ({ ...n, is_read: true }));
    void fetch(`${apiBase}/notifications/read`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${activeToken}` },
      body: JSON.stringify({}),
    }).catch(() => {});
    renderNotifs();
    showFlashToast(isAm ? "ሁሉም ማሳወቂያዎች እንደተነበቡ ተመዝግበዋል።" : "All notifications marked as read.", "info");
  });

  container.querySelector("#member-profile-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    notifDropdown.classList.add("hidden");
    profileDropdown.classList.toggle("hidden");
  });
  container.querySelectorAll<HTMLButtonElement>("[data-quick-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const searchInput = container.querySelector<HTMLInputElement>("#member-portal-search");
      if (searchInput) searchInput.value = "";
      searchQuery = "";
      switchTab((btn.dataset.quickTab as MemberTab) || "profile");
    });
  });

  document.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (!t.closest("#member-notif-btn") && !t.closest("#member-notif-dropdown")) notifDropdown.classList.add("hidden");
    if (!t.closest("#member-profile-btn") && !t.closest("#member-profile-dropdown")) profileDropdown.classList.add("hidden");
  });

  const prevLeaveCleanup = (window as any).__etefMemberLeaveCleanup as (() => void) | undefined;
  prevLeaveCleanup?.();

  const cleanupLeaveGuard = installAuthPageLeaveGuard({
    container,
    isAm: () => isAm,
    portalLabel: isAm ? "የአባላት ፖርታል" : "Member Account Portal",
    isActiveRoute: () =>
      ["/signin", "/sign-in", "/login"].includes(window.location.pathname) &&
      Boolean(localStorage.getItem("etef_member_token")),
    performSignOut: async () => {
      onClearSessionOnly ? onClearSessionOnly() : onSignOut();
      showFlashToast(isAm ? "ከመለያዎ በጥንቃቄ ወጥተዋል።" : "You have been signed out safely.", "info");
    },
    navigateTo: (url, newTab) => {
      document.documentElement.classList.remove("etef-member-portal");
      document.body.classList.remove("etef-member-portal");
      if (newTab) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        window.location.href = url;
      }
    },
  });
  const refreshMemberLiveData = async (silent = false) => {
    try {
      const [meRes, excRes] = await Promise.all([
        fetch(`${apiBase}/me`, { headers: { Authorization: `Bearer ${activeToken}` } }),
        fetch(`${apiBase}/exclusive`, { headers: { Authorization: `Bearer ${activeToken}` } }).catch(() => null),
      ]);
      if (meRes.status === 401) {
        cleanupAllListeners();
        showFlashToast(isAm ? "የመለያ ጊዜዎ አብቅቷል። እባክዎ በድጋሚ ይግቡ።" : "Your session has expired. Please sign in again.", "warning");
        onSignOut();
        return;
      }
      if (meRes.ok) {
        const meData = await safeParseJson(meRes);
        if (meData.user) {
          currentUser = { ...currentUser, ...meData.user };
          onUpdateUserSession(activeToken, currentUser);
        }
        liveApp = meData.application || null;
        if (Array.isArray(meData.notifications)) {
          liveServerNotifs = meData.notifications;
        }
        if (meData.queueStats) {
          queueStats = {
            applicationsAhead: Number(meData.queueStats.applicationsAhead ?? 0),
            estimatedWait: String(meData.queueStats.estimatedWait || "1-2 Business Days"),
            estimatedWaitAm: String(meData.queueStats.estimatedWaitAm || "ከ1-2 የሥራ ቀናት"),
            activeUsersOnline: Math.max(1, Number(meData.queueStats.activeUsersOnline ?? 1)),
            totalPendingApps: Number(meData.queueStats.totalPendingApps ?? 0),
            approvedToday: Number(meData.queueStats.approvedToday ?? 0),
          };
        }
      }
      if (excRes && excRes.ok) {
        const excData = await safeParseJson(excRes);
        if (excData?.exclusiveData?.memberCertificateId) {
          certId = excData.exclusiveData.memberCertificateId;
        }
      }
      syncChrome();
      renderNotifs();
      renderWorkspaceTab();
    } catch {
      if (!silent) {
        showFlashToast(isAm ? "የቀጥታ መረጃ ማምጣት አልተቻለም።" : "Unable to refresh live queue data right now.", "warning");
      }
    }
  };

  const onSubmittedEvent = (ev: Event) => {
    const detail = (ev as CustomEvent<any>).detail;
    if (detail) {
      liveApp = { ...(liveApp || {}), ...detail };
      syncChrome();
      renderNotifs();
      renderWorkspaceTab();
    }
    void refreshMemberLiveData(true);
  };
  const onNavigateTabEvent = (ev: Event) => {
    const tab = (ev as CustomEvent<{ tab?: MemberTab }>).detail?.tab || "applications";
    switchTab(tab);
    void refreshMemberLiveData(true);
  };

  window.addEventListener("etef:membership-submitted", onSubmittedEvent);
  window.addEventListener("etef:member-navigate-tab", onNavigateTabEvent);

  const cleanupAllListeners = () => {
    cleanupLeaveGuard();
    window.removeEventListener("etef:membership-submitted", onSubmittedEvent);
    window.removeEventListener("etef:member-navigate-tab", onNavigateTabEvent);
  };
  (window as any).__etefMemberLeaveCleanup = cleanupAllListeners;

  const requestMemberSignOut = () => {
    profileDropdown.classList.add("hidden");
    notifDropdown.classList.add("hidden");
    openLeaveAuthConfirmModal({
      mode: "signout",
      isAm,
      portalLabel: isAm ? "የአባላት ፖርታል" : "Member Account Portal",
      onConfirmSignOut: async () => {
        cleanupAllListeners();
        document.documentElement.classList.remove("etef-member-portal");
        document.body.classList.remove("etef-member-portal");
        showFlashToast(isAm ? "ከመለያዎ በጥንቃቄ ወጥተዋል።" : "Signed out of your member account.", "success");
        window.setTimeout(() => onSignOut(), 250);
      },
    });
  };

  container.querySelector("#member-signout-btn")?.addEventListener("click", requestMemberSignOut);
  container.querySelector("#member-dd-signout")?.addEventListener("click", requestMemberSignOut);

  syncChrome();
  renderNotifs();
  switchTab(activeTab);

  // Fetch authoritative session + latest application status + notifications + queue telemetry
  await refreshMemberLiveData(false);
}
