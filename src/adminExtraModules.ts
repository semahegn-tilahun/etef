import { adminStore, type DocumentItem, type GalleryItem, type ContactInquiryItem } from "./adminStore";
import { validateFormRules } from "./formValidation";
import { acquireModalLock, showFlashToast } from "./portalUi";
import { getCurrentLang } from "./i18n";
import { translateMissingCounterparts } from "./translator";

const esc = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c)
  );

export function openConfirmDialog(opts: {
  root: HTMLElement;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
}) {
  const existing = document.getElementById("admin-confirm-modal");
  existing?.remove();

  const modal = document.createElement("div");
  modal.id = "admin-confirm-modal";
  modal.className = "fixed inset-0 z-[100020] flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.innerHTML = `
    <div class="bg-white rounded-[3px] shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
      <div class="px-5 py-3.5 bg-[#00158a] text-white flex items-center justify-between">
        <div class="flex items-center gap-2 text-white font-bold text-sm">
          <i class="fa-solid fa-triangle-exclamation text-amber-300 text-xs"></i>
          <span>${esc(opts.title)}</span>
        </div>
        <button type="button" id="confirm-close-x" class="w-7 h-7 rounded-[3px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer border-0" aria-label="Close">
          <i class="fa-solid fa-xmark text-xs"></i>
        </button>
      </div>
      <div class="p-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
        ${esc(opts.message)}
      </div>
      <div class="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
        <button type="button" id="confirm-cancel-btn" class="px-4 py-2 rounded-[3px] border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer">
          Cancel
        </button>
        <button type="button" id="confirm-ok-btn" class="px-4 py-2 rounded-[3px] bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
          ${esc(opts.confirmLabel || "Delete")}
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  const releaseLock = acquireModalLock(modal);
  const cleanup = () => {
    releaseLock();
    modal.remove();
  };
  modal.querySelector("#confirm-close-x")?.addEventListener("click", cleanup);
  modal.querySelector("#confirm-cancel-btn")?.addEventListener("click", cleanup);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      showFlashToast("Use the Close button (×) or Cancel to dismiss.", "info");
    }
  });
  modal.querySelector("#confirm-ok-btn")?.addEventListener("click", async () => {
    await opts.onConfirm();
    cleanup();
  });
}

export function renderBilingualModalTabs(engHtml: string, amHtml: string): string {
  const isAm = getCurrentLang() === "አማ";
  return `<div class="space-y-3">${isAm ? amHtml : engHtml}</div>`;
}

export function wireBilingualAndRichText(container: HTMLElement) {
  container.querySelectorAll<HTMLElement>(".bilingual-tabs-wrap").forEach((wrap) => {
    const btns = wrap.querySelectorAll<HTMLButtonElement>(".btab-btn");
    const panels = wrap.querySelectorAll<HTMLElement>("[data-bpanel]");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.btab;
        btns.forEach((b) => {
          const active = b.dataset.btab === target;
          b.className = `btab-btn px-3 py-1 rounded-[3px] text-[11px] font-bold cursor-pointer ${
            active ? "bg-[#00158a] text-white" : "text-slate-600 hover:text-slate-900"
          }`;
        });
        panels.forEach((p) => {
          p.classList.toggle("hidden", p.getAttribute("data-bpanel") !== target);
        });
      });
    });
  });

  // Wire simple rich-text formatting toolbar buttons on textareas
  container.querySelectorAll<HTMLButtonElement>("[data-rte-cmd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetName = btn.getAttribute("data-rte-target");
      const textarea = targetName ? container.querySelector<HTMLTextAreaElement>(`textarea[name="${targetName}"]`) : null;
      if (!textarea) return;
      const start = textarea.selectionStart || 0;
      const end = textarea.selectionEnd || 0;
      const selected = textarea.value.slice(start, end) || "text";
      const cmd = btn.getAttribute("data-rte-cmd");
      let replacement = selected;
      if (cmd === "bold") replacement = `**${selected}**`;
      else if (cmd === "italic") replacement = `_${selected}_`;
      else if (cmd === "list") replacement = `\n• ${selected}`;
      else if (cmd === "link") replacement = `[${selected}](https://)`;
      textarea.setRangeText(replacement, start, end, "end");
      textarea.focus();
    });
  });
}

