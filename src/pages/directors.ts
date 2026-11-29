import { renderNavbar, renderFooter } from "../layout";
import { adminStore, type BoardMemberItem } from "../adminStore";

type Lang = "ENG" | "አማ";
const esc = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));

function boardCard(member: BoardMemberItem, lang: Lang, index: number): string {
  const isAm = lang === "አማ";
  const name = isAm ? member.nameAm : member.nameEng;
  const role = isAm ? (member.roleBadgeAm || member.roleAm) : (member.roleBadgeEng || member.roleEng);
  const description = isAm ? member.descAm : member.descEng;
  const image = member.image || "/images/placeholder_avatar.svg";
  return `
    <article class="etef-director-card">
      <div class="etef-director-photo ${member.isPlaceholder ? "is-placeholder" : ""}">
        <img src="${esc(image)}" alt="${esc(name)}" loading="lazy" onerror="this.src='/images/placeholder_avatar.svg'" />
      </div>
      <div class="etef-director-copy">
        <span class="etef-director-role">${esc(role)}</span>
        <h2>${esc(name)}</h2>
        <p>${esc(description)}</p>
        <button type="button" class="etef-director-bio bio-modal-trigger" data-bio="${esc(member.bioKey)}">
          ${isAm ? "የሕይወት ታሪክ ይመልከቱ" : "View biography"}
          <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </button>
      </div>
    </article>
  `;
}

function render(lang: Lang): string {
  const isAm = lang === "አማ";
  const board = adminStore.getBoard();
  const heading = isAm ? "የዳይሬክተሮች ክፍል" : "Directors’ Room";
  return `
    ${renderNavbar("/directors", lang)}
    <main class="etef-interior-main">
      <header class="etef-page-masthead">
        <div class="etef-page-masthead-inner">
          <nav class="etef-breadcrumb" aria-label="Breadcrumb"><a href="/">${isAm ? "መነሻ" : "Home"}</a><span aria-hidden="true">/</span><span>${heading}</span></nav>
          <p class="etef-eyebrow">${isAm ? "አመራርና ተቋማዊ አስተዳደር" : "LEADERSHIP & GOVERNANCE"}</p>
          <h1>${heading}</h1>
          <p class="etef-page-lead">${isAm ? "የፌዴሬሽኑን ስትራቴጂያዊ አቅጣጫ እና ተቋማዊ አስተዳደር የሚመሩ የዳይሬክተሮች ቦርድ አባላት።" : "Meet the elected Board of Directors responsible for the Federation’s strategic direction and institutional governance."}</p>
        </div>
      </header>
      <section class="etef-content-section etef-directors-section">
        <div class="etef-section-heading-row">
          <div><p class="etef-eyebrow">${isAm ? "የፌዴሬሽኑ አመራር" : "ETEF LEADERSHIP"}</p><h2>${isAm ? "የዳይሬክተሮች ቦርድ" : "Board of Directors"}</h2></div>
          <p class="etef-item-count">${board.length} ${isAm ? "አባላት" : board.length === 1 ? "member" : "members"}</p>
        </div>
        <div class="etef-directors-grid">${board.length ? board.map((m, i) => boardCard(m, lang, i)).join("") : `<p class="etef-empty-state">${isAm ? "የአመራር መረጃ በቅርቡ ይገኛል።" : "Leadership information will be published here."}</p>`}</div>
      </section>
    </main>
    ${renderFooter(lang)}
  `;
}

export default {
  title: { ENG: "Directors’ Room | Ethiopian Transport Employers’ Federation", "አማ": "የዳይሬክተሮች ክፍል | ኢትራአፌ" },
  markup: (lang: Lang) => render(lang),
};