export function renderRichTextToolbar(targetTextareaName: string): string {
  return `
    <div class="flex items-center gap-1 mb-1 bg-slate-50 border border-slate-200 rounded-[3px] px-2 py-1">
      <button type="button" data-rte-cmd="bold" data-rte-target="${targetTextareaName}" class="px-2 py-0.5 text-[11px] font-bold text-slate-700 hover:bg-white rounded-[3px] cursor-pointer" title="Bold"><i class="fa-solid fa-bold"></i></button>
      <button type="button" data-rte-cmd="italic" data-rte-target="${targetTextareaName}" class="px-2 py-0.5 text-[11px] font-bold text-slate-700 hover:bg-white rounded-[3px] cursor-pointer" title="Italic"><i class="fa-solid fa-italic"></i></button>
      <button type="button" data-rte-cmd="list" data-rte-target="${targetTextareaName}" class="px-2 py-0.5 text-[11px] font-bold text-slate-700 hover:bg-white rounded-[3px] cursor-pointer" title="Bullet List"><i class="fa-solid fa-list-ul"></i></button>
      <button type="button" data-rte-cmd="link" data-rte-target="${targetTextareaName}" class="px-2 py-0.5 text-[11px] font-bold text-slate-700 hover:bg-white rounded-[3px] cursor-pointer" title="Insert Link"><i class="fa-solid fa-link"></i></button>
      <span class="text-[10px] text-slate-400 ml-auto">Rich Text</span>
    </div>
  `;
}

export function renderHomeManagerView(opts: {
  workspace: HTMLElement;
  topBarTitle: HTMLElement;
  showToast: (msg: string) => void;
  updateNavBadges: () => void;
  onGoToHeroes: () => void;
  onGoToNews: () => void;
}) {
  const { workspace, topBarTitle, showToast, updateNavBadges } = opts;
  const lang = getCurrentLang();
  const isAm = lang === "አማ";
  topBarTitle.textContent = isAm ? "የመነሻ ገጽ አስተዳዳሪ" : "Home Page Manager";

  const draw = () => {
    const content = adminStore.getContent();
    const promos = adminStore.getHeroPromotions();
    const rotSlides = adminStore.getHomeHeroSlides(false);
    const homeHero = adminStore.getHeroes().find((h) => h.id === "home")!;
    const featuredNews = adminStore.getNews().filter((n) => n.status === "Published").slice(0, 4);

    workspace.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-[3px] p-4">
          <div>
            <h2 class="text-sm sm:text-base font-bold text-slate-900">Home Page Manager (10s Hero Rotation, Promotions &amp; Counters)</h2>
            <p class="text-xs text-slate-500">Manage live homepage hero media, slow-motion video, stat counters, and rotating promotional banners.</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <a href="/" target="_blank" class="px-3 py-1.5 rounded-[3px] border border-slate-300 hover:border-[#00158a] text-xs font-bold text-slate-700 hover:text-[#00158a] no-underline">
              Preview Home ↗
            </a>
            <button type="button" id="hm-edit-hero-btn" class="px-3.5 py-1.5 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white text-xs font-bold cursor-pointer">
              Edit Main Hero
            </button>
          </div>
        </div>

        <!-- Homepage Stat Counters + Primary Hero Quick Summary -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form id="hm-stats-form" class="lg:col-span-5 bg-white border border-slate-200 rounded-[3px] p-4 space-y-3">
            <div class="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">Federation Stat Counters</h3>
              <span class="text-[10px] text-slate-400">Shown on About &amp; Home</span>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-semibold text-slate-700 mb-1">Members Count</label>
                <input name="statMembers" value="${esc(content.statMembers)}" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-[3px] text-xs" />
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-700 mb-1">Associations Count</label>
                <input name="statAssociations" value="${esc(content.statAssociations)}" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-[3px] text-xs" />
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-700 mb-1">Founding Unions</label>
                <input name="statUnions" value="${esc(content.statUnions)}" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-[3px] text-xs" />
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-700 mb-1">Certification Date</label>
                <input name="statDate" value="${esc(content.statDate)}" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-[3px] text-xs" />
              </div>
            </div>
            <button type="submit" class="w-full py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white text-xs font-bold cursor-pointer">
              Save Stat Counters
            </button>
          </form>

          <div class="lg:col-span-7 bg-white border border-slate-200 rounded-[3px] p-4 space-y-3">
            <div class="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">Live 10-Second Hero Rotation Queue (${rotSlides.length} Slides)</h3>
              <button type="button" id="hm-jump-news" class="text-[11px] font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-0 p-0">Manage News Highlights &rarr;</button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              ${rotSlides
                .map(
                  (s, i) => `
                <div class="border border-slate-200 rounded-[3px] p-2.5 flex items-center gap-2.5 bg-slate-50/50">
                  <img src="${esc(s.image)}" alt="" class="w-12 h-10 object-cover rounded-[3px] border border-slate-200 shrink-0" />
                  <div class="min-w-0 flex-1">
                    <span class="inline-block text-[9px] font-bold uppercase text-[#00158a]">#${i + 1} • ${esc(s.source)}</span>
                    <div class="text-xs font-bold text-slate-900 truncate">${esc(s.title)}</div>
                  </div>
                </div>`
                )
                .join("")}
            </div>
            <div class="text-[11px] text-slate-500">
              Main Hero: <strong>${esc(homeHero.title)}</strong> • Featured News Cards: <strong>${featuredNews.length} published</strong>
            </div>
          </div>
        </div>

        <!-- Promotional Banners & Slow-Motion Video Slides -->
        <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 space-y-4">
          <h3 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">Promotional Banners &amp; Slow-Motion Video Slides</h3>
          <form id="hm-promo-form" class="bg-slate-50 border border-slate-200 rounded-[3px] p-3.5 space-y-3">
            <div>
              <input name="promoTitle" required placeholder="${isAm ? "ርዕስ (አማርኛ)" : "Headline (English)"}" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-[3px] text-xs" />
            </div>
            <div class="grid sm:grid-cols-3 gap-3">
              <select name="mediaType" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-[3px] text-xs">
                <option value="image">Image (Slow-Motion Pan)</option>
                <option value="video">Slow-Motion Video (.mp4 / .webm)</option>
              </select>
              <input name="image" value="/images/about_hero_fleet.jpg" placeholder="Poster Image URL" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-[3px] text-xs" />
              <input name="videoUrl" placeholder="Video URL (optional .mp4)" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-[3px] text-xs" />
            </div>
            <div class="grid sm:grid-cols-2 gap-3">
              <input name="promoCtaLabel" value="${isAm ? "አሁን ያመልክቱ" : "Apply Now"}" placeholder="${isAm ? "የቁልፍ ጽሑፍ (አማርኛ)" : "CTA Label (English)"}" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-[3px] text-xs" />
              <select name="ctaHref" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-[3px] text-xs">
                <option value="/membership">Membership (/membership)</option>
                <option value="/services">Services (/services)</option>
                <option value="/news">News (/news)</option>
                <option value="/vacancies">Vacancies (/vacancies)</option>
              </select>
            </div>
            <div class="flex justify-end">
              <button type="submit" class="px-4 py-1.5 rounded-[3px] bg-[#00158a] text-white text-xs font-bold cursor-pointer">+ Add Promotion Slide</button>
            </div>
          </form>

          <div class="space-y-2">
            ${promos
              .map(
                (p) => `
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 border border-slate-200 rounded-[3px]">
                <div class="min-w-0">
                  <span class="px-2 py-0.5 rounded-[3px] text-[10px] font-bold uppercase ${p.active ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-slate-100 text-slate-500"}">${p.active ? "Active" : "Paused"}</span>
                  <span class="ml-2 text-xs font-bold text-slate-900">${esc(isAm ? p.titleAm || p.titleEng : p.titleEng)}</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <button type="button" data-hm-toggle="${esc(p.id)}" class="px-2.5 py-1 rounded-[3px] border border-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer">${p.active ? "Pause" : "Activate"}</button>
                  <button type="button" data-hm-del="${esc(p.id)}" class="px-2.5 py-1 rounded-[3px] border border-rose-200 bg-rose-50 text-[11px] font-bold text-rose-700 cursor-pointer">Delete</button>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    workspace.querySelector("#hm-edit-hero-btn")?.addEventListener("click", opts.onGoToHeroes);
    workspace.querySelector("#hm-jump-news")?.addEventListener("click", opts.onGoToNews);

    workspace.querySelector<HTMLFormElement>("#hm-stats-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const sForm = e.currentTarget as HTMLFormElement;
      if (!validateFormRules(sForm, [
        { name: "statMembers", label: "Members Counter", required: true, minLength: 1 },
        { name: "statAssociations", label: "Associations Counter", required: true, minLength: 1 },
        { name: "statUnions", label: "Founding Unions Counter", required: true, minLength: 1 },
        { name: "statDate", label: "Certification Date", required: true, minLength: 3 },
      ])) return;
      const fd = new FormData(sForm);
      adminStore.saveContent({
        ...adminStore.getContent(),
        statMembers: String(fd.get("statMembers") || "6,652+").trim(),
        statAssociations: String(fd.get("statAssociations") || "17+").trim(),
        statUnions: String(fd.get("statUnions") || "39+").trim(),
        statDate: String(fd.get("statDate") || "May 12, 2018").trim(),
      });
      adminStore.addLog("Content", "UPDATE", "Homepage stat counters updated");
      showToast("Homepage stat counters updated");
      draw();
    });

    workspace.querySelector<HTMLFormElement>("#hm-promo-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const pForm = e.currentTarget as HTMLFormElement;
      if (!validateFormRules(pForm, [
        { name: "promoTitle", label: isAm ? "ርዕስ" : "Promotion Title", required: true, minLength: 3 },
        { name: "image", label: "Poster Image URL", type: "url", allowRelativeUrl: true },
        { name: "videoUrl", label: "Video URL", type: "url", allowRelativeUrl: true },
      ])) return;
      const fd = new FormData(pForm);
      const promoTitleVal = String(fd.get("promoTitle") || "").trim();
      const ctaVal = String(fd.get("promoCtaLabel") || (isAm ? "ተጨማሪ ይመልከቱ" : "Learn More")).trim();
      const [titlePair, ctaPair] = await translateMissingCounterparts(
        [
          { eng: isAm ? "" : promoTitleVal, am: isAm ? promoTitleVal : "" },
          { eng: isAm ? "" : ctaVal, am: isAm ? ctaVal : "" },
        ],
        lang
      );
      adminStore.addHeroPromotion({
        id: `promo-${Date.now()}`,
        badgeEng: "Promotion",
        badgeAm: "ልዩ ማስተዋወቂያ",
        titleEng: titlePair.eng,
        titleAm: titlePair.am,
        mediaType: fd.get("mediaType") === "video" ? "video" : "image",
        image: String(fd.get("image") || "/images/about_hero_fleet.jpg").trim(),
        videoUrl: String(fd.get("videoUrl") || "").trim(),
        ctaLabelEng: ctaPair.eng,
        ctaLabelAm: ctaPair.am,
        ctaHref: String(fd.get("ctaHref") || "/membership").trim(),
        active: true,
      });
      updateNavBadges();
      showToast(isAm ? "ማስተዋወቂያው ወደ መነሻ ገጽ ተጨምሯል" : "Promotion slide posted to Home Hero");
      draw();
    });

    workspace.querySelectorAll<HTMLButtonElement>("[data-hm-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = adminStore.getHeroPromotions().find((x) => x.id === btn.dataset.hmToggle);
        if (p) {
          adminStore.updateHeroPromotion(p.id, { active: !p.active });
          showToast(p.active ? "Promotion paused" : "Promotion activated");
          draw();
        }
      });
    });

    workspace.querySelectorAll<HTMLButtonElement>("[data-hm-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.hmDel!;
        openConfirmDialog({
          root: workspace,
          title: "Delete Promotion Slide",
          message: "Remove this promotion slide from the Home Hero rotation?",
          onConfirm: () => {
            adminStore.deleteHeroPromotion(id);
            showToast("Promotion deleted");
            draw();
          },
        });
      });
    });
  };

  draw();
}

export function renderDocumentsAndGalleryView(opts: {
  workspace: HTMLElement;
  topBarTitle: HTMLElement;
  openModal: (title: string, fieldsHtml: string, onSubmit: (fd: FormData) => Promise<void>) => void;
  showToast: (msg: string) => void;
  updateNavBadges: () => void;
}) {
  const { workspace, topBarTitle, openModal, showToast, updateNavBadges } = opts;
  const lang = getCurrentLang();
  const isAm = lang === "አማ";
  topBarTitle.textContent = isAm ? "ሰነዶች እና ማዕከለ-ስዕላት" : "Documents & Gallery";
  let activeTab: "documents" | "gallery" = "documents";

  const draw = () => {
    const docs = adminStore.getDocuments();
    const gallery = adminStore.getGallery();

    workspace.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-[3px] p-4">
          <div class="inline-flex bg-slate-100 p-1 rounded-[3px] border border-slate-200">
            <button type="button" data-mtab="documents" class="px-3.5 py-1.5 rounded-[3px] text-xs font-bold cursor-pointer ${activeTab === "documents" ? "bg-[#00158a] text-white" : "text-slate-600"}">
              <i class="fa-solid fa-file-pdf mr-1"></i> Documents &amp; Laws (${docs.length})
            </button>
            <button type="button" data-mtab="gallery" class="px-3.5 py-1.5 rounded-[3px] text-xs font-bold cursor-pointer ${activeTab === "gallery" ? "bg-[#00158a] text-white" : "text-slate-600"}">
              <i class="fa-solid fa-photo-film mr-1"></i> Photo &amp; Video Gallery (${gallery.length})
            </button>
          </div>
          <div class="flex items-center gap-2">
            <a href="${activeTab === "documents" ? "/documents" : "/gallery"}" target="_blank" class="px-3 py-1.5 rounded-[3px] border border-slate-300 text-xs font-bold text-slate-700 hover:border-[#00158a] no-underline">
              Preview Page ↗
            </a>
            <button type="button" id="btn-add-media-item" class="px-3.5 py-1.5 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white text-xs font-bold cursor-pointer">
              + ${activeTab === "documents" ? "New Document" : "New Gallery Item"}
            </button>
          </div>
        </div>

        ${
          activeTab === "documents"
            ? `
          <div class="bg-white border border-slate-200 rounded-[3px] overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                    <th class="py-3 px-4 w-12">#</th>
                    <th class="py-3 px-4">Document Title</th>
                    <th class="py-3 px-4">Category</th>
                    <th class="py-3 px-4">Format / Size</th>
                    <th class="py-3 px-4 text-center">Status</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${docs
                    .map(
                      (d, idx) => `
                    <tr class="hover:bg-slate-50/60">
                      <td class="py-3 px-4 font-mono text-slate-400">${idx + 1}</td>
                      <td class="py-3 px-4">
                        <div class="font-bold text-slate-900">${esc(isAm ? d.titleAm || d.titleEng : d.titleEng)}</div>
                      </td>
                      <td class="py-3 px-4 text-slate-600">${esc(d.category)}</td>
                      <td class="py-3 px-4 font-mono text-slate-600">${esc(d.format)} • ${esc(d.size)}</td>
                      <td class="py-3 px-4 text-center">
                        <span class="px-2 py-0.5 rounded-[3px] text-[10px] font-bold ${d.status === "Published" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-slate-100 text-slate-500"}">${d.status}</span>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button type="button" data-edit-doc="${esc(d.id)}" class="px-2.5 py-1 text-slate-700 hover:text-[#00158a] font-bold cursor-pointer">Edit</button>
                          <button type="button" data-del-doc="${esc(d.id)}" class="px-2.5 py-1 text-rose-600 hover:text-rose-800 font-bold cursor-pointer">Delete</button>
                        </div>
                      </td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
        `
            : `
          <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            ${gallery
              .map(
                (g) => `
              <div class="bg-white border border-slate-200 rounded-[3px] overflow-hidden flex flex-col justify-between">
                <div>
                  <div class="h-32 sm:h-40 bg-slate-100 relative overflow-hidden">
                    ${
                      g.mediaType === "video"
                        ? `<video src="${esc(g.mediaUrl)}" class="w-full h-full object-cover" muted></video>`
                        : `<img src="${esc(g.mediaUrl)}" alt="${esc(g.titleEng)}" class="w-full h-full object-cover" />`
                    }
                    <span class="absolute top-2 right-2 px-2 py-0.5 rounded-[3px] bg-white/90 text-[#00158a] text-[10px] font-bold">${esc(g.mediaType.toUpperCase())}</span>
                  </div>
                  <div class="p-3">
                    <span class="text-[10px] font-bold text-[#00158a] uppercase">${esc(g.category)}</span>
                    <h4 class="text-xs sm:text-sm font-bold text-slate-900 truncate mt-0.5">${esc(isAm ? g.titleAm || g.titleEng : g.titleEng)}</h4>
                  </div>
                </div>
                <div class="px-3 py-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span class="font-semibold ${g.status === "Published" ? "text-emerald-700" : "text-slate-400"}">${g.status}</span>
                  <div class="flex items-center gap-2">
                    <button type="button" data-edit-gal="${esc(g.id)}" class="font-bold text-slate-700 hover:text-[#00158a] cursor-pointer">Edit</button>
                    <button type="button" data-del-gal="${esc(g.id)}" class="font-bold text-rose-600 hover:text-rose-800 cursor-pointer">Delete</button>
                  </div>
                </div>
              </div>`
              )
              .join("")}
          </div>
        `
        }
      </div>
    `;

    workspace.querySelectorAll<HTMLButtonElement>("[data-mtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.mtab === "gallery" ? "gallery" : "documents";
        draw();
      });
    });

    const openDocModal = (existing?: DocumentItem) => {
      const fields =
        (isAm
          ? `<div><label class="block text-xs font-semibold mb-1">የሰነዱ ርዕስ (አማርኛ)</label><input name="titleAm" required value="${esc(existing?.titleAm || existing?.titleEng || "")}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>`
          : `<div><label class="block text-xs font-semibold mb-1">Title (English)</label><input name="titleEng" required value="${esc(existing?.titleEng || existing?.titleAm || "")}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>`) +
        `<div class="grid sm:grid-cols-2 gap-3 pt-2">
          <div><label class="block text-xs font-semibold mb-1">Category</label><input name="category" value="${esc(existing?.category || "Latest Proclamation")}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Format</label><select name="format" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs"><option value="PDF" ${existing?.format !== "DOCX" ? "selected" : ""}>PDF</option><option value="DOCX" ${existing?.format === "DOCX" ? "selected" : ""}>DOCX</option></select></div>
        </div>
        <div><label class="block text-xs font-semibold mb-1">File URL / Path</label><input name="fileUrl" required value="${esc(existing?.fileUrl || "/documents/Labor_Proclamation_1156_2019.pdf")}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
        <div class="grid sm:grid-cols-3 gap-3">
          <div><label class="block text-xs font-semibold mb-1">Size</label><input name="size" value="${esc(existing?.size || "1.5 MB")}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Display Order</label><input name="sortOrder" type="number" value="${existing?.sortOrder ?? 1}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Status</label><select name="status" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs"><option value="Published" ${existing?.status !== "Draft" ? "selected" : ""}>Published</option><option value="Draft" ${existing?.status === "Draft" ? "selected" : ""}>Draft</option></select></div>
        </div>`;

      openModal(existing ? (isAm ? "ሰነድ አስተካክል" : "Edit Document") : (isAm ? "አዲስ ሰነድ ጨምር" : "Add Legal / Policy Document"), fields, async (fd) => {
        const titleInput = String(fd.get(isAm ? "titleAm" : "titleEng") || "").trim();
        const [titlePair] = await translateMissingCounterparts(
          [{ eng: isAm ? "" : titleInput, am: isAm ? titleInput : "" }],
          lang
        );
        const payload = {
          titleEng: titlePair.eng,
          titleAm: titlePair.am,
          category: String(fd.get("category") || "Policy").trim(),
          fileUrl: String(fd.get("fileUrl") || "").trim(),
          size: String(fd.get("size") || "1.5 MB").trim(),
          format: (fd.get("format") === "DOCX" ? "DOCX" : "PDF") as "PDF" | "DOCX",
          publishDate: existing?.publishDate || new Date().toISOString().slice(0, 10),
          sortOrder: Number(fd.get("sortOrder") || 1),
          status: (fd.get("status") === "Draft" ? "Draft" : "Published") as "Published" | "Draft",
        };
        if (existing) adminStore.updateDocument(existing.id, payload);
        else adminStore.addDocument({ id: `doc-${Date.now()}`, ...payload });
        updateNavBadges();
        showToast(existing ? (isAm ? "ሰነዱ ተሻሽሏል" : "Document updated") : (isAm ? "ሰነዱ ተጨምሯል" : "Document added"));
        draw();
      });
    };

    const openGalModal = (existing?: GalleryItem) => {
      const fields =
        (isAm
          ? `<div><label class="block text-xs font-semibold mb-1">ርዕስ (አማርኛ)</label><input name="titleAm" required value="${esc(existing?.titleAm || existing?.titleEng || "")}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
             <div><label class="block text-xs font-semibold mb-1">መግለጫ (አማርኛ)</label><textarea name="captionAm" rows="2" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs">${esc(existing?.captionAm || existing?.captionEng || "")}</textarea></div>`
          : `<div><label class="block text-xs font-semibold mb-1">Title (English)</label><input name="titleEng" required value="${esc(existing?.titleEng || existing?.titleAm || "")}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
             <div><label class="block text-xs font-semibold mb-1">Caption (English)</label><textarea name="captionEng" rows="2" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs">${esc(existing?.captionEng || existing?.captionAm || "")}</textarea></div>`) +
        `<div class="grid sm:grid-cols-2 gap-3 pt-2">
          <div><label class="block text-xs font-semibold mb-1">Media Type</label><select name="mediaType" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs"><option value="image" ${existing?.mediaType !== "video" ? "selected" : ""}>Photo (Image)</option><option value="video" ${existing?.mediaType === "video" ? "selected" : ""}>Video (.mp4 / .webm)</option></select></div>
          <div><label class="block text-xs font-semibold mb-1">Category</label><input name="category" value="${esc(existing?.category || "General Assembly")}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
        </div>
        <div><label class="block text-xs font-semibold mb-1">Image or Video URL</label><input name="mediaUrl" required value="${esc(existing?.mediaUrl || "/images/news_conference.jpg")}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
        <div class="grid sm:grid-cols-2 gap-3">
          <div><label class="block text-xs font-semibold mb-1">Display Order</label><input name="sortOrder" type="number" value="${existing?.sortOrder ?? 1}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Status</label><select name="status" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs"><option value="Published" ${existing?.status !== "Draft" ? "selected" : ""}>Published</option><option value="Draft" ${existing?.status === "Draft" ? "selected" : ""}>Draft</option></select></div>
        </div>`;

      openModal(existing ? (isAm ? "የማዕከለ-ስዕላት መረጃ አስተካክል" : "Edit Gallery Item") : (isAm ? "አዲስ ፎቶ / ቪዲዮ ጨምር" : "Add Photo / Video Item"), fields, async (fd) => {
        const titleInput = String(fd.get(isAm ? "titleAm" : "titleEng") || "").trim();
        const captionInput = String(fd.get(isAm ? "captionAm" : "captionEng") || "").trim();
        const [titlePair, captionPair] = await translateMissingCounterparts(
          [
            { eng: isAm ? "" : titleInput, am: isAm ? titleInput : "" },
            { eng: isAm ? "" : captionInput, am: isAm ? captionInput : "" },
          ],
          lang
        );
        const payload = {
          titleEng: titlePair.eng,
          titleAm: titlePair.am,
          captionEng: captionPair.eng,
          captionAm: captionPair.am,
          category: String(fd.get("category") || "Operations").trim(),
          mediaType: (fd.get("mediaType") === "video" ? "video" : "image") as "image" | "video",
          mediaUrl: String(fd.get("mediaUrl") || "").trim(),
          sortOrder: Number(fd.get("sortOrder") || 1),
          status: (fd.get("status") === "Draft" ? "Draft" : "Published") as "Published" | "Draft",
        };
        if (existing) adminStore.updateGalleryItem(existing.id, payload);
        else adminStore.addGalleryItem({ id: `gal-${Date.now()}`, ...payload });
        updateNavBadges();
        showToast(existing ? (isAm ? "ተሻሽሏል" : "Gallery item updated") : (isAm ? "ተጨምሯል" : "Gallery item added"));
        draw();
      });
    };

    workspace.querySelector("#btn-add-media-item")?.addEventListener("click", () => {
      if (activeTab === "documents") openDocModal();
      else openGalModal();
    });

    workspace.querySelectorAll<HTMLButtonElement>("[data-edit-doc]").forEach((b) => {
      b.addEventListener("click", () => openDocModal(adminStore.getDocuments().find((x) => x.id === b.dataset.editDoc)));
    });
    workspace.querySelectorAll<HTMLButtonElement>("[data-del-doc]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.delDoc!;
        openConfirmDialog({
          root: workspace,
          title: "Delete Document",
          message: "Are you sure you want to delete this downloadable document?",
          onConfirm: () => {
            adminStore.deleteDocument(id);
            updateNavBadges();
            showToast("Document deleted");
            draw();
          },
        });
      });
    });

    workspace.querySelectorAll<HTMLButtonElement>("[data-edit-gal]").forEach((b) => {
      b.addEventListener("click", () => openGalModal(adminStore.getGallery().find((x) => x.id === b.dataset.editGal)));
    });
    workspace.querySelectorAll<HTMLButtonElement>("[data-del-gal]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.delGal!;
        openConfirmDialog({
          root: workspace,
          title: "Delete Gallery Item",
          message: "Remove this media item from the public Gallery?",
          onConfirm: () => {
            adminStore.deleteGalleryItem(id);
            updateNavBadges();
            showToast("Gallery item removed");
            draw();
          },
        });
      });
    });
  };

  draw();
}

export function renderContactInquiriesView(opts: {
  workspace: HTMLElement;
  topBarTitle: HTMLElement;
  openModal: (title: string, fieldsHtml: string, onSubmit: (fd: FormData) => Promise<void>) => void;
  showToast: (msg: string) => void;
  updateNavBadges: () => void;
  apiFn: (path: string, opts?: RequestInit) => Promise<any>;
  getCsrf: () => string;
}) {
  const { workspace, topBarTitle, openModal, showToast, updateNavBadges, apiFn, getCsrf } = opts;
  topBarTitle.textContent = "Contact Inquiries";
  let statusFilter: "all" | "New" | "Read" | "Replied" = "all";
  let items: ContactInquiryItem[] = [];
  let loading = true;
  let loadError = "";

  const fromApi = (row: any): ContactInquiryItem => ({
    id: String(row.id),
    fullName: String(row.full_name || ""),
    email: String(row.email || ""),
    phone: String(row.phone || ""),
    subject: String(row.subject || "Website Contact Form"),
    message: String(row.message || ""),
    status: ({ NEW: "New", READ: "Read", REPLIED: "Replied" } as Record<string, ContactInquiryItem["status"]>)[String(row.status || "NEW").toUpperCase()] || "New",
    submittedAt: row.submitted_at ? new Date(row.submitted_at).toLocaleString() : "",
    adminNote: String(row.admin_note || ""),
  });

  const refresh = async () => {
    loading = true;
    loadError = "";
    draw();
    try {
      const result = await apiFn("/admin/contact-inquiries");
      items = Array.isArray(result.items) ? result.items.map(fromApi) : [];
      adminStore.saveInquiries(items);
    } catch (error) {
      loadError = error instanceof Error ? error.message : "Unable to load contact inquiries.";
      items = [];
    } finally {
      loading = false;
      updateNavBadges();
      draw();
    }
  };

  const draw = () => {
    const all = items;
    const list = statusFilter === "all" ? all : all.filter((i) => i.status === statusFilter);
    const badgeClass = (st: ContactInquiryItem["status"]) =>
      st === "New"
        ? "bg-amber-50 text-amber-800 border-amber-200"
        : st === "Replied"
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : "bg-blue-50 text-[#00158a] border-blue-200";

    workspace.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-[3px] p-4">
          <div>
            <h2 class="text-sm sm:text-base font-bold text-slate-900">Contact Inquiries Inbox</h2>
            <p class="text-xs text-slate-500">Messages submitted through the public Contact page.</p>
          </div>
          <div class="flex items-center gap-2">
            <select id="inq-status-filter" class="px-3 py-1.5 border border-slate-300 rounded-[3px] text-xs font-semibold bg-white">
              <option value="all" ${statusFilter === "all" ? "selected" : ""}>All (${all.length})</option>
              <option value="New" ${statusFilter === "New" ? "selected" : ""}>New (${all.filter((x) => x.status === "New").length})</option>
              <option value="Read" ${statusFilter === "Read" ? "selected" : ""}>Read (${all.filter((x) => x.status === "Read").length})</option>
              <option value="Replied" ${statusFilter === "Replied" ? "selected" : ""}>Replied (${all.filter((x) => x.status === "Replied").length})</option>
            </select>
            <button type="button" id="inq-refresh" class="px-3 py-1.5 rounded-[3px] border border-slate-300 text-xs font-bold text-slate-700 hover:border-[#00158a]">Refresh</button>
            <a href="/contact" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-[3px] border border-slate-300 text-xs font-bold text-slate-700 hover:border-[#00158a] no-underline">Contact Page ↗</a>
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-[3px] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                  <th class="py-3 px-4 w-12">#</th><th class="py-3 px-4">Sender</th><th class="py-3 px-4">Message</th><th class="py-3 px-4 text-center">Status</th><th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${loading
                  ? `<tr><td colspan="5" class="py-10 text-center text-slate-500"><i class="fa-solid fa-circle-notch fa-spin mr-2"></i>Loading contact messages…</td></tr>`
                  : loadError
                    ? `<tr><td colspan="5" class="py-10 text-center text-rose-700">${esc(loadError)} <button type="button" id="inq-retry" class="ml-2 underline font-bold">Retry</button></td></tr>`
                    : list.length === 0
                      ? `<tr><td colspan="5" class="py-10 text-center text-slate-400">No contact inquiries found.</td></tr>`
                      : list.map((inq, idx) => `
                        <tr class="hover:bg-slate-50/60">
                          <td class="py-3 px-4 font-mono text-slate-400">${idx + 1}</td>
                          <td class="py-3 px-4"><div class="font-bold text-slate-900">${esc(inq.fullName)}</div><div class="text-[11px] text-slate-500">${esc(inq.email)} • ${esc(inq.phone)}</div><div class="text-[10px] text-slate-400 font-mono">${esc(inq.submittedAt)}</div></td>
                          <td class="py-3 px-4 max-w-md"><div class="font-semibold text-slate-800">${esc(inq.subject)}</div><p class="text-[11px] text-slate-600 line-clamp-2 mt-0.5">${esc(inq.message)}</p></td>
                          <td class="py-3 px-4 text-center"><span class="px-2 py-0.5 rounded-[3px] border text-[10px] font-bold ${badgeClass(inq.status)}">${inq.status}</span></td>
                          <td class="py-3 px-4 text-right"><div class="flex items-center justify-end gap-1.5"><button type="button" data-view-inq="${esc(inq.id)}" class="px-2.5 py-1 text-[#00158a] font-bold cursor-pointer">Manage</button><button type="button" data-del-inq="${esc(inq.id)}" class="px-2.5 py-1 text-rose-600 font-bold cursor-pointer">Delete</button></div></td>
                        </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    workspace.querySelector("#inq-status-filter")?.addEventListener("change", (e) => {
      statusFilter = (e.target as HTMLSelectElement).value as typeof statusFilter;
      draw();
    });
    workspace.querySelector("#inq-refresh")?.addEventListener("click", () => void refresh());
    workspace.querySelector("#inq-retry")?.addEventListener("click", () => void refresh());

    workspace.querySelectorAll<HTMLButtonElement>("[data-view-inq]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const inq = items.find((x) => x.id === btn.dataset.viewInq);
        if (!inq) return;
        const fields = `
          <div class="p-3 bg-slate-50 border border-slate-200 rounded-[3px] text-xs space-y-1">
            <div><strong>From:</strong> ${esc(inq.fullName)} (${esc(inq.email)} • ${esc(inq.phone)})</div>
            <div><strong>Date:</strong> ${esc(inq.submittedAt)}</div>
            <div class="pt-1 text-slate-700 whitespace-pre-wrap">${esc(inq.message)}</div>
          </div>
          <div><label class="block text-xs font-semibold mb-1">Inquiry Status</label><select name="status" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs"><option value="New" ${inq.status === "New" ? "selected" : ""}>New</option><option value="Read" ${inq.status === "Read" ? "selected" : ""}>Read</option><option value="Replied" ${inq.status === "Replied" ? "selected" : ""}>Replied</option></select></div>
          <div><label class="block text-xs font-semibold mb-1">Secretariat Response Notes</label><textarea name="adminNote" rows="3" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs">${esc(inq.adminNote || "")}</textarea></div>
        `;
        openModal(`Inquiry: ${inq.fullName}`, fields, async (fd) => {
          const nextStatus = String(fd.get("status") || "Read") as ContactInquiryItem["status"];
          const adminNote = String(fd.get("adminNote") || "").trim();
          await apiFn(`/admin/contact-inquiries/${encodeURIComponent(inq.id)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "X-CSRF-Token": getCsrf() },
            body: JSON.stringify({ status: nextStatus, adminNote }),
          });
          inq.status = nextStatus;
          inq.adminNote = adminNote;
          adminStore.saveInquiries(items);
          updateNavBadges();
          showToast("Inquiry status updated");
          draw();
        });
      });
    });

    workspace.querySelectorAll<HTMLButtonElement>("[data-del-inq]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.delInq!;
        openConfirmDialog({
          root: workspace,
          title: "Delete Contact Inquiry",
          message: "Permanently remove this contact inquiry from the inbox?",
          onConfirm: async () => {
            await apiFn(`/admin/contact-inquiries/${encodeURIComponent(id)}`, {
              method: "DELETE",
              headers: { "X-CSRF-Token": getCsrf() },
            });
            items = items.filter((item) => item.id !== id);
            adminStore.saveInquiries(items);
            updateNavBadges();
            showToast("Inquiry deleted");
            draw();
          },
        });
      });
    });
  };

  void refresh();
}
