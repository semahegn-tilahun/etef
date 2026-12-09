// Homepage content is loaded from the public API; editing requires an authenticated server session.
// Use the same-origin Vite proxy locally; set an explicit API origin for separately hosted production deployments.
import {
  adminStore,
  setAdminStoreCsrfToken,
  syncAdminStoreFromBackend,
  HeroItem,
  ServiceItem,
  NewsItem,
  VacancyItem,
  PartnerItem,
  FaqItem,
  MemberItem,
  ContentSettings,
} from './adminStore';
import { getCurrentLang, setCurrentLang, type Lang } from './i18n';
import { resolvePartnerWebsite } from './partnersData';
import { translateMissingCounterparts, translateElementTree } from './translator';
import { isValidEmail, isValidPhone, isValidUrlOrPath, validateFormRules } from './formValidation';
import {
  showFlashToast,
  openLeaveAuthConfirmModal,
  installAuthPageLeaveGuard,
  acquireModalLock,
  requestModalCloseWithGuard,
  type FlashToastType,
} from './portalUi';
import {
  renderForgotPasswordScreen,
  renderResetPasswordScreen,
  renderProfileSecurityView,
  type AdminUser,
} from './adminProfileSecurity';
import {
  openConfirmDialog,
  wireBilingualAndRichText,
  renderRichTextToolbar,
  renderHomeManagerView,
  renderDocumentsAndGalleryView,
  renderContactInquiriesView,
  initMediaDropzones,
} from './adminExtraModules';

const API = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');

export type Block = {
  title: string;
  intro?: string;
  subtitle?: string;
  items?: { title: string; description?: string; logo?: string }[];
};

const escapeHtml = (s: unknown) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c)
  );

export const fallback: Record<string, Block> = {
  hero: {
    title: "A stronger voice for Ethiopia's transport employers.",
    subtitle:
      'Connecting transport employers, protecting member interests and supporting a stronger, sustainable and peaceful transport industry.',
  },
  coverage: {
    title: 'Comprehensive Transport Sub-Sector Coverage',
    intro: 'Representing commercial freight, passenger transit, multimodal logistics, and city transport operators.',
  },
  services: {
    title: 'Our Services',
    intro: 'Working together for a stronger, more resilient transport industry.',
    items: [
      {
        title: 'Legal Representation & Court Defense',
        description:
          'Defending member transport employers before judicial courts, tribunals, and ministerial arbitration boards.',
      },
      {
        title: 'Collective Bargaining & Labor Conciliation',
        description:
          'Structured negotiations under Proclamation 1156/2012 fostering workplace stability and commercial viability.',
      },
      {
        title: 'Court Representation & Legal Support',
        description:
          'Direct legal representation before courts, collective agreement advisory, and legal defense of transport employers.',
      },
      {
        title: 'Executive Training & Capacity Building',
        description:
          'Accredited curriculum in fleet telematics, commercial defensive driving, cold-chain operations, and HAZMAT safety.',
      },
      {
        title: 'Policy Reform & Tariff Modernization',
        description:
          'Empirical rate advocacy, tariff reviews with federal commissions, and import duty relief on spare parts.',
      },
      {
        title: 'Cross-Border Transit Protocols',
        description:
          'Reciprocal bilateral transit permits, COMESA Yellow Card insurance, and harmonized axle-load standards.',
      },
    ],
  },
  partners: {
    title: 'Our Partners',
    intro: 'Strategic institutional and commercial partners driving Ethiopia’s transport sector forward.',
    items: [
      { title: 'Commercial Bank of Ethiopia', logo: '/images/sponsors/partner_cbe.png' },
      { title: 'Ethiopian Roads Administration', logo: '/images/partner_era.png' },
      { title: 'Ministry of Transport and Logistics', logo: '/images/partner_mot.png' },
      { title: 'Addis Ababa Transport Bureau', logo: '/images/partner_aartb.png' },
      { title: 'Oromia Freight Transporters', logo: '/images/partner_oromia_freight.png' },
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    intro:
      'Find authoritative answers regarding ETEF membership criteria, policy and regulatory advocacy,  and transport sector services.',
    items: [
      {
        title: 'What is ETEF and what is its statutory mandate?',
        description:
          'The Ethiopian Transport Employers Federation (ETEF) is the apex federation representing commercial transport employers, freight carriers, passenger transit operators, and regional associations across Ethiopia under FDRE Constitution Article 31 and Labor Proclamation No. 1156/2012.',
      },
      {
        title: 'Who is eligible to join ETEF and what are the member tiers?',
        description:
          'Membership is open to commercial dry and liquid cargo associations, cross-country passenger bus fleets, city transit operators, multimodal logistics providers, and private fleet sectors.',
      },
      {
        title: 'What legal protection and court advocacy does ETEF provide to members?',
        description:
          'ETEF maintains an experienced Legal Directorate providing direct representation before federal and regional judicial courts, administrative tribunals, and arbitration boards.',
      },
      {
        title: 'What core services does ETEF provide for transport employer associations?',
        description:
          'ETEF provides court representation, collective bargaining negotiation, market networking, training on Kaizen and labor law, tax advisory, and policy advocacy.',
      },
      {
        title: 'How are collective bargaining agreements (CBAs) negotiated?',
        description:
          'Under Labor Proclamation No. 1156/2012, ETEF serves as the authorized employer representative in negotiations with transport labor syndicates.',
      },
      {
        title: 'How does ETEF advocate regarding fuel subsidies, tariffs, and taxation?',
        description:
          'ETEF participates actively in national tariff review commissions and Ministry of Transport task forces advocating for fair freight rates and spare parts relief.',
      },
      {
        title: 'What professional training and capacity-building programs are available?',
        description:
          'Through our Training and Research Institute, ETEF delivers accredited modules in defensive commercial driving, fleet telematics management, and HAZMAT safety.',
      },
    ],
  },
};

async function api(path: string, init: RequestInit = {}) {
  let r: Response;
  try {
    r = await fetch(API + path, { credentials: 'include', ...init });
  } catch {
    throw new Error('Cannot reach API. Check network or backend server.');
  }
  const contentType = r.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`API returned ${r.status}.`);
  }
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(json.message || `Request failed (${r.status})`);
  return json;
}

// ============================================================================
// PUBLIC HOMEPAGE RENDERER
// ============================================================================

export async function renderHomeCms(root: HTMLElement) {
  const mount = root.querySelector<HTMLElement>('#homepage-cms-sections');
  if (!mount) return;
  const lang = getCurrentLang();
  const isAm = lang === 'አማ';

  const publishedServices = adminStore.getServices().filter((s) => s.status === 'Published');
  const serviceItems = publishedServices.length > 0
    ? publishedServices.map((s) => ({
        title: isAm ? s.titleAm || s.title : s.title,
        description: isAm ? s.descriptionAm || s.description : s.description,
      }))
    : fallback.services.items || [];

  const activePartners = adminStore.getPartners().filter((p) => p.status !== 'Draft');
  const partnerItems = activePartners.length > 0
    ? activePartners.map((p) => ({
        title: isAm ? p.nameAm || p.name : p.name,
        logo: p.logo,
      }))
    : fallback.partners.items || [];

  const publishedFaqs = adminStore.getFaqs().filter((f) => f.status === 'Published');
  const faqItems = publishedFaqs.length > 0
    ? publishedFaqs.map((f) => ({
        title: isAm ? f.questionAm || f.question : f.question,
        description: isAm ? f.answerAm || f.answer : f.answer,
      }))
    : fallback.faq.items || [];

  const service = { ...fallback.services, items: serviceItems };
  const partners = { ...fallback.partners, items: partnerItems };
  const faq = { ...fallback.faq, items: faqItems };

  mount.innerHTML = `
    <!-- Services Section (Commercial Nominees Two-Column Header Style) -->
    <section id="home-services" class="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- 2-Column Section Header -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-6">
          <div class="lg:col-span-6">
            <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              ${isAm ? 'ሁልጊዜም ምርጡን ተቋማዊ አገልግሎት እንሰጣለን' : 'We always provide the best statutory service'}
            </h2>
          </div>
          <div class="lg:col-span-6">
            <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
              ${isAm ? 'የፌዴሬሽኑ ዋና አገልግሎቶች' : 'Apex Federation Services'}
            </span>
            <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              ${escapeHtml(
                isAm
                  ? 'ለንግድ ትራንስፖርት አሠሪዎች ሁሉን አቀፍ የሕግ ከለላ፣ የጋራ ድርድር ማስማማት እና የገበያ ትስስር አገልግሎት።'
                  : service.intro ||
                      'Comprehensive legal defense, collective bargaining conciliation, and market networking for commercial transport employers.'
              )}
            </p>
          </div>
        </div>

        <hr class="border-slate-200 mt-2 mb-12" />

        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          ${(service.items || [])
            .map(
              (item, idx) => `
            <article class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 relative group overflow-hidden flex flex-col justify-between">
              <div>
                <div class="w-14 h-14 rounded-2xl bg-blue-50 text-[#00158a] flex items-center justify-center text-2xl mb-6 group-hover:bg-[#00158a] group-hover:text-white transition-all duration-300 shadow-2xs">
                  <i class="${
                    idx === 0
                      ? 'fa-solid fa-scale-balanced'
                      : idx === 1
                      ? 'fa-solid fa-gavel'
                      : idx === 2
                      ? 'fa-solid fa-satellite-dish'
                      : idx === 3
                      ? 'fa-solid fa-graduation-cap'
                      : idx === 4
                      ? 'fa-solid fa-coins'
                      : 'fa-solid fa-earth-africa'
                  }"></i>
                </div>
                <h3 class="font-bold text-slate-900 text-lg mb-3 group-hover:text-[#00158a] transition-colors">${escapeHtml(
                  item.title
                )}</h3>
                <p class="text-xs sm:text-sm leading-relaxed text-slate-600 font-normal">${escapeHtml(item.description)}</p>
              </div>
              <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <a href="/contact" class="text-xs font-bold text-[#00158a] hover:text-[#00106e] inline-flex items-center gap-1.5 transition-colors">
                  <span>Inquire Service</span>
                  <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                </a>
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ETEF Apex</span>
              </div>
              <div class="w-0 group-hover:w-full h-1 bg-[#00158a] transition-all duration-300 absolute bottom-0 left-0"></div>
            </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- Partners Section (Commercial Nominees Section Header + Auto-Spinning Ticker) -->
    <section id="home-partners" class="py-16 sm:py-20 bg-white overflow-hidden border-t border-slate-200/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- 2-Column Section Header -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-6">
          <div class="lg:col-span-6">
            <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Trusted Institutional Network
            </h2>
          </div>
          <div class="lg:col-span-6">
            <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
              Collaborative Ecosystem
            </span>
            <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              ${escapeHtml(
                partners.intro ||
                  'Public and commercial organizations working collaboratively across Ethiopia’s commercial transport industry.'
              )}
            </p>
          </div>
        </div>

        <hr class="border-slate-200 mt-2 mb-12" />

        <div class="etef-logo-marquee" aria-label="Partner organizations">
          <div class="etef-logo-track">
            ${[0, 1]
              .map(
                (index) =>
                  `<div class="etef-logo-group" ${index ? 'aria-hidden="true"' : ''}>` +
                  (partners.items || [])
                    .map((item) => {
                      const extUrl = resolvePartnerWebsite(item.title, item.logo);
                      return extUrl
                        ? `<a href="${escapeHtml(extUrl)}" target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${escapeHtml(item.title)}" class="etef-logo-item" ${index ? 'aria-hidden="true"' : ''} title="${escapeHtml(item.title)}">
                            <div class="etef-logo-thumb">
                              <img loading="lazy" src="${escapeHtml(item.logo || '/favicon.png')}" alt="${escapeHtml(item.title)}" onerror="this.src='/favicon.png'"/>
                            </div>
                          </a>`
                        : `<div class="etef-logo-item" ${index ? 'aria-hidden="true"' : ''} title="${escapeHtml(item.title)}">
                            <div class="etef-logo-thumb">
                              <img loading="lazy" src="${escapeHtml(item.logo || '/favicon.png')}" alt="${escapeHtml(item.title)}" onerror="this.src='/favicon.png'"/>
                            </div>
                          </div>`;
                    })
                    .join('') +
                  `</div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- Two-Column Interactive FAQ Section -->
    <section id="home-faq" class="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          
          <div class="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-blue-50 text-[#00158a] border border-blue-100">
              <i class="fa-solid fa-circle-question text-[#00158a]"></i>
              <span>Federation Knowledge Desk</span>
            </div>

            <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              ${escapeHtml(faq.title || 'Frequently Asked Questions')}
            </h2>

            <p class="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
              Find authoritative answers regarding ETEF membership criteria, policy and regulatory advocacy, and commercial transport sector services.
            </p>

            <!-- Direct Assistance Card -->
            <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-blue-50 text-[#00158a] flex items-center justify-center text-lg shrink-0">
                  <i class="fa-solid fa-headset"></i>
                </div>
                <div>
                  <h4 class="text-sm font-bold text-slate-900">Need direct answers?</h4>
                  <p class="text-xs text-slate-500">Contact our secretariat team directly</p>
                </div>
              </div>
              <div class="space-y-2 text-xs text-slate-600 pt-1">
                <div class="flex items-center gap-2">
                  <i class="fa-solid fa-phone text-[#00158a]"></i>
                  <a href="tel:+251980724573" class="hover:text-[#00158a] font-semibold">+251 980724573</a>
                </div>
                <div class="flex items-center gap-2">
                  <i class="fa-solid fa-envelope text-[#00158a]"></i>
                  <a href="mailto:ethtransfed@gmail.com" class="hover:text-[#00158a] font-semibold">ethtransfed@gmail.com</a>
                </div>
              </div>
              <div class="pt-2">
                <a href="/faq#inquiry-form" class="cn-pill-btn text-xs font-bold w-full justify-center shadow-xs">
                  <span>If you do not find your question — See More</span>
                  <i class="fa-solid fa-arrow-right text-[10px]"></i>
                </a>
              </div>
            </div>
          </div>

          <div class="lg:col-span-7 space-y-3.5" id="home-faq-accordions">
            <div class="flex items-center justify-between pb-2 border-b border-slate-200 mb-2">
              <span class="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Frequently Asked Transport Questions
              </span>
              <span class="text-xs font-bold text-[#00158a] bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                7 Core Q&amp;A
              </span>
            </div>

            ${(faq.items || [])
              .slice(0, 7)
              .map(
                (item, idx) => `
                <details class="etef-faq-card group bg-white border border-slate-200/90 hover:border-[#00158a]/50 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-200" ${
                  idx === 0 ? 'open' : ''
                }>
                  <summary class="cursor-pointer font-bold text-slate-900 list-none flex items-center justify-between gap-4 select-none">
                    <div class="flex items-center gap-3.5">
                      <span class="w-8 h-8 rounded-xl bg-blue-50 text-[#00158a] font-mono text-xs font-extrabold flex items-center justify-center shrink-0 border border-blue-100/80 group-open:bg-[#00158a] group-open:text-white transition-colors">
                        ${String(idx + 1).padStart(2, '0')}
                      </span>
                      <span class="text-sm sm:text-base text-slate-900 group-open:text-[#00158a] transition-colors">
                        ${escapeHtml(item.title)}
                      </span>
                    </div>
                    <span class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-[#00158a] flex items-center justify-center shrink-0 transition-transform duration-300 group-open:rotate-180">
                      <i class="fa-solid fa-chevron-down text-xs"></i>
                    </span>
                  </summary>
                  <div class="mt-4 pt-3.5 border-t border-slate-100 text-slate-600 text-xs sm:text-sm leading-relaxed pl-11 font-normal">
                    ${escapeHtml(item.description)}
                  </div>
                </details>`
              )
              .join('')}
          </div>

        </div>
      </div>
    </section>
  `;
}

// ============================================================================
// IMAGE FILE UPLOAD COMPONENT (Human-Centered File Uploader with Live Preview)
// ============================================================================

function renderImageUploadInput(
  id: string,
  label: string,
  currentVal: string = '',
  presetOptions: { label: string; value: string }[] = []
) {
  return `
    <div class="image-upload-component space-y-1.5" data-field-id="${id}">
      <div class="flex items-center justify-between">
        <label class="block text-xs font-semibold text-slate-800">${escapeHtml(label)}</label>
        ${
          presetOptions.length > 0
            ? `
          <select class="image-preset-picker text-[11px] text-primary-600 bg-transparent border-none cursor-pointer focus:outline-none hover:underline font-medium">
            <option value="">Or choose preset...</option>
            ${presetOptions
              .map(
                (p) => `<option value="${escapeHtml(p.value)}">${escapeHtml(p.label)}</option>`
              )
              .join('')}
          </select>`
            : ''
        }
      </div>

      <div class="image-drop-area relative border border-dashed border-slate-300 hover:border-primary-600 rounded-xl p-3 bg-slate-50/70 hover:bg-primary-50/20 transition-all text-center cursor-pointer group">
        <input type="file" accept="image/*" class="image-file-control absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
        <input type="hidden" name="${id}" class="image-hidden-input" value="${escapeHtml(currentVal)}" />

        <div class="image-preview-state ${currentVal ? '' : 'hidden'} flex items-center gap-3">
          <img src="${escapeHtml(
            currentVal || '/favicon.png'
          )}" class="image-preview-thumb w-12 h-12 object-cover rounded-lg border border-slate-200 bg-white shadow-2xs shrink-0" onerror="this.src='/favicon.png'"/>
          <div class="text-left flex-1 min-w-0">
            <p class="text-xs font-semibold text-slate-800 truncate image-file-label">Image attached</p>
            <p class="text-[11px] text-primary-600 font-medium mt-0.5">Click to replace image</p>
          </div>
          <button type="button" class="image-clear-btn z-20 w-7 h-7 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer" title="Remove image">
            <i class="fa-solid fa-xmark text-xs"></i>
          </button>
        </div>

        <div class="image-empty-state ${currentVal ? 'hidden' : ''} py-2.5">
          <i class="fa-solid fa-cloud-arrow-up text-lg text-slate-400 group-hover:text-primary-600 transition-colors mb-1 block"></i>
          <p class="text-xs font-medium text-slate-700">
            <span class="text-primary-600 font-semibold">Upload an image file</span> or drag and drop
          </p>
          <p class="text-[10px] text-slate-400 mt-0.5">PNG, JPG, WebP</p>
        </div>
      </div>
    </div>
  `;
}

function initImageUploaders(container: HTMLElement, onNotify?: (msg: string) => void) {
  container.querySelectorAll<HTMLElement>('.image-upload-component').forEach((comp) => {
    const fileInput = comp.querySelector<HTMLInputElement>('.image-file-control');
    const hiddenInput = comp.querySelector<HTMLInputElement>('.image-hidden-input');
    const previewState = comp.querySelector<HTMLElement>('.image-preview-state');
    const emptyState = comp.querySelector<HTMLElement>('.image-empty-state');
    const previewThumb = comp.querySelector<HTMLImageElement>('.image-preview-thumb');
    const fileLabel = comp.querySelector<HTMLElement>('.image-file-label');
    const clearBtn = comp.querySelector<HTMLButtonElement>('.image-clear-btn');
    const presetPicker = comp.querySelector<HTMLSelectElement>('.image-preset-picker');
    const dropArea = comp.querySelector<HTMLElement>('.image-drop-area');

    if (!fileInput || !hiddenInput || !previewState || !emptyState || !previewThumb) return;

    const handleImageFile = (file: File) => {
      if (file.size > 8 * 1024 * 1024) {
        if (onNotify) onNotify('Image file is too large (max 8MB).');
        else alert('Image file is too large (max 8MB).');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        hiddenInput.value = result;
        previewThumb.src = result;
        if (fileLabel) fileLabel.textContent = file.name;
        previewState.classList.remove('hidden');
        emptyState.classList.add('hidden');
      };
      reader.readAsDataURL(file);
    };

    dropArea?.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropArea.classList.add('border-[#00158a]', 'bg-[#eef5fd]');
    });
    dropArea?.addEventListener('dragleave', () => {
      dropArea.classList.remove('border-[#00158a]', 'bg-[#eef5fd]');
    });
    dropArea?.addEventListener('drop', (e) => {
      dropArea.classList.remove('border-[#00158a]', 'bg-[#eef5fd]');
      const dropped = e.dataTransfer?.files?.[0];
      if (dropped) {
        e.preventDefault();
        handleImageFile(dropped);
      }
    });

    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (file) handleImageFile(file);
    });

    clearBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      fileInput.value = '';
      hiddenInput.value = '';
      previewThumb.src = '';
      previewState.classList.add('hidden');
      emptyState.classList.remove('hidden');
      if (presetPicker) presetPicker.value = '';
    });

    presetPicker?.addEventListener('change', () => {
      if (presetPicker.value) {
        hiddenInput.value = presetPicker.value;
        previewThumb.src = presetPicker.value;
        if (fileLabel) fileLabel.textContent = presetPicker.options[presetPicker.selectedIndex].text;
        previewState.classList.remove('hidden');
        emptyState.classList.add('hidden');
      }
    });
  });
}

// ============================================================================
// LOGIN SCREEN (Clean, Modern, Monochromatic + Primary Blue)
// ============================================================================

export const loginMarkup = `
<section class="min-h-dvh bg-[#f8fafc] flex items-center justify-center p-4 font-sans text-slate-900">
  <div class="w-full max-w-sm bg-white p-7 sm:p-8 rounded-[3px] shadow-sm border border-slate-200">
    <form id="cms-login-form">
      <div class="text-center mb-6">
        <img src="/images/etef_logo_round.png" alt="ETEF Logo" class="w-14 h-14 mx-auto mb-3 rounded-full object-cover" />
        <span class="inline-block px-2 py-0.5 rounded-[3px] bg-[#eef5fd] text-[#00158a] text-[10px] font-bold uppercase tracking-wider mb-1">Secretariat Console</span>
        <h1 class="text-xl font-bold text-slate-900 tracking-tight">ETEF Admin</h1>
        <p class="text-slate-500 text-xs mt-1">Sign in to manage public pages &amp; operations</p>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Email</label>
          <input name="email" type="email" required autocomplete="username" placeholder="admin@example.org" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] transition-all font-medium" />
        </div>

        <div>
          <div class="flex items-center justify-between mb-1">
            <label class="block text-xs font-semibold text-slate-700">Password</label>
            <a href="/admin/forgot-password" id="cms-forgot-link" class="text-[11px] font-bold text-[#00158a] hover:underline">Forgot Password?</a>
          </div>
          <input name="password" type="password" required autocomplete="current-password" placeholder="••••••••••••" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] transition-all" />
        </div>
      </div>

      <div id="cms-login-error" class="text-rose-700 text-xs font-semibold mt-3 min-h-[1.25rem] text-center" role="alert"></div>

      <button id="cms-login-btn" type="submit" class="w-full mt-2 bg-[#00158a] hover:bg-[#00116e] text-white rounded-[3px] py-2.5 font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer">
        <span class="btn-text">Sign In</span>
        <span class="btn-spinner hidden"><i class="fa-solid fa-circle-notch fa-spin"></i> Signing in...</span>
      </button>

      <div class="mt-6 pt-4 border-t border-slate-200 text-center">
        <a href="/" class="text-xs text-slate-500 hover:text-[#00158a] transition-colors">
          Return to public website
        </a>
      </div>
    </form>
  </div>
</section>
`;

// ============================================================================
// ETEF NATIVE ADMIN PANEL LAYOUT (Sticky Sidebar + Natural Mouse-Wheel Scroll)
// ============================================================================

export const adminCmsMarkup = `
<div id="etef-admin-console" class="flex min-h-dvh w-full bg-[#f8fafc] font-sans text-slate-800">
  
  <!-- Mobile Sidebar Backdrop (Responsive Overlay) -->
  <div id="admin-mobile-backdrop" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 hidden md:hidden transition-opacity"></div>

  <!-- Left Sidebar Navigation (Sticky Icon-Only Rail on Mobile, Expandable via Hamburger) -->
  <aside id="admin-sidebar" data-lenis-prevent class="w-64 h-dvh max-h-dvh bg-white border-r border-slate-200 flex flex-col shrink-0 transition-all duration-200 ease-in-out shadow-xl md:shadow-none select-none">
    
    <!-- Sidebar Brand Header -->
    <div class="admin-brand-header h-14 sm:h-16 flex items-center justify-between px-4 border-b border-slate-200 shrink-0">
      <a href="/admin" class="flex items-center gap-2.5 min-w-0 no-underline">
        <img id="admin-header-logo" src="/images/etef_logo_round.png" alt="ETEF Logo" class="h-9 w-9 object-cover rounded-full border border-slate-200 shrink-0" />
        <div class="admin-brand-text min-w-0">
          <div class="font-extrabold text-[#00158a] text-sm tracking-tight leading-none truncate">ETEF Admin</div>
          <span class="text-[10.5px] text-slate-500 font-semibold block mt-1 truncate">Secretariat CMS</span>
        </div>
      </a>
      <button id="admin-mobile-close-btn" class="admin-footer-meta md:hidden text-slate-400 hover:text-slate-700 p-1.5 rounded-[3px] hover:bg-slate-100 transition-colors cursor-pointer" aria-label="Collapse menu">
        <i class="fa-solid fa-xmark text-base"></i>
      </button>
    </div>

    <!-- Grouped Sidebar Navigation Menu -->
    <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-3.5 space-y-4" id="admin-category-nav">
      
      <!-- Group 1: OVERVIEW -->
      <div>
        <span class="admin-nav-group-title px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1" data-i18n="group_overview">Overview</span>
        <nav class="space-y-0.5 text-xs font-semibold">
          <button data-cat="dashboard" title="Dashboard" class="cat-nav-btn active w-full flex items-center justify-between px-3 py-2 rounded-[3px] bg-[#00158a] text-white shadow-xs transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-chart-pie w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_dashboard">Dashboard</span>
            </span>
          </button>
        </nav>
      </div>

      <!-- Group 2: PUBLIC PAGES & CONTENT -->
      <div>
        <span class="admin-nav-group-title px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1" data-i18n="group_content">Public Pages &amp; Content</span>
        <nav class="space-y-0.5 text-xs font-medium">
          <button data-cat="home-manager" title="Home Page Manager" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-house w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_home_mgr">Home Page Manager</span>
            </span>
          </button>

          <button data-cat="heroes" title="Page Hero Covers" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-image w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_heroes">Page Hero Covers</span>
            </span>
            <span id="nav-count-heroes" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded-[3px] bg-slate-100 text-slate-600">10</span>
          </button>

          <button data-cat="news" title="News & Bulletins" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-newspaper w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_news">News &amp; Bulletins</span>
            </span>
            <span id="nav-count-news" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded-[3px] bg-slate-100 text-slate-600">4</span>
          </button>

          <button data-cat="vacancies" title="Job Vacancies" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-briefcase w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_vacancies">Job Vacancies</span>
            </span>
            <span id="nav-count-vacancies" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded-[3px] bg-slate-100 text-slate-600">0</span>
          </button>

          <button data-cat="board" title="About & Board Members" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-users w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_board">About &amp; Board Members</span>
            </span>
            <span id="nav-count-board" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded-[3px] bg-slate-100 text-slate-600">13</span>
          </button>

          <button data-cat="services" title="Services" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-layer-group w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_services">Services</span>
            </span>
            <span id="nav-count-services" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded-[3px] bg-slate-100 text-slate-600">6</span>
          </button>

          <button data-cat="media" title="Documents & Gallery" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-folder-open w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_media">Documents &amp; Gallery</span>
            </span>
          </button>

          <button data-cat="partners" title="Partners & Sponsors" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-handshake w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_partners">Partners &amp; Sponsors</span>
            </span>
            <span id="nav-count-partners" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded-[3px] bg-slate-100 text-slate-600">4</span>
          </button>

          <button data-cat="faqs" title="FAQs" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-circle-question w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_faqs">FAQs</span>
            </span>
            <span id="nav-count-faqs" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded-[3px] bg-slate-100 text-slate-600">7</span>
          </button>
        </nav>
      </div>

      <!-- Group 3: OPERATIONS -->
      <div>
        <span class="admin-nav-group-title px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1" data-i18n="group_management">Operations</span>
        <nav class="space-y-0.5 text-xs font-medium">
          <button data-cat="memberships" title="Memberships" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-id-card w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_memberships">Memberships</span>
            </span>
            <span id="nav-count-members" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded-[3px] bg-slate-100 text-slate-600">6</span>
          </button>

          <button data-cat="inquiries" title="Contact Inquiries" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-inbox w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_inquiries">Contact Inquiries</span>
            </span>
            <span id="nav-count-inquiries" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded-[3px] bg-amber-50 text-amber-800 border border-amber-200">1</span>
          </button>

          <button data-cat="audit" title="Activity Logs" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-clock-rotate-left w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_audit">Activity Logs</span>
            </span>
            <span class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded-[3px] bg-emerald-50 text-emerald-700 border border-emerald-200">Live</span>
          </button>
        </nav>
      </div>

      <!-- Group 4: SETTINGS & ACCOUNT -->
      <div>
        <span class="admin-nav-group-title px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1" data-i18n="group_settings">Settings &amp; Account</span>
        <nav class="space-y-0.5 text-xs font-medium">
          <button data-cat="contact" title="Branding & Site Contacts" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-sliders w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_contact">Branding &amp; Contacts</span>
            </span>
          </button>

          <button data-cat="profile" title="Profile & Security" class="cat-nav-btn w-full flex items-center justify-between px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-user-shield w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_profile">Profile &amp; Security</span>
            </span>
          </button>
        </nav>
      </div>

    </div>

    <!-- User / Session Footer -->
    <div class="p-3 border-t border-slate-200 bg-slate-50/80 shrink-0 space-y-2">
      <div class="admin-footer-row flex items-center justify-between px-1">
        <div class="flex items-center gap-2.5 min-w-0">
          <div id="admin-sidebar-avatar" class="w-8 h-8 rounded-full bg-[#00158a] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
            AD
          </div>
          <div class="admin-footer-meta min-w-0">
            <div id="admin-sidebar-email" class="font-bold text-xs text-slate-900 truncate">admin@etef.com</div>
            <div id="admin-sidebar-role" class="text-[10px] text-slate-500 truncate">Administrator</div>
          </div>
        </div>
        <button id="cms-logout" class="admin-footer-meta text-xs text-slate-400 hover:text-rose-700 p-1.5 rounded-[3px] hover:bg-rose-50 transition-colors cursor-pointer" title="Sign Out">
          <i class="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>
      <a href="/" data-auth-leave-link="1" data-leave-label="Public Website" target="_blank" rel="noopener noreferrer" title="View Public Website" class="admin-footer-row flex items-center justify-between w-full px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-[#00158a] hover:bg-white text-[11px] font-semibold transition-colors border border-transparent hover:border-slate-200 no-underline">
        <span class="flex items-center gap-1.5">
          <i class="fa-solid fa-globe text-[11px] shrink-0"></i>
          <span class="admin-footer-meta" data-i18n="view_public">View Public Website</span>
        </span>
        <i class="admin-footer-meta fa-solid fa-chevron-right text-[9px] text-slate-400"></i>
      </a>
    </div>
  </aside>

  <!-- Right Main Workspace (Natural Browser Window Scrolling) -->
  <div class="flex-1 flex flex-col min-w-0 min-h-dvh">
    
    <!-- Top Bar (Sticky, High-Density ETEF Native) -->
    <header id="admin-topbar" class="h-14 sm:h-16 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2.5 shrink-0 sticky top-0 left-0 z-30">
      <div class="flex items-center gap-2.5 min-w-0">
        <button id="admin-sidebar-collapse-btn" type="button" class="inline-flex items-center justify-center w-8 h-8 rounded-[3px] border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-[#00158a] transition-colors cursor-pointer shrink-0" title="Expand / Collapse Sidebar" aria-label="Expand / Collapse Sidebar">
          <i class="fa-solid fa-bars text-xs"></i>
        </button>
        <h2 id="top-bar-title" class="font-bold text-slate-900 text-sm sm:text-base truncate">Admin Overview</h2>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <!-- Search -->
        <div class="relative hidden lg:block w-52 xl:w-64">
          <input type="text" id="admin-global-search" placeholder="Search current view..." class="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-[3px] focus:ring-1 focus:ring-[#00158a] focus:border-[#00158a] outline-none bg-slate-50 text-slate-900" />
          <i class="fa-solid fa-magnifying-glass absolute left-2.5 top-2 text-slate-400 text-xs"></i>
        </div>

        <!-- Language Selection -->
        <select id="admin-lang-select" data-no-translate="true" aria-label="Admin Language" class="px-2 py-1.5 text-xs font-bold border border-slate-200 rounded-[3px] bg-white hover:border-[#00158a] text-slate-700 cursor-pointer outline-none">
          <option value="ENG">ENG</option>
          <option value="አማ">አማ</option>
        </select>

        <!-- Notifications Bell & Dropdown -->
        <div class="relative">
          <button id="admin-notif-btn" type="button" class="relative w-8 h-8 rounded-[3px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#00158a] flex items-center justify-center transition-colors cursor-pointer" aria-label="Notifications" title="Notifications">
            <i class="fa-regular fa-bell text-xs"></i>
            <span id="admin-notif-badge" class="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">0</span>
          </button>
          <div id="admin-notif-dropdown" class="hidden absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-slate-200 rounded-[3px] shadow-xl z-50 overflow-hidden">
            <div class="px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span class="text-xs font-bold text-slate-900" data-i18n="notif_title">Notifications</span>
              <button id="admin-notif-mark-read" type="button" class="text-[10px] font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-0 p-0">Mark all read</button>
            </div>
            <div id="admin-notif-list" class="max-h-64 overflow-y-auto divide-y divide-slate-100"></div>
            <div class="px-3.5 py-2 border-t border-slate-100 bg-slate-50 text-center">
              <button type="button" data-goto="audit" class="text-[11px] font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-0 p-0">View All Activity Logs</button>
            </div>
          </div>
        </div>

        <!-- Profile Settings Dropdown -->
        <div class="relative">
          <button id="admin-profile-btn" type="button" class="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-[3px] border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer" title="Profile & Security">
            <span id="admin-topbar-avatar" class="w-6 h-6 rounded-full bg-[#00158a] text-white text-[10px] font-bold flex items-center justify-center shrink-0">AD</span>
            <span id="admin-topbar-name" class="hidden sm:inline text-xs font-bold text-slate-800 max-w-[100px] truncate">Admin</span>
            <i class="fa-solid fa-chevron-down text-[9px] text-slate-400"></i>
          </button>
          <div id="admin-profile-dropdown" class="hidden absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-[3px] shadow-xl z-50 overflow-hidden">
            <div class="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50">
              <div id="admin-dropdown-name" class="text-xs font-bold text-slate-900 truncate">ETEF Administrator</div>
              <div id="admin-dropdown-email" class="text-[10px] text-slate-500 truncate">admin@etef.com</div>
            </div>
            <div class="p-1.5 space-y-0.5">
              <button type="button" id="admin-open-profile-btn" class="w-full flex items-center gap-2 px-2.5 py-2 rounded-[3px] text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#00158a] transition-colors cursor-pointer text-left">
                <i class="fa-solid fa-user-shield w-4 text-center text-[11px]"></i>
                <span data-i18n="nav_profile">Profile &amp; Security</span>
              </button>
              <button type="button" id="admin-open-branding-btn" class="w-full flex items-center gap-2 px-2.5 py-2 rounded-[3px] text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#00158a] transition-colors cursor-pointer text-left">
                <i class="fa-solid fa-sliders w-4 text-center text-[11px]"></i>
                <span data-i18n="nav_contact">Branding &amp; Contacts</span>
              </button>
              <button type="button" id="cms-logout-top" class="w-full flex items-center gap-2 px-2.5 py-2 rounded-[3px] text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left">
                <i class="fa-solid fa-right-from-bracket w-4 text-center text-[11px]"></i>
                <span data-i18n="sign_out">Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        <a href="/" data-auth-leave-link="1" data-leave-label="Live Site" target="_blank" rel="noopener noreferrer" class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] border border-slate-300 hover:border-[#00158a] text-slate-700 hover:text-[#00158a] text-xs font-bold transition-colors bg-white shadow-2xs no-underline">
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
          <span data-i18n="live_site">Live Site</span>
        </a>
      </div>
    </header>

    <!-- Workspace Content (Native Smooth Window Scrolling) -->
    <main id="admin-main-scroll" class="flex-1 p-3.5 sm:p-6 max-w-7xl w-full mx-auto">
      <div id="admin-workspace-content">
        <div class="bg-white border border-slate-200 rounded-[3px] p-6 text-xs text-slate-500 flex items-center gap-2">
          <i class="fa-solid fa-circle-notch fa-spin text-[#00158a]"></i>
          <span>Loading ETEF Administration Console...</span>
        </div>
      </div>
    </main>

  </div>

  <!-- Universal Modal Container -->
  <div id="admin-modal" class="fixed inset-0 z-[100000] hidden items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4 overflow-hidden" role="dialog" aria-modal="true">
    <div class="bg-white rounded-[3px] shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
      
      <div class="px-5 py-3.5 bg-[#00158a] text-white flex items-center justify-between gap-3 shrink-0">
        <h3 id="admin-modal-title" class="font-bold text-white text-sm sm:text-base truncate">Edit Item</h3>
        <button type="button" id="admin-modal-close" class="w-8 h-8 rounded-[3px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer border-0 transition-colors shrink-0" aria-label="Close modal">
          <i class="fa-solid fa-xmark text-sm"></i>
        </button>
      </div>

      <form id="admin-modal-form" class="p-5 sm:p-6 space-y-4 flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div id="admin-modal-fields" class="space-y-4"></div>

        <div id="admin-modal-error" class="text-rose-700 text-xs font-semibold min-h-[1rem]"></div>

        <div class="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button type="button" id="admin-modal-cancel" class="px-4 py-2 rounded-[3px] border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-xs cursor-pointer transition-colors bg-white">
            Cancel
          </button>
          <button type="submit" id="admin-modal-submit" class="px-5 py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs cursor-pointer shadow-xs transition-colors flex items-center gap-1.5">
            <span>Save Changes</span>
          </button>
        </div>
      </form>

    </div>
  </div>

  <!-- Dedicated Full Document Viewer Modal (ቅጽ.doc) -->
  <div id="admin-doc-modal" class="fixed inset-0 z-[100000] hidden items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-hidden" role="dialog" aria-modal="true">
    <div class="bg-white rounded-[3px] shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
      <div class="px-6 py-4 bg-[#00158a] text-white flex items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-2.5 min-w-0">
          <i class="fa-solid fa-file-shield text-lg text-blue-200 shrink-0"></i>
          <div class="min-w-0">
            <h3 id="admin-doc-modal-title" class="font-extrabold text-sm sm:text-base text-white truncate">Membership Registration Document (ቅጽ.doc)</h3>
            <span id="admin-doc-modal-sub" class="text-[11px] text-blue-100 font-mono">Reference: ETEF-2026</span>
          </div>
        </div>
        <button type="button" id="admin-doc-modal-close" class="w-8 h-8 rounded-[3px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer border-0 transition-colors shrink-0" aria-label="Close document modal">
          <i class="fa-solid fa-xmark text-base"></i>
        </button>
      </div>
      <div id="admin-doc-modal-body" class="p-6 sm:p-8 space-y-5 flex-1 min-h-0 overflow-y-auto overscroll-contain text-slate-800 text-xs"></div>
      <div id="admin-doc-modal-actions" class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0"></div>
    </div>
  </div>

  <!-- Toast Floating Notification -->
  <div id="admin-toast" class="fixed bottom-5 right-5 z-[2147483000] hidden items-center gap-2 px-4 py-3 rounded-[3px] bg-slate-900 text-white text-xs font-medium shadow-lg border border-slate-800 transition-all">
    <span id="admin-toast-icon" class="text-primary-400 text-sm"><i class="fa-solid fa-check"></i></span>
    <span id="admin-toast-msg">Saved successfully</span>
  </div>

</div>
`;

// ============================================================================
// MOUNT CMS ADMIN
// ============================================================================

export async function mountCmsAdmin(root: HTMLElement, onAuth: () => void) {
  let csrf = '';
  let currentUser: AdminUser = {
    fullName: 'ETEF Administrator',
    email: 'admin@etef.com',
    role: 'Administrator',
    phone: '',
    avatarUrl: '',
  };

  const showToast = (msg: string, type?: FlashToastType) => {
    showFlashToast(msg, type);
  };

  const previousCmsErrorHandler = (window as any).__etefCmsPersistenceErrorHandler as ((event: Event) => void) | undefined;
  if (previousCmsErrorHandler) window.removeEventListener('etef:cms-persistence-error', previousCmsErrorHandler);
  const cmsErrorHandler = (event: Event) => {
    const detail = (event as CustomEvent<{ key?: string; message?: string; status?: number }>).detail;
    if (detail?.status === 401 || /authentication required/i.test(detail?.message || '')) {
      csrf = '';
      setAdminStoreCsrfToken(null);
      showToast('Your admin session expired or was replaced by another sign-in. Please sign in again.', 'error');
      showLogin();
      return;
    }
    showToast(`Save failed${detail?.key ? ` (${detail.key.replace(/^etef_/, '')})` : ''}: ${detail?.message || 'Please retry.'}`, 'error');
  };
  (window as any).__etefCmsPersistenceErrorHandler = cmsErrorHandler;
  window.addEventListener('etef:cms-persistence-error', cmsErrorHandler);

  const showLogin = () => {
    root.innerHTML = loginMarkup;
    root.querySelector('#cms-forgot-link')?.addEventListener('click', (e) => {
      e.preventDefault();
      window.history.pushState({}, '', '/admin/forgot-password');
      renderForgotPasswordScreen(root, api, showLogin);
    });

    root.querySelector<HTMLFormElement>('#cms-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.currentTarget as HTMLFormElement;
      const validLogin = validateFormRules(
        form,
        [
          { name: 'email', label: 'Email', required: true, type: 'email' },
          { name: 'password', label: 'Password', required: true, minLength: 4 },
        ]
      );
      if (!validLogin) {
        showToast('Please enter a valid admin email and password.', 'error');
        return;
      }
      const fd = new FormData(form);
      const error = root.querySelector<HTMLElement>('#cms-login-error');
      const submitBtn = root.querySelector<HTMLButtonElement>('#cms-login-btn');
      const btnText = submitBtn?.querySelector<HTMLElement>('.btn-text');
      const btnSpinner = submitBtn?.querySelector<HTMLElement>('.btn-spinner');

      if (error) error.textContent = '';
      if (submitBtn) submitBtn.disabled = true;
      if (btnText) btnText.classList.add('hidden');
      if (btnSpinner) btnSpinner.classList.remove('hidden');

      try {
        const login = await api('/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') }),
        });
        csrf = login.csrfToken;
        setAdminStoreCsrfToken(csrf);
        try {
          await syncAdminStoreFromBackend(csrf);
        } catch (syncError) {
          console.error("Unable to hydrate the shared CMS store after sign-in:", syncError);
        }
        if (login.user) {
          currentUser = {
            ...currentUser,
            ...login.user,
          };
        }
        onAuth();
        showToast('Signed in to ETEF Administration Console.', 'success');
        await showStudio();
      } catch (err) {
        const msg = (err as Error).message || 'Unable to sign in.';
        if (error) error.textContent = msg;
        showToast(msg, 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnText) btnText.classList.remove('hidden');
        if (btnSpinner) btnSpinner.classList.add('hidden');
      }
    });
  };

  const showStudio = async (initialCat?: string) => {
    root.innerHTML = adminCmsMarkup;

    const p = window.location.pathname.toLowerCase();
    const initialSearch = new URLSearchParams(window.location.search);
    const initialTabParam = initialSearch.get('tab');
    let activeCategory =
      initialCat ||
      initialTabParam ||
      (p.startsWith('/admin/profile') || p.startsWith('/admin/settings/profile') ? 'profile' : 'dashboard');
    let selectedApplicationId: string | null = initialSearch.get('app');
    let navSeq = 0;

    let cachedApplications: any[] | null = null;
    let cachedAdminNotifs: Array<{
      id: string;
      application_id?: string | null;
      category?: string;
      status_code?: string;
      title_en: string;
      title_am?: string;
      message_en: string;
      message_am?: string;
      is_read?: boolean;
      created_at?: string;
    }> = [];
    let cachedDirectoryMembers: Array<{ id: string; name: string; sector: string; region: string; fleetCount: string; status: 'Active' | 'Suspended'; joinedDate: string; reference: string }> | null = null;
    let cachedAuditLogs: Array<{ timestamp: string; action: string; category: string; target: string; operator: string }> | null = null;
    let cachedDashboardMetrics = {
      approvedMembers: 0,
      pendingApps: 0,
      unreadInquiries: adminStore.getInquiries().filter((i) => i.status === 'New').length,
    };

    const syncCachedApplicationMetrics = (apps: any[]) => {
      cachedApplications = apps;
      cachedDashboardMetrics.approvedMembers = apps.filter((a: any) =>
        ['approved', 'active'].includes(String(a.status || '').toLowerCase())
      ).length;
      cachedDashboardMetrics.pendingApps = apps.filter((a: any) =>
        ['pending', 'submitted', ''].includes(String(a.status || '').toLowerCase())
      ).length;
    };

    const mapDirectoryMember = (m: any) => ({
      id: String(m.id),
      name: String(m.organization_name || 'Unnamed organization'),
      sector: String(m.transport_sector || m.organization_type || 'Transport'),
      region: [m.city, m.region].filter(Boolean).map(String).join(', ') || 'Ethiopia',
      fleetCount: `${Number(m.vehicle_count || 0)} vehicles • ${Number(m.member_count || 0)} members`,
      status: (String(m.directory_status || 'ACTIVE').toUpperCase() === 'SUSPENDED' ? 'Suspended' : 'Active') as 'Active' | 'Suspended',
      joinedDate: m.submitted_at ? new Date(m.submitted_at).toLocaleDateString() : '',
      reference: String(m.reference || ''),
    });

    const workspace = root.querySelector<HTMLElement>('#admin-workspace-content')!;
    const topBarTitle = root.querySelector<HTMLElement>('#top-bar-title')!;
    const modal = root.querySelector<HTMLElement>('#admin-modal')!;
    const modalTitle = root.querySelector<HTMLElement>('#admin-modal-title')!;
    const modalFields = root.querySelector<HTMLElement>('#admin-modal-fields')!;
    const modalForm = root.querySelector<HTMLFormElement>('#admin-modal-form')!;
    const modalError = root.querySelector<HTMLElement>('#admin-modal-error')!;

    const state = {
      services: { search: '', category: 'all', status: 'all', page: 1, pageSize: 6 },
      news: { search: '', category: 'all', status: 'all', page: 1, pageSize: 5 },
      vacancies: { search: '', type: 'all', status: 'all', page: 1, pageSize: 5 },
      partners: { search: '', tier: 'all', status: 'all', page: 1, pageSize: 5 },
      faqs: { search: '', category: 'all', status: 'all', page: 1, pageSize: 6 },
      members: { search: '', status: 'all', page: 1, pageSize: 6 },
      membershipTab: 'applications' as 'applications' | 'directory',
      applications: { search: '', status: 'all', page: 1, pageSize: 8 },
      audit: { search: '', category: 'all', page: 1, pageSize: 8 },
    };

    const docModal = root.querySelector<HTMLElement>('#admin-doc-modal')!;
    const docModalTitle = root.querySelector<HTMLElement>('#admin-doc-modal-title')!;
    const docModalSub = root.querySelector<HTMLElement>('#admin-doc-modal-sub')!;
    const docModalBody = root.querySelector<HTMLElement>('#admin-doc-modal-body')!;
    const docModalActions = root.querySelector<HTMLElement>('#admin-doc-modal-actions')!;

    let releaseDocLock: (() => void) | null = null;
    const closeDocModal = () => {
      if (docModal) {
        docModal.classList.add('hidden');
        docModal.classList.remove('flex');
      }
      releaseDocLock?.();
      releaseDocLock = null;
    };

    root.querySelector('#admin-doc-modal-close')?.addEventListener('click', closeDocModal);
    docModal?.addEventListener('click', (e) => {
      if (e.target === docModal) {
        showToast('Use the Close button (×) to close this document view.', 'info');
      }
    });

    let onModalSubmit: ((fd: FormData) => Promise<void>) | null = null;
    let isModalCompleted = false;
    let releaseAdminModalLock: (() => void) | null = null;

    const forceCloseModal = () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      if (modalError) modalError.textContent = '';
      onModalSubmit = null;
      isModalCompleted = false;
      releaseAdminModalLock?.();
      releaseAdminModalLock = null;
    };

    const closeModal = () => {
      if (isModalCompleted || !onModalSubmit) {
        forceCloseModal();
        return;
      }
      requestModalCloseWithGuard({
        isAm: getCurrentLang() === 'አማ',
        title: 'Action Not Completed',
        message:
          'You have not saved your changes inside this editor yet. Closing now will discard unsaved work. Tick the agreement box below to discard and close, or continue editing.',
        onConfirmClose: forceCloseModal,
      });
    };

    const openModal = (title: string, fieldsHtml: string, onSubmit: (fd: FormData) => Promise<void>) => {
      modalTitle.textContent = title;
      modalFields.innerHTML = fieldsHtml;
      modalForm.reset();
      initImageUploaders(modalFields, showToast);
      initMediaDropzones(modalFields, showToast);
      wireBilingualAndRichText(modalFields);
      if (modalError) modalError.textContent = '';
      onModalSubmit = onSubmit;
      isModalCompleted = false;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      releaseAdminModalLock = acquireModalLock(modal);
    };

    root.querySelector('#admin-modal-close')?.addEventListener('click', closeModal);
    root.querySelector('#admin-modal-cancel')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        showToast('Use the Close button (×) or Cancel inside the modal to exit.', 'info');
      }
    });

    modalForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!onModalSubmit) return;
      if (modalError) modalError.textContent = '';

      // Validate all visible modal controls cleanly before submitting
      const rules: import('./formValidation').FieldRule[] = [];
      modalFields.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select').forEach((el) => {
        if (!el.name || el.type === 'hidden' || el.type === 'file' || el.type === 'checkbox') return;
        const label = el.closest('div')?.querySelector('label')?.textContent?.trim() || el.name;
        rules.push({
          name: el.name,
          label,
          required: el.hasAttribute('required'),
          type:
            el.type === 'email'
              ? 'email'
              : el.type === 'tel'
              ? 'phone'
              : el.type === 'url'
              ? 'url'
              : el.type === 'number'
              ? 'number'
              : undefined,
          min: el instanceof HTMLInputElement && el.min ? Number(el.min) : undefined,
        });
      });
      if (rules.length && !validateFormRules(modalForm, rules)) {
        if (modalError) modalError.textContent = 'Please fix the highlighted fields above.';
        showToast('Please correct the highlighted required fields.', 'error');
        return;
      }

      const submitBtn = root.querySelector<HTMLButtonElement>('#admin-modal-submit')!;
      const origText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin text-xs"></i> Saving...';
      try {
        await onModalSubmit(new FormData(modalForm));
        isModalCompleted = true;
        forceCloseModal();
      } catch (err) {
        const msg = (err as Error).message || 'Save failed. Please review your inputs.';
        if (modalError) modalError.textContent = msg;
        showToast(msg, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origText;
      }
    });

    const updateNavBadges = () => {
      const hrCount = root.querySelector('#nav-count-heroes');
      if (hrCount) hrCount.textContent = String(adminStore.getHeroes().length || 10);

      const svCount = root.querySelector('#nav-count-services');
      if (svCount) svCount.textContent = String(adminStore.getServices().length);

      const nwCount = root.querySelector('#nav-count-news');
      if (nwCount) nwCount.textContent = String(adminStore.getNews().length);

      const vcCount = root.querySelector('#nav-count-vacancies');
      if (vcCount) vcCount.textContent = String(adminStore.getVacancies().length);

      const bdCount = root.querySelector('#nav-count-board');
      if (bdCount) bdCount.textContent = String(adminStore.getBoard().length);

      const ptCount = root.querySelector('#nav-count-partners');
      if (ptCount) ptCount.textContent = String(adminStore.getPartners().length);

      const fqCount = root.querySelector('#nav-count-faqs');
      if (fqCount) fqCount.textContent = String(adminStore.getFaqs().length);

      const mbCount = root.querySelector('#nav-count-members');
      if (mbCount) mbCount.textContent = String(adminStore.getMembers().length);

      const inqCount = root.querySelector('#nav-count-inquiries');
      if (inqCount) {
        const unreadInq = adminStore.getInquiries().filter((i) => i.status === 'New').length;
        inqCount.textContent = String(unreadInq);
      }
    };

    const renderPaginationControls = (
      total: number,
      currentPage: number,
      pageSize: number,
      onPageChange: (newPage: number) => void
    ) => {
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const start = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
      const end = Math.min(total, currentPage * pageSize);

      const div = document.createElement('div');
      div.className =
        'px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500';
      div.innerHTML = `
        <div>
          Showing <span class="font-semibold text-slate-900">${start}</span> to <span class="font-semibold text-slate-900">${end}</span> of <span class="font-semibold text-slate-900">${total}</span>
        </div>
        <div class="flex items-center gap-1">
          <button class="page-prev px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-slate-700" ${
            currentPage <= 1 ? 'disabled' : ''
          }>
            Previous
          </button>
          
          ${Array.from({ length: totalPages })
            .map(
              (_, i) => `
            <button class="page-num w-7 h-7 rounded-lg text-xs font-semibold ${
              i + 1 === currentPage
                ? 'bg-primary-600 text-white'
                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
            }" data-page="${i + 1}">
              ${i + 1}
            </button>`
            )
            .join('')}

          <button class="page-next px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-slate-700" ${
            currentPage >= totalPages ? 'disabled' : ''
          }>
            Next
          </button>
        </div>
      `;

      div.querySelector('.page-prev')?.addEventListener('click', () => {
        if (currentPage > 1) onPageChange(currentPage - 1);
      });
      div.querySelector('.page-next')?.addEventListener('click', () => {
        if (currentPage < totalPages) onPageChange(currentPage + 1);
      });
      div.querySelectorAll('.page-num').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = Number((btn as HTMLElement).dataset.page);
          if (p && p !== currentPage) onPageChange(p);
        });
      });

      return div;
    };

    // ------------------------------------------------------------------------
    // TAB: DASHBOARD (Instant Render + Stale-While-Revalidate)
    // ------------------------------------------------------------------------
    const renderDashboard = (reqSeq = navSeq) => {
      topBarTitle.textContent = getCurrentLang() === 'አማ' ? 'ዳሽቦርድ' : 'Admin Overview';

      const drawDashboard = () => {
        if (reqSeq !== navSeq || activeCategory !== 'dashboard') return;
        const services = adminStore.getServices();
        const news = adminStore.getNews();
        const vacancies = adminStore.getVacancies();
        const logs = adminStore.getLogs();

        const approvedMembers = cachedApplications
          ? cachedApplications.filter((a: any) => ['approved', 'active'].includes(String(a.status || '').toLowerCase())).length
          : cachedDashboardMetrics.approvedMembers;
        const pendingApps = cachedApplications
          ? cachedApplications.filter((a: any) => ['pending', 'submitted', ''].includes(String(a.status || '').toLowerCase())).length
          : cachedDashboardMetrics.pendingApps;
        const unreadInquiries = cachedDashboardMetrics.unreadInquiries;

        const publishedNews = news.filter((n) => n.status === 'Published').length;
        const activeVacancies = vacancies.filter((v) => v.status === 'Active').length;
        const totalMembers = approvedMembers;

        const publicPageShortcuts = [
          { cat: 'home-manager', icon: 'fa-house', title: 'Home Page Manager', sub: 'Hero slides, video, promos & counters', href: '/' },
          { cat: 'heroes', icon: 'fa-image', title: 'Page Hero Covers', sub: 'Banner images, titles & subtitles (10 pages)', href: '/' },
          { cat: 'news', icon: 'fa-newspaper', title: 'News & Bulletins', sub: `${news.length} articles • Bilingual rich editor`, href: '/news' },
          { cat: 'vacancies', icon: 'fa-briefcase', title: 'Job Vacancies', sub: `${activeVacancies} open positions • Deadline control`, href: '/vacancies' },
          { cat: 'board', icon: 'fa-users', title: 'About & Board Members', sub: `History, vision & ${adminStore.getBoard().length} directors`, href: '/about' },
          { cat: 'services', icon: 'fa-layer-group', title: 'Services', sub: `${services.length} institutional services & pillars`, href: '/services' },
          { cat: 'media', icon: 'fa-folder-open', title: 'Documents & Gallery', sub: `${adminStore.getDocuments().length} PDFs • ${adminStore.getGallery().length} media items`, href: '/documents' },
          { cat: 'partners', icon: 'fa-handshake', title: 'Partners & Sponsors', sub: `${adminStore.getPartners().length} institutional alliances`, href: '/partners' },
          { cat: 'faqs', icon: 'fa-circle-question', title: 'FAQs', sub: `${adminStore.getFaqs().length} categorized Q&As`, href: '/faq' },
          { cat: 'memberships', icon: 'fa-id-card', title: 'Memberships', sub: `${pendingApps} pending applications & directory`, href: '/membership' },
          { cat: 'inquiries', icon: 'fa-inbox', title: 'Contact Inquiries', sub: `${unreadInquiries} unread messages from /contact`, href: '/contact' },
          { cat: 'contact', icon: 'fa-sliders', title: 'Branding & Site Contacts', sub: 'Logo, phone, email, address & footer', href: '/contact' },
        ];

        workspace.innerHTML = `
          <div class="space-y-5">
            <!-- Compact Institutional Action Header -->
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div class="flex items-center gap-2 mb-0.5">
                  <span class="w-2 h-2 rounded-full bg-[#00158a]"></span>
                  <span class="text-[10px] font-extrabold uppercase tracking-wider text-[#00158a]">Ethiopian Transport Employers' Federation • Secretariat CMS</span>
                </div>
                <h1 class="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  Administration Console
                </h1>
                <p class="text-xs text-slate-500 mt-0.5">
                  1-to-1 institutional management of every public page, bilingual newsroom, job vacancies, memberships, and security settings.
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2 shrink-0">
                <button type="button" id="quick-add-news-btn" class="px-3.5 py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs cursor-pointer flex items-center gap-1.5">
                  <i class="fa-solid fa-plus text-[10px]"></i>
                  <span>+ New Post</span>
                </button>
                <button type="button" id="quick-add-vacancy-btn" class="px-3.5 py-2 rounded-[3px] border border-[#00158a] text-[#00158a] hover:bg-[#eef5fd] bg-white font-bold text-xs cursor-pointer flex items-center gap-1.5">
                  <i class="fa-solid fa-briefcase text-[10px]"></i>
                  <span>+ New Vacancy</span>
                </button>
                <button type="button" id="quick-review-apps-btn" class="px-3.5 py-2 rounded-[3px] border border-slate-300 hover:border-[#00158a] text-slate-700 hover:text-[#00158a] bg-white font-bold text-xs cursor-pointer flex items-center gap-1.5">
                  <i class="fa-solid fa-clipboard-check text-[10px]"></i>
                  <span>Review Applications</span>
                </button>
              </div>
            </div>

            <!-- High-Density KPI Strip (2 columns mobile, 5 columns desktop) -->
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
              <div class="bg-white border border-slate-200 rounded-[3px] p-3.5 hover:border-[#00158a] transition-colors cursor-pointer group" data-goto="memberships">
                <div class="text-[11px] font-bold text-slate-500 truncate">Total Members</div>
                <div class="text-2xl font-extrabold text-slate-900 mt-1">${totalMembers}</div>
                <div class="mt-1.5 flex items-center justify-between text-[10px] font-bold text-[#00158a]">
                  <span>Approved</span>
                  <i class="fa-solid fa-arrow-right text-[9px] group-hover:translate-x-0.5 transition-transform"></i>
                </div>
              </div>

              <div class="bg-white border border-slate-200 rounded-[3px] p-3.5 hover:border-[#00158a] transition-colors cursor-pointer group" data-goto="memberships">
                <div class="text-[11px] font-bold text-slate-500 truncate">Pending Applications</div>
                <div class="text-2xl font-extrabold text-slate-900 mt-1">${pendingApps}</div>
                <div class="mt-1.5 flex items-center justify-between text-[10px] font-bold text-amber-700">
                  <span>Needs Review</span>
                  <i class="fa-solid fa-arrow-right text-[9px] group-hover:translate-x-0.5 transition-transform"></i>
                </div>
              </div>

              <div class="bg-white border border-slate-200 rounded-[3px] p-3.5 hover:border-[#00158a] transition-colors cursor-pointer group" data-goto="news">
                <div class="text-[11px] font-bold text-slate-500 truncate">Published News</div>
                <div class="text-2xl font-extrabold text-slate-900 mt-1">${publishedNews}</div>
                <div class="mt-1.5 flex items-center justify-between text-[10px] font-bold text-[#00158a]">
                  <span>Bulletins</span>
                  <i class="fa-solid fa-arrow-right text-[9px] group-hover:translate-x-0.5 transition-transform"></i>
                </div>
              </div>

              <div class="bg-white border border-slate-200 rounded-[3px] p-3.5 hover:border-[#00158a] transition-colors cursor-pointer group" data-goto="vacancies">
                <div class="text-[11px] font-bold text-slate-500 truncate">Active Vacancies</div>
                <div class="text-2xl font-extrabold text-slate-900 mt-1">${activeVacancies}</div>
                <div class="mt-1.5 flex items-center justify-between text-[10px] font-bold text-[#00158a]">
                  <span>Open Roles</span>
                  <i class="fa-solid fa-arrow-right text-[9px] group-hover:translate-x-0.5 transition-transform"></i>
                </div>
              </div>

              <div class="bg-white border border-slate-200 rounded-[3px] p-3.5 hover:border-[#00158a] transition-colors cursor-pointer group col-span-2 sm:col-span-1" data-goto="inquiries">
                <div class="text-[11px] font-bold text-slate-500 truncate">Unread Inquiries</div>
                <div class="text-2xl font-extrabold text-slate-900 mt-1">${unreadInquiries}</div>
                <div class="mt-1.5 flex items-center justify-between text-[10px] font-bold text-[#00158a]">
                  <span>Contact Inbox</span>
                  <i class="fa-solid fa-arrow-right text-[9px] group-hover:translate-x-0.5 transition-transform"></i>
                </div>
              </div>
            </div>

            <!-- Public Page Shortcuts (1-to-1 CMS Map) -->
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5">
              <div class="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                <div class="text-xs font-extrabold uppercase tracking-wider text-slate-700">Public Page Shortcuts</div>
                <span class="hidden sm:inline text-[11px] text-slate-500">Edit page content directly or preview the live route</span>
              </div>
              <div class="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
                ${publicPageShortcuts
                  .map(
                    (card) => `
                  <div class="p-3 rounded-[3px] border border-slate-200 hover:border-[#00158a] bg-slate-50/40 hover:bg-white flex items-center justify-between gap-2 transition-colors">
                    <button type="button" data-goto="${card.cat}" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0 flex-1">
                      <div class="w-8 h-8 rounded-[3px] bg-[#eef5fd] text-[#00158a] flex items-center justify-center shrink-0">
                        <i class="fa-solid ${card.icon} text-xs"></i>
                      </div>
                      <span class="min-w-0">
                        <strong class="block text-xs font-bold text-slate-900 truncate">${escapeHtml(card.title)}</strong>
                        <span class="block text-[10px] text-slate-500 truncate">${escapeHtml(card.sub)}</span>
                      </span>
                    </button>
                    <a href="${card.href}" target="_blank" rel="noopener noreferrer" title="Preview live page" class="text-[10px] font-bold text-[#00158a] hover:underline shrink-0 px-1.5 py-1 rounded-[3px] hover:bg-[#eef5fd] no-underline">
                      Preview ↗
                    </a>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>

            <!-- Compact Recent Activity Log -->
            <div class="bg-white border border-slate-200 rounded-[3px] overflow-hidden">
              <div class="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div class="flex items-center gap-2">
                  <i class="fa-solid fa-clock-rotate-left text-slate-400 text-xs"></i>
                  <h3 class="font-bold text-slate-900 text-xs uppercase tracking-wider">Recent Activity</h3>
                </div>
                <button type="button" data-goto="audit" class="text-xs font-bold text-[#00158a] hover:underline cursor-pointer bg-transparent border-0 p-0">
                  View All Logs
                </button>
              </div>
              <div class="divide-y divide-slate-100">
                ${
                  logs.length
                    ? logs
                        .slice(0, 6)
                        .map(
                          (l) => `
                  <div class="px-4 sm:px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs hover:bg-slate-50/70">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="px-1.5 py-0.5 rounded-[3px] text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200 font-mono shrink-0">${escapeHtml(l.action)}</span>
                      <span class="font-bold text-slate-900 shrink-0">${escapeHtml(l.category)}:</span>
                      <span class="text-slate-600 truncate">${escapeHtml(l.target)}</span>
                    </div>
                    <span class="text-slate-400 font-mono text-[11px] shrink-0">${escapeHtml(l.timestamp)}</span>
                  </div>`
                        )
                        .join('')
                    : '<div class="px-5 py-6 text-center text-xs text-slate-400">No activity recorded yet.</div>'
                }
              </div>
            </div>
          </div>
        `;

        workspace.querySelectorAll('[data-goto]').forEach((el) => {
          el.addEventListener('click', () => {
            const target = (el as HTMLElement).dataset.goto;
            if (target) switchCategory(target);
          });
        });

        workspace.querySelector('#quick-add-news-btn')?.addEventListener('click', () => {
          switchCategory('news');
          setTimeout(() => (workspace.querySelector('#btn-add-news') as HTMLElement)?.click(), 80);
        });
        workspace.querySelector('#quick-add-vacancy-btn')?.addEventListener('click', () => {
          switchCategory('vacancies');
          setTimeout(() => (workspace.querySelector('#btn-add-vacancy') as HTMLElement)?.click(), 80);
        });
        workspace.querySelector('#quick-review-apps-btn')?.addEventListener('click', () => {
          state.membershipTab = 'applications';
          switchCategory('memberships');
        });
      };

      // Instant 0ms render from cache
      drawDashboard();

      // Background refresh without blocking navigation
      void Promise.allSettled([api('/admin/applications'), api('/admin/contact-inquiries'), api('/admin/notifications')]).then(
        ([appSettled, inqSettled, notifSettled]) => {
          let changed = false;
          if (appSettled.status === 'fulfilled' && Array.isArray(appSettled.value?.items)) {
            syncCachedApplicationMetrics(appSettled.value.items);
            changed = true;
          }
          if (notifSettled.status === 'fulfilled' && Array.isArray(notifSettled.value?.items)) {
            cachedAdminNotifs = notifSettled.value.items;
            renderNotifications();
          }
          if (inqSettled.status === 'fulfilled' && Array.isArray(inqSettled.value?.items)) {
            const inquiryItems = inqSettled.value.items;
            cachedDashboardMetrics.unreadInquiries = inquiryItems.filter(
              (i: any) => String(i.status || '').toUpperCase() === 'NEW'
            ).length;
            adminStore.saveInquiries(
              inquiryItems.map((i: any) => ({
                id: String(i.id),
                fullName: i.full_name,
                email: i.email,
                phone: i.phone,
                subject: i.subject,
                message: i.message,
                status:
                  ({ NEW: 'New', READ: 'Read', REPLIED: 'Replied' } as Record<string, 'New' | 'Read' | 'Replied'>)[
                    String(i.status || 'NEW').toUpperCase()
                  ] || 'New',
                submittedAt: i.submitted_at ? new Date(i.submitted_at).toLocaleString() : '',
                adminNote: i.admin_note || '',
              }))
            );
            changed = true;
          }
          if (changed && reqSeq === navSeq && activeCategory === 'dashboard') {
            drawDashboard();
          }
        }
      );
    };

    // ------------------------------------------------------------------------
    // TAB: SERVICES
    // ------------------------------------------------------------------------
    const renderServices = () => {
      topBarTitle.textContent = 'Services';
      const allServices = adminStore.getServices();
      const st = state.services;

      let filtered = allServices.filter((s) => {
        const matchesQuery =
          !st.search ||
          s.title.toLowerCase().includes(st.search.toLowerCase()) ||
          s.description.toLowerCase().includes(st.search.toLowerCase());
        const matchesCat = st.category === 'all' || s.category === st.category;
        const matchesStatus = st.status === 'all' || s.status === st.status;
        return matchesQuery && matchesCat && matchesStatus;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / st.pageSize));
      if (st.page > totalPages) st.page = totalPages;
      const start = (st.page - 1) * st.pageSize;
      const pageItems = filtered.slice(start, start + st.pageSize);

      const categories = Array.from(new Set(allServices.map((s) => s.category)));

      workspace.innerHTML = `
        <div class="space-y-4">
          
          <!-- Toolbar -->
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <input id="srv-search" type="text" placeholder="Search services..." value="${escapeHtml(
                st.search
              )}" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 w-48 sm:w-64" />

              <select id="srv-cat-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Categories</option>
                ${categories.map((c) => `<option value="${escapeHtml(c)}" ${st.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              </select>

              <select id="srv-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Status</option>
                <option value="Published" ${st.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${st.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>

            <button id="btn-add-service" class="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-plus text-[10px]"></i>
              <span>New Service</span>
            </button>
          </div>

          <!-- Table -->
          <div class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                    <th class="py-3 px-4 w-12">#</th>
                    <th class="py-3 px-4">Title</th>
                    <th class="py-3 px-4">Category</th>
                    <th class="py-3 px-4 text-center">Status</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${
                    pageItems.length === 0
                      ? `<tr><td colspan="5" class="py-10 text-center text-slate-400">No services found.</td></tr>`
                      : pageItems
                          .map(
                            (s, idx) => `
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                      <td class="py-3 px-4">
                        <div class="font-semibold text-slate-900">${escapeHtml(s.title)}</div>
                        <div class="text-slate-500 text-[11px] line-clamp-1 mt-0.5">${escapeHtml(s.description)}</div>
                      </td>
                      <td class="py-3 px-4 text-slate-600">
                        ${escapeHtml(s.category)}
                      </td>
                      <td class="py-3 px-4 text-center">
                        <button data-action="toggle-service" data-id="${s.id}" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                              s.status === 'Published'
                                ? 'bg-primary-50 text-primary-700 border border-primary-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }">
                          <i class="fa-solid ${s.status === 'Published' ? 'fa-check text-[10px]' : 'fa-minus text-[10px]'}"></i>
                          <span>${s.status}</span>
                        </button>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button data-action="edit-service" data-id="${s.id}" class="px-2.5 py-1 text-slate-700 hover:text-primary-600 font-semibold cursor-pointer">
                            Edit
                          </button>
                          <button data-action="delete-service" data-id="${s.id}" class="px-2.5 py-1 text-slate-500 hover:text-slate-900 font-semibold cursor-pointer">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>`
                          )
                          .join('')
                  }
                </tbody>
              </table>
            </div>

            <div id="srv-pagination-mount"></div>
          </div>
        </div>
      `;

      const mount = workspace.querySelector('#srv-pagination-mount');
      if (mount) {
        mount.appendChild(
          renderPaginationControls(filtered.length, st.page, st.pageSize, (newPage) => {
            st.page = newPage;
            renderServices();
          })
        );
      }

      workspace.querySelector('#srv-search')?.addEventListener('input', (e) => {
        st.search = (e.target as HTMLInputElement).value;
        st.page = 1;
        renderServices();
      });
      workspace.querySelector('#srv-cat-filter')?.addEventListener('change', (e) => {
        st.category = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderServices();
      });
      workspace.querySelector('#srv-status-filter')?.addEventListener('change', (e) => {
        st.status = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderServices();
      });

      workspace.querySelectorAll('[data-action="toggle-service"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const newStatus = adminStore.toggleServiceStatus(id);
          showToast(`Status: ${newStatus}`);
          renderServices();
          updateNavBadges();
        });
      });

      workspace.querySelectorAll('[data-action="delete-service"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allServices.find((s) => s.id === id);
          openConfirmDialog({
            root: workspace,
            title: 'Delete Service',
            message: `Delete "${item?.title || 'this service'}"? This cannot be undone.`,
            onConfirm: () => {
              adminStore.deleteService(id);
              showToast('Service deleted');
              renderServices();
              updateNavBadges();
            },
          });
        });
      });

      const openServiceForm = (existing?: ServiceItem) => {
        const isEdit = Boolean(existing);
        const activeLang = getCurrentLang();
        const isAmMode = activeLang === 'አማ';
        const singleLangFields = isAmMode
          ? `
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">የአገልግሎቱ ርዕስ (አማርኛ)</label>
              <input name="titleAm" required value="${escapeHtml(existing?.titleAm || existing?.title || '')}" placeholder="የአገልግሎት ርዕስ..." class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">ዝርዝር መግለጫ (አማርኛ)</label>
              ${renderRichTextToolbar('descriptionAm')}
              <textarea name="descriptionAm" rows="3" required class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(existing?.descriptionAm || existing?.description || '')}</textarea>
            </div>
          `
          : `
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Service Title (English)</label>
              <input name="title" required value="${escapeHtml(existing?.title || existing?.titleAm || '')}" placeholder="Title..." class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Description (English)</label>
              ${renderRichTextToolbar('description')}
              <textarea name="description" rows="3" required class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(existing?.description || existing?.descriptionAm || '')}</textarea>
            </div>
          `;
        const fields = `
          ${singleLangFields}
          <div class="grid sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Category</label>
              <input name="category" required value="${escapeHtml(existing?.category || 'Legal & Advocacy')}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Order</label>
              <input name="sortOrder" type="number" min="1" value="${existing?.sortOrder ?? 1}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
              <select name="status" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">
                <option value="Published" ${existing?.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${existing?.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Icon Class</label>
            <input name="icon" value="${escapeHtml(existing?.icon || 'fa-scale-balanced')}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 font-mono focus:outline-none focus:border-[#00158a]" />
          </div>
        `;

        openModal(
          isEdit ? (isAmMode ? 'አገልግሎት አስተካክል' : 'Edit Service') : (isAmMode ? 'አዲስ አገልግሎት ጨምር' : 'New Service'),
          fields,
          async (fd) => {
            const titleInput = String(fd.get(isAmMode ? 'titleAm' : 'title') || '').trim();
            const descInput = String(fd.get(isAmMode ? 'descriptionAm' : 'description') || '').trim();
            const [titlePair, descPair] = await translateMissingCounterparts(
              [
                { eng: isAmMode ? '' : titleInput, am: isAmMode ? titleInput : '' },
                { eng: isAmMode ? '' : descInput, am: isAmMode ? descInput : '' },
              ],
              activeLang
            );
            const item: ServiceItem = {
              id: existing ? existing.id : 'srv-' + Date.now(),
              title: titlePair.eng,
              titleAm: titlePair.am,
              description: descPair.eng,
              descriptionAm: descPair.am,
              category: String(fd.get('category')).trim(),
              sortOrder: Number(fd.get('sortOrder') || 1),
              icon: String(fd.get('icon')).trim() || 'fa-scale-balanced',
              status: (fd.get('status') as any) || 'Published',
            };

            if (isEdit) {
              adminStore.updateService(existing!.id, item);
              showToast(isAmMode ? 'አገልግሎቱ ተሻሽሏል' : 'Service updated');
            } else {
              adminStore.addService(item);
              showToast(isAmMode ? 'አዲስ አገልግሎት ተፈጥሯል' : 'Service created');
            }
            renderServices();
            updateNavBadges();
          }
        );
      };

      workspace.querySelector('#btn-add-service')?.addEventListener('click', () => openServiceForm());
      workspace.querySelectorAll('[data-action="edit-service"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allServices.find((s) => s.id === id);
          if (item) openServiceForm(item);
        });
      });
    };

    // ------------------------------------------------------------------------
    // TAB: NEWS & BULLETINS (With Image File Upload)
    // ------------------------------------------------------------------------
    const renderNews = () => {
      topBarTitle.textContent = 'News & Bulletins';
      const allNews = adminStore.getNews();
      const st = state.news;

      let filtered = allNews.filter((n) => {
        const matchesQuery =
          !st.search ||
          n.title.toLowerCase().includes(st.search.toLowerCase()) ||
          n.content.toLowerCase().includes(st.search.toLowerCase());
        const matchesCat = st.category === 'all' || n.category === st.category;
        const matchesStatus = st.status === 'all' || n.status === st.status;
        return matchesQuery && matchesCat && matchesStatus;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / st.pageSize));
      if (st.page > totalPages) st.page = totalPages;
      const start = (st.page - 1) * st.pageSize;
      const pageItems = filtered.slice(start, start + st.pageSize);

      const categories = Array.from(new Set(allNews.map((n) => n.category)));

      workspace.innerHTML = `
        <div class="space-y-4">
          
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <input id="news-search" type="text" placeholder="Search news..." value="${escapeHtml(
                st.search
              )}" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 w-48 sm:w-64" />

              <select id="news-cat-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Categories</option>
                ${categories.map((c) => `<option value="${escapeHtml(c)}" ${st.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              </select>

              <select id="news-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Status</option>
                <option value="Published" ${st.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${st.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>

            <button id="btn-add-news" class="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-plus text-[10px]"></i>
              <span>New Article</span>
            </button>
          </div>

          <div class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                    <th class="py-3 px-4 w-12">#</th>
                    <th class="py-3 px-4 w-14">Image</th>
                    <th class="py-3 px-4">Title</th>
                    <th class="py-3 px-4">Category</th>
                    <th class="py-3 px-4">Date</th>
                    <th class="py-3 px-4 text-center">Status</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${
                    pageItems.length === 0
                      ? `<tr><td colspan="7" class="py-10 text-center text-slate-400">No articles found.</td></tr>`
                      : pageItems
                          .map(
                            (n, idx) => `
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                      <td class="py-3 px-4">
                        <img src="${escapeHtml(
                          n.image || '/images/hero_transport_hub.jpg'
                        )}" class="w-10 h-10 rounded-lg object-cover border border-slate-200 bg-white" onerror="this.src='/images/hero_transport_hub.jpg'"/>
                      </td>
                      <td class="py-3 px-4">
                        <div class="font-semibold text-slate-900">${escapeHtml(n.title)}</div>
                        <div class="text-slate-500 text-[11px] line-clamp-1 mt-0.5">${escapeHtml(n.content)}</div>
                      </td>
                      <td class="py-3 px-4 text-slate-600">${escapeHtml(n.category)}</td>
                      <td class="py-3 px-4 text-slate-500 whitespace-nowrap">${escapeHtml(n.publishDate)}</td>
                      <td class="py-3 px-4 text-center">
                        <button data-action="toggle-news" data-id="${n.id}" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                              n.status === 'Published'
                                ? 'bg-primary-50 text-primary-700 border border-primary-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }">
                          <i class="fa-solid ${n.status === 'Published' ? 'fa-check text-[10px]' : 'fa-minus text-[10px]'}"></i>
                          <span>${n.status}</span>
                        </button>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button data-action="edit-news" data-id="${n.id}" class="px-2.5 py-1 text-slate-700 hover:text-primary-600 font-semibold cursor-pointer">
                            Edit
                          </button>
                          <button data-action="delete-news" data-id="${n.id}" class="px-2.5 py-1 text-slate-500 hover:text-slate-900 font-semibold cursor-pointer">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>`
                          )
                          .join('')
                  }
                </tbody>
              </table>
            </div>

            <div id="news-pagination-mount"></div>
          </div>
        </div>
      `;

      const mount = workspace.querySelector('#news-pagination-mount');
      if (mount) {
        mount.appendChild(
          renderPaginationControls(filtered.length, st.page, st.pageSize, (newPage) => {
            st.page = newPage;
            renderNews();
          })
        );
      }

      workspace.querySelector('#news-search')?.addEventListener('input', (e) => {
        st.search = (e.target as HTMLInputElement).value;
        st.page = 1;
        renderNews();
      });
      workspace.querySelector('#news-cat-filter')?.addEventListener('change', (e) => {
        st.category = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderNews();
      });
      workspace.querySelector('#news-status-filter')?.addEventListener('change', (e) => {
        st.status = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderNews();
      });

      workspace.querySelectorAll('[data-action="toggle-news"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const newStatus = adminStore.toggleNewsStatus(id);
          showToast(`Status: ${newStatus}`);
          renderNews();
          updateNavBadges();
        });
      });

      workspace.querySelectorAll('[data-action="delete-news"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allNews.find((n) => n.id === id);
          openConfirmDialog({
            root: workspace,
            title: 'Delete Article',
            message: `Delete "${item?.title || 'this article'}" from News & Bulletins?`,
            onConfirm: () => {
              adminStore.deleteNews(id);
              showToast('Article deleted');
              renderNews();
              updateNavBadges();
            },
          });
        });
      });

      const openNewsForm = (existing?: NewsItem) => {
        const isEdit = Boolean(existing);
        const activeLang = getCurrentLang();
        const isAmMode = activeLang === 'አማ';
        const singleLangFields = isAmMode
          ? `
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">የዜናው ርዕስ (አማርኛ)</label>
              <input name="titleAm" required value="${escapeHtml(existing?.titleAm || existing?.title || '')}" placeholder="የዜና ርዕስ..." class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">ዝርዝር ይዘት (አማርኛ)</label>
              ${renderRichTextToolbar('contentAm')}
              <textarea name="contentAm" rows="5" required class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(existing?.contentAm || existing?.content || '')}</textarea>
            </div>
          `
          : `
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Headline (English)</label>
              <input name="title" required value="${escapeHtml(existing?.title || existing?.titleAm || '')}" placeholder="Article title..." class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Content (English)</label>
              ${renderRichTextToolbar('content')}
              <textarea name="content" rows="5" required class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(existing?.content || existing?.contentAm || '')}</textarea>
            </div>
          `;
        const fields = `
          ${singleLangFields}
          <div class="grid sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Category</label>
              <input name="category" required value="${escapeHtml(existing?.category || 'Transport Policy')}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Publish Date</label>
              <input name="publishDate" value="${escapeHtml(existing?.publishDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
              <select name="status" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">
                <option value="Published" ${existing?.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${existing?.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-3 items-end">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Author</label>
              <input name="author" value="${escapeHtml(existing?.author || 'Secretariat Directorate')}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <label class="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-[3px] bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer">
              <input type="checkbox" name="featured" ${existing?.featured ? 'checked' : ''} class="rounded border-slate-300 text-[#00158a]" />
              <span>Featured on Home Hero / Newsroom</span>
            </label>
          </div>

          ${renderImageUploadInput('image', 'Cover Image File', existing?.image || '', [
            { label: 'Transport Hub', value: '/images/hero_transport_hub.jpg' },
            { label: 'Media & Press', value: '/images/news_hero_press.jpg' },
            { label: 'Fleet Terminal', value: '/images/about_hero_fleet.jpg' },
          ])}
        `;

        openModal(
          isEdit ? (isAmMode ? 'ዜና አስተካክል' : 'Edit Article') : (isAmMode ? 'አዲስ ዜና ጨምር' : 'New Article'),
          fields,
          async (fd) => {
            const titleInput = String(fd.get(isAmMode ? 'titleAm' : 'title') || '').trim();
            const contentInput = String(fd.get(isAmMode ? 'contentAm' : 'content') || '').trim();
            const [titlePair, contentPair] = await translateMissingCounterparts(
              [
                { eng: isAmMode ? '' : titleInput, am: isAmMode ? titleInput : '' },
                { eng: isAmMode ? '' : contentInput, am: isAmMode ? contentInput : '' },
              ],
              activeLang
            );
            const item: NewsItem = {
              id: existing ? existing.id : 'news-' + Date.now(),
              title: titlePair.eng,
              titleAm: titlePair.am,
              category: String(fd.get('category')).trim(),
              status: (fd.get('status') as any) || 'Published',
              featured: fd.get('featured') === 'on',
              author: String(fd.get('author')).trim(),
              image: String(fd.get('image')).trim() || '/images/hero_transport_hub.jpg',
              content: contentPair.eng,
              contentAm: contentPair.am,
              publishDate: String(fd.get('publishDate') || '').trim() ||
                new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              views: existing ? existing.views : 120,
              readTime: '3 min read',
            };

            if (isEdit) {
              adminStore.updateNews(existing!.id, item);
              showToast(isAmMode ? 'ዜናው ተሻሽሏል' : 'Article updated');
            } else {
              adminStore.addNews(item);
              showToast(isAmMode ? 'ዜናው ታትሟል' : 'Article published');
            }
            renderNews();
            updateNavBadges();
          }
        );
      };

      workspace.querySelector('#btn-add-news')?.addEventListener('click', () => openNewsForm());
      workspace.querySelectorAll('[data-action="edit-news"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allNews.find((n) => n.id === id);
          if (item) openNewsForm(item);
        });
      });
    };

    // ------------------------------------------------------------------------
    // TAB: VACANCIES
    // ------------------------------------------------------------------------
    const renderVacancies = () => {
      topBarTitle.textContent = 'Job Vacancies';
      const todayMs = new Date().setHours(0, 0, 0, 0);
      adminStore.getVacancies().forEach((v) => {
        const dl = Date.parse(v.deadline);
        if (v.status === 'Active' && !Number.isNaN(dl) && dl < todayMs) {
          adminStore.updateVacancy(v.id, { status: 'Closed' });
        }
      });
      const allVacancies = adminStore.getVacancies();
      const activeCount = allVacancies.filter((v) => v.status === 'Active').length;
      const st = state.vacancies;

      let filtered = allVacancies.filter((v) => {
        const matchesQuery =
          !st.search ||
          v.title.toLowerCase().includes(st.search.toLowerCase()) ||
          (v.employerName || '').toLowerCase().includes(st.search.toLowerCase()) ||
          v.station.toLowerCase().includes(st.search.toLowerCase());
        const matchesType = st.type === 'all' || v.type === st.type;
        const matchesStatus = st.status === 'all' || v.status === st.status;
        return matchesQuery && matchesType && matchesStatus;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / st.pageSize));
      if (st.page > totalPages) st.page = totalPages;
      const start = (st.page - 1) * st.pageSize;
      const pageItems = filtered.slice(start, start + st.pageSize);

      workspace.innerHTML = `
        <div class="space-y-4">
          <div class="bg-[#eef5fd] border border-blue-200/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-[#00158a] font-bold">Live Public Vacancy Sync:</strong>
              <span>Showing <strong>${activeCount}</strong> active of <strong>${allVacancies.length}</strong> total managed openings on <code class="px-1.5 py-0.5 rounded bg-white border border-blue-200 text-[#00158a]">/vacancies</code>. Changes publish automatically.</span>
            </div>
            <a href="/vacancies" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-[#00158a] hover:bg-[#00158a] hover:text-white text-xs font-bold transition-colors no-underline">
              <span>View Live Page</span>
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
            </a>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2">
              <input id="vac-search" type="text" placeholder="Search vacancies..." value="${escapeHtml(
                st.search
              )}" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] w-48 sm:w-64" />

              <select id="vac-type-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-[#00158a]">
                <option value="all">All Types</option>
                <option value="Full-Time" ${st.type === 'Full-Time' ? 'selected' : ''}>Full-Time</option>
                <option value="Contract" ${st.type === 'Contract' ? 'selected' : ''}>Contract</option>
                <option value="Part-Time" ${st.type === 'Part-Time' ? 'selected' : ''}>Part-Time</option>
              </select>

              <select id="vac-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-[#00158a]">
                <option value="all">All Status</option>
                <option value="Active" ${st.status === 'Active' ? 'selected' : ''}>Active</option>
                <option value="Closed" ${st.status === 'Closed' ? 'selected' : ''}>Closed</option>
              </select>
            </div>

            <button id="btn-add-vacancy" class="px-4 py-2 rounded-xl bg-[#00158a] hover:bg-[#00106e] text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-plus text-[10px]"></i>
              <span>New Vacancy</span>
            </button>
          </div>

          <div class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                    <th class="py-3 px-4 w-12">#</th>
                    <th class="py-3 px-4">Position &amp; Employer</th>
                    <th class="py-3 px-4">Station</th>
                    <th class="py-3 px-4">Type</th>
                    <th class="py-3 px-4">Deadline</th>
                    <th class="py-3 px-4 text-center">Status</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${
                    pageItems.length === 0
                      ? `<tr><td colspan="7" class="py-10 text-center text-slate-400">No vacancies published yet. Click <strong>+ New Vacancy</strong> to publish a position to the live Career Opportunities page.</td></tr>`
                      : pageItems
                          .map(
                            (v, idx) => `
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                      <td class="py-3 px-4">
                        <div class="font-semibold text-slate-900">${escapeHtml(v.title)}</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">${escapeHtml(v.employerName || 'ETEF Secretariat')} • ${escapeHtml(v.department || v.category || 'Operations')}</div>
                      </td>
                      <td class="py-3 px-4 text-slate-600">${escapeHtml(v.station)}</td>
                      <td class="py-3 px-4 text-slate-600">${escapeHtml(v.type)}</td>
                      <td class="py-3 px-4 text-slate-500 whitespace-nowrap">${escapeHtml(v.deadline)}</td>
                      <td class="py-3 px-4 text-center">
                        <button data-action="toggle-vacancy" data-id="${v.id}" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                              v.status === 'Active'
                                ? 'bg-[#eef5fd] text-[#00158a] border border-blue-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }">
                          <i class="fa-solid ${v.status === 'Active' ? 'fa-check text-[10px]' : 'fa-minus text-[10px]'}"></i>
                          <span>${v.status}</span>
                        </button>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button data-action="edit-vacancy" data-id="${v.id}" class="px-2.5 py-1 text-slate-700 hover:text-[#00158a] font-semibold cursor-pointer">
                            Edit
                          </button>
                          <button data-action="delete-vacancy" data-id="${v.id}" class="px-2.5 py-1 text-rose-600 hover:text-rose-800 font-semibold cursor-pointer">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>`
                          )
                          .join('')
                  }
                </tbody>
              </table>
            </div>

            <div id="vac-pagination-mount"></div>
          </div>
        </div>
      `;

      const mount = workspace.querySelector('#vac-pagination-mount');
      if (mount) {
        mount.appendChild(
          renderPaginationControls(filtered.length, st.page, st.pageSize, (newPage) => {
            st.page = newPage;
            renderVacancies();
          })
        );
      }

      workspace.querySelector('#vac-search')?.addEventListener('input', (e) => {
        st.search = (e.target as HTMLInputElement).value;
        st.page = 1;
        renderVacancies();
      });
      workspace.querySelector('#vac-type-filter')?.addEventListener('change', (e) => {
        st.type = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderVacancies();
      });
      workspace.querySelector('#vac-status-filter')?.addEventListener('change', (e) => {
        st.status = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderVacancies();
      });

      workspace.querySelectorAll('[data-action="toggle-vacancy"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const newStatus = adminStore.toggleVacancyStatus(id);
          showToast(`Vacancy status updated to ${newStatus}`);
          renderVacancies();
          updateNavBadges();
        });
      });

      workspace.querySelectorAll('[data-action="delete-vacancy"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allVacancies.find((v) => v.id === id);
          openConfirmDialog({
            root: workspace,
            title: 'Delete Vacancy',
            message: `Delete "${item?.title || 'this vacancy'}"? This will immediately remove it from /vacancies.`,
            onConfirm: () => {
              adminStore.deleteVacancy(id);
              showToast('Vacancy deleted from live page');
              renderVacancies();
              updateNavBadges();
            },
          });
        });
      });

      const openVacancyForm = (existing?: VacancyItem) => {
        const isEdit = Boolean(existing);
        const activeLang = getCurrentLang();
        const isAmMode = activeLang === 'አማ';

        const fields = `
          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Position Title (English) *</label>
              <input name="title" required value="${escapeHtml(existing?.title || '')}" placeholder="e.g. Senior Policy & Advocacy Officer" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Position Title (Amharic - optional)</label>
              <input name="titleAm" value="${escapeHtml(existing?.titleAm || '')}" placeholder="አማርኛ ርዕስ (ባዶ ከሆነ በራስ-ሰር ይተረጎማል)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
          </div>

          <div class="grid sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Employer Type</label>
              <select name="employerType" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">
                <option value="etef" ${(!existing?.employerType || existing.employerType === 'etef') ? 'selected' : ''}>ETEF Secretariat</option>
                <option value="member" ${existing?.employerType === 'member' ? 'selected' : ''}>Member Organization</option>
                <option value="partner" ${existing?.employerType === 'partner' ? 'selected' : ''}>Partner Organization</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Hiring Organization Name</label>
              <input name="employerName" value="${escapeHtml(existing?.employerName || 'Ethiopian Transport Employers Federation')}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Public Filter Category</label>
              <select name="filterCategory" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">
                <option value="policy" ${existing?.filterCategory === 'policy' ? 'selected' : ''}>Policy &amp; Advocacy</option>
                <option value="logistics" ${(!existing?.filterCategory || existing.filterCategory === 'logistics') ? 'selected' : ''}>Logistics &amp; Supply Chain</option>
                <option value="admin" ${existing?.filterCategory === 'admin' ? 'selected' : ''}>Administration</option>
                <option value="training" ${existing?.filterCategory === 'training' ? 'selected' : ''}>Training &amp; Safety</option>
              </select>
            </div>
          </div>

          <div class="grid sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Department / Field Badge</label>
              <input name="department" value="${escapeHtml(existing?.department || existing?.category || 'Policy & Government Relations')}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Duty Station *</label>
              <input name="station" required value="${escapeHtml(existing?.station || 'Addis Ababa, Ethiopia')}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Contract Type</label>
              <select name="type" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">
                <option value="Full-Time" ${existing?.type === 'Full-Time' || existing?.type === 'Full-time' ? 'selected' : ''}>Full-Time</option>
                <option value="Contract" ${existing?.type === 'Contract' ? 'selected' : ''}>Contract</option>
                <option value="Part-Time" ${existing?.type === 'Part-Time' ? 'selected' : ''}>Part-Time</option>
                <option value="Internship" ${existing?.type === 'Internship' ? 'selected' : ''}>Internship</option>
              </select>
            </div>
          </div>

          <div class="grid sm:grid-cols-4 gap-3 pt-1">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Salary / Remuneration</label>
              <input name="salary" value="${escapeHtml(existing?.salary || 'Competitive')}" placeholder="e.g. ETB 25,000 - 32,000" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Apply Email</label>
              <input name="applyEmail" type="email" value="${escapeHtml(existing?.applyEmail || 'hr@etef.org.et')}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Deadline (YYYY-MM-DD) *</label>
              <input name="deadline" required value="${escapeHtml(existing?.deadline || '2026-12-31')}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
              <select name="status" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">
                <option value="Active" ${(!existing?.status || existing.status === 'Active') ? 'selected' : ''}>Active (Published)</option>
                <option value="Closed" ${existing?.status === 'Closed' ? 'selected' : ''}>Closed (Hidden)</option>
              </select>
            </div>
          </div>

          <div class="pt-2 border-t border-slate-100">
            <label class="block text-xs font-semibold text-slate-800 mb-1">Role Overview (English) *</label>
            ${renderRichTextToolbar('overview')}
            <textarea name="overview" rows="2" required class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(existing?.overview || '')}</textarea>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Role Overview (Amharic - optional)</label>
            <textarea name="overviewAm" rows="2" placeholder="ባዶ ከተተወ ከእንግሊዝኛው በራስ-ሰር ይተረጎማል" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(existing?.overviewAm || '')}</textarea>
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Key Responsibilities (one per line)</label>
              <textarea name="responsibilitiesEng" rows="3" placeholder="Represent ETEF at tripartite forums&#10;Coordinate member workshops" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(existing?.responsibilitiesEng || '')}</textarea>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Candidate Requirements (one per line)</label>
              <textarea name="requirementsEng" rows="3" placeholder="BA/LLB in Transport Management or Law&#10;5+ years relevant experience" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(existing?.requirementsEng || '')}</textarea>
            </div>
          </div>
        `;

        openModal(
          isEdit ? (isAmMode ? 'ክፍት የሥራ ቦታ አስተካክል' : 'Edit Vacancy') : (isAmMode ? 'አዲስ ክፍት የሥራ ቦታ' : 'New Vacancy'),
          fields,
          async (fd) => {
            const deadlineVal = String(fd.get('deadline')).trim();
            const parsedDeadline = Date.parse(deadlineVal);
            const isPastDeadline = !Number.isNaN(parsedDeadline) && parsedDeadline < new Date().setHours(0, 0, 0, 0);
            const requestedStatus = (fd.get('status') as 'Active' | 'Closed') || 'Active';
            const finalStatus = isPastDeadline && requestedStatus === 'Active' ? 'Closed' : requestedStatus;

            const titleEngInput = String(fd.get('title') || '').trim();
            const titleAmInput = String(fd.get('titleAm') || '').trim();
            const overviewEngInput = String(fd.get('overview') || '').trim();
            const overviewAmInput = String(fd.get('overviewAm') || '').trim();
            const respEngInput = String(fd.get('responsibilitiesEng') || '').trim();
            const reqEngInput = String(fd.get('requirementsEng') || '').trim();

            const [titlePair, overviewPair, respPair, reqPair] = await translateMissingCounterparts(
              [
                { eng: titleEngInput, am: titleAmInput },
                { eng: overviewEngInput, am: overviewAmInput },
                { eng: respEngInput, am: existing?.responsibilitiesAm || '' },
                { eng: reqEngInput, am: existing?.requirementsAm || '' },
              ],
              'ENG'
            );

            const deptVal = String(fd.get('department') || 'Operations').trim();
            const employerTypeVal = (String(fd.get('employerType') || 'etef') as 'etef' | 'member' | 'partner');
            const employerNameVal = String(fd.get('employerName') || 'Ethiopian Transport Employers Federation').trim();
            const filterCatVal = (String(fd.get('filterCategory') || 'logistics') as 'policy' | 'logistics' | 'admin' | 'training');

            const item: VacancyItem = {
              id: existing ? existing.id : 'vac-' + Date.now(),
              title: titlePair.eng || titleEngInput,
              titleAm: titlePair.am || titleAmInput || titleEngInput,
              employerType: employerTypeVal,
              employerName: employerNameVal,
              filterCategory: filterCatVal,
              department: deptVal,
              station: String(fd.get('station')).trim(),
              type: String(fd.get('type')).trim(),
              deadline: deadlineVal,
              status: finalStatus,
              overview: overviewPair.eng || overviewEngInput,
              overviewAm: overviewPair.am || overviewAmInput || overviewEngInput,
              responsibilitiesEng: respPair.eng || respEngInput,
              responsibilitiesAm: respPair.am || existing?.responsibilitiesAm || respEngInput,
              requirementsEng: reqPair.eng || reqEngInput,
              requirementsAm: reqPair.am || existing?.requirementsAm || reqEngInput,
              category: deptVal,
              salary: String(fd.get('salary') || 'Competitive').trim(),
              applyEmail: String(fd.get('applyEmail') || 'hr@etef.org.et').trim(),
              candidates: existing ? existing.candidates : 0,
            };

            if (isEdit) {
              adminStore.updateVacancy(existing!.id, item);
              showToast(isPastDeadline ? 'Vacancy auto-closed (deadline passed)' : 'Vacancy updated & synced to /vacancies');
            } else {
              adminStore.addVacancy(item);
              showToast(isPastDeadline ? 'Vacancy posted & auto-closed (past deadline)' : 'Vacancy published live to /vacancies');
            }
            renderVacancies();
            updateNavBadges();
          }
        );
      };

      workspace.querySelector('#btn-add-vacancy')?.addEventListener('click', () => openVacancyForm());
      workspace.querySelectorAll('[data-action="edit-vacancy"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allVacancies.find((v) => v.id === id);
          if (item) openVacancyForm(item);
        });
      });
    };

    // ------------------------------------------------------------------------
    // TAB: PARTNERS & SPONSORS (With Logo File Upload)
    // ------------------------------------------------------------------------
    const renderPartners = () => {
      topBarTitle.textContent = 'Partners & Sponsors';
      const allPartners = adminStore.getPartners();
      const st = state.partners;

      let filtered = allPartners.filter((p) => {
        const matchesQuery =
          !st.search ||
          p.name.toLowerCase().includes(st.search.toLowerCase()) ||
          p.sector.toLowerCase().includes(st.search.toLowerCase());
        const matchesTier = st.tier === 'all' || p.tier === st.tier;
        const pStatus = p.status || 'Published';
        const matchesStatus = st.status === 'all' || pStatus === st.status;
        return matchesQuery && matchesTier && matchesStatus;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / st.pageSize));
      if (st.page > totalPages) st.page = totalPages;
      const start = (st.page - 1) * st.pageSize;
      const pageItems = filtered.slice(start, start + st.pageSize);

      const tiers = ['1st Level Sponsor', '2nd Level Sponsor', '3rd Level Sponsor', 'Partner'];

      workspace.innerHTML = `
        <div class="space-y-4">
          <div class="bg-[#eef5fd] border border-blue-200/80 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-[#00158a] font-bold">Organized Public Directory:</strong>
              <span>Assign items as <strong>1st Level Sponsor</strong>, <strong>2nd Level Sponsor</strong>, <strong>3rd Level Sponsor</strong>, or <strong>Partner</strong> — rendered in separate sections on <code class="px-1.5 py-0.5 rounded bg-white border border-blue-200 text-[#00158a]">/partners</code>.</span>
            </div>
            <a href="/partners" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-[#00158a] hover:bg-[#00158a] hover:text-white text-xs font-bold transition-colors no-underline">
              <span>View Live Page</span>
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
            </a>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2">
              <input id="pt-search" type="text" placeholder="Search partners & sponsors..." value="${escapeHtml(
                st.search
              )}" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a] w-48 sm:w-64" />

              <select id="pt-tier-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-[#00158a]">
                <option value="all">All Levels &amp; Partners</option>
                ${tiers.map((t) => `<option value="${escapeHtml(t)}" ${st.tier === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
              </select>

              <select id="pt-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-[#00158a]">
                <option value="all">All Status</option>
                <option value="Published" ${st.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${st.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>

            <button id="btn-add-partner" class="px-4 py-2 rounded-xl bg-[#00158a] hover:bg-[#00106e] text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-plus text-[10px]"></i>
              <span>Add Sponsor / Partner</span>
            </button>
          </div>

          <div class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                    <th class="py-3 px-4 w-12">#</th>
                    <th class="py-3 px-4 w-14">Logo</th>
                    <th class="py-3 px-4">Organization</th>
                    <th class="py-3 px-4">Level / Role</th>
                    <th class="py-3 px-4 text-center">Status</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${
                    pageItems.length === 0
                      ? `<tr><td colspan="6" class="py-10 text-center text-slate-400">No partners or sponsors found.</td></tr>`
                      : pageItems
                          .map((p, idx) => {
                            const pStatus = p.status || 'Published';
                            return `
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                      <td class="py-3 px-4">
                        <img src="${escapeHtml(
                          p.logo || '/favicon.png'
                        )}" class="w-8 h-8 rounded-lg object-contain bg-white border border-slate-200 p-0.5" onerror="this.src='/favicon.png'"/>
                      </td>
                      <td class="py-3 px-4">
                        <div class="font-semibold text-slate-900">${escapeHtml(p.name)}</div>
                        <div class="text-slate-500 text-[11px] line-clamp-1">${escapeHtml(p.sector)}</div>
                      </td>
                      <td class="py-3 px-4">
                        <span class="inline-block px-2 py-0.5 rounded bg-[#eef5fd] text-[#00158a] border border-blue-200 text-[10.5px] font-bold">${escapeHtml(p.tier)}</span>
                      </td>
                      <td class="py-3 px-4 text-center">
                        <button data-action="toggle-partner" data-id="${p.id}" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                              pStatus === 'Published'
                                ? 'bg-[#eef5fd] text-[#00158a] border border-blue-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }">
                          <i class="fa-solid ${pStatus === 'Published' ? 'fa-check text-[10px]' : 'fa-minus text-[10px]'}"></i>
                          <span>${pStatus}</span>
                        </button>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button data-action="edit-partner" data-id="${p.id}" class="px-2.5 py-1 text-slate-700 hover:text-[#00158a] font-semibold cursor-pointer">
                            Edit
                          </button>
                          <button data-action="delete-partner" data-id="${p.id}" class="px-2.5 py-1 text-rose-600 hover:text-rose-800 font-semibold cursor-pointer">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>`;
                          })
                          .join('')
                  }
                </tbody>
              </table>
            </div>

            <div id="pt-pagination-mount"></div>
          </div>
        </div>
      `;

      const mount = workspace.querySelector('#pt-pagination-mount');
      if (mount) {
        mount.appendChild(
          renderPaginationControls(filtered.length, st.page, st.pageSize, (newPage) => {
            st.page = newPage;
            renderPartners();
          })
        );
      }

      workspace.querySelector('#pt-search')?.addEventListener('input', (e) => {
        st.search = (e.target as HTMLInputElement).value;
        st.page = 1;
        renderPartners();
      });
      workspace.querySelector('#pt-tier-filter')?.addEventListener('change', (e) => {
        st.tier = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderPartners();
      });
      workspace.querySelector('#pt-status-filter')?.addEventListener('change', (e) => {
        st.status = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderPartners();
      });

      workspace.querySelectorAll('[data-action="toggle-partner"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const newStatus = adminStore.togglePartnerStatus(id);
          showToast(`Status: ${newStatus}`);
          renderPartners();
          updateNavBadges();
        });
      });

      workspace.querySelectorAll('[data-action="delete-partner"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allPartners.find((p) => p.id === id);
          openConfirmDialog({
            root: workspace,
            title: 'Delete Partner',
            message: `Delete "${item?.name || 'this partner'}"? This cannot be undone.`,
            onConfirm: () => {
              adminStore.deletePartner(id);
              showToast('Partner deleted');
              renderPartners();
              updateNavBadges();
            },
          });
        });
      });

      const openPartnerForm = (existing?: PartnerItem) => {
        const isEdit = Boolean(existing);
        const activeLang = getCurrentLang();
        const isAmMode = activeLang === 'አማ';
        const fields = `
          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">${isAmMode ? 'የአጋሩ ድርጅት ስም (አማርኛ)' : 'Partner Organization Name (English)'}</label>
            <input name="partnerName" required value="${escapeHtml(isAmMode ? existing?.nameAm || existing?.name || '' : existing?.name || existing?.nameAm || '')}" placeholder="${isAmMode ? 'የድርጅቱ ስም...' : 'Name...'}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
          </div>

          <div class="grid sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">${isAmMode ? 'ዘርፍ (አማርኛ)' : 'Sector (English)'}</label>
              <input name="partnerSector" required value="${escapeHtml(isAmMode ? existing?.sectorAm || existing?.sector || 'የፋይናንስ እና የተሽከርካሪ ብድር' : existing?.sector || existing?.sectorAm || 'Financial & Fleet Credit')}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Website Link</label>
              <input name="websiteUrl" type="url" value="${escapeHtml(existing?.websiteUrl || '')}" placeholder="https://..." class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Display Order</label>
              <input name="sortOrder" type="number" min="1" value="${existing?.sortOrder ?? 1}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Sponsor Level / Partnership Role</label>
              <select name="tier" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">
                <option value="1st Level Sponsor" ${/1st|first|1ኛ/i.test(existing?.tier || '') ? 'selected' : ''}>1st Level Sponsor</option>
                <option value="2nd Level Sponsor" ${/2nd|second|2ኛ/i.test(existing?.tier || '') ? 'selected' : ''}>2nd Level Sponsor</option>
                <option value="3rd Level Sponsor" ${/3rd|third|3ኛ/i.test(existing?.tier || '') ? 'selected' : ''}>3rd Level Sponsor</option>
                <option value="Partner" ${(!existing?.tier || !/sponsor|1st|2nd|3rd|1ኛ|2ኛ|3ኛ/i.test(existing?.tier || '')) ? 'selected' : ''}>Partner (Strategic / Institutional)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
              <select name="status" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">
                <option value="Published" ${(existing?.status || 'Published') === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${(existing?.status || 'Published') === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>
          </div>

          ${renderImageUploadInput('logo', 'Logo Image File (Drag & Drop or Open)', existing?.logo || '', [
            { label: 'Nile Insurance Logo', value: '/images/sponsors/partner_nile.png' },
            { label: 'CBE Bank Logo', value: '/images/sponsors/partner_cbe.png' },
            { label: 'ESLSE Shipping Logo', value: '/images/sponsors/partner_esl.png' },
            { label: 'Africa Insurance Logo', value: '/images/sponsors/partner_africa_ins.png' },
            { label: 'Awash Insurance Logo', value: '/images/sponsors/partner_awash_ins.png' },
            { label: 'Bunna Insurance Logo', value: '/images/sponsors/partner_bunna_ins.jpg' },
            { label: 'Global Insurance Logo', value: '/images/sponsors/partner_global_ins.png' },
            { label: 'Tsehay Insurance Logo', value: '/images/sponsors/partner_tsehay_ins.png' },
            { label: 'Equatorial Business Group Logo', value: '/images/sponsors/partner_ebg.png' },
            { label: 'Roads Admin (ERA) Logo', value: '/images/partner_era.png' },
            { label: 'Ministry of Transport Logo', value: '/images/partner_mot.png' },
            { label: 'ETEF Emblem', value: '/images/etef_logo.png' },
          ])}

          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">${isAmMode ? 'ዝርዝር መግለጫ (አማርኛ)' : 'Description (English)'}</label>
            <textarea name="partnerDesc" rows="3" required class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(isAmMode ? existing?.descriptionAm || existing?.description || '' : existing?.description || existing?.descriptionAm || '')}</textarea>
          </div>
        `;

        openModal(
          isEdit ? (isAmMode ? 'አጋር አስተካክል' : 'Edit Partner') : (isAmMode ? 'አዲስ አጋር ጨምር' : 'New Partner'),
          fields,
          async (fd) => {
            const nameInput = String(fd.get('partnerName') || '').trim();
            const sectorInput = String(fd.get('partnerSector') || '').trim();
            const descInput = String(fd.get('partnerDesc') || '').trim();
            const tierVal = String(fd.get('tier') || '').trim();
            const [namePair, sectorPair, descPair, tierPair] = await translateMissingCounterparts(
              [
                { eng: isAmMode ? '' : nameInput, am: isAmMode ? nameInput : '' },
                { eng: isAmMode ? '' : sectorInput, am: isAmMode ? sectorInput : '' },
                { eng: isAmMode ? '' : descInput, am: isAmMode ? descInput : '' },
                { eng: tierVal, am: '' },
              ],
              activeLang
            );
            const item: PartnerItem = {
              id: existing ? existing.id : 'partner-' + Date.now(),
              name: namePair.eng,
              nameAm: namePair.am,
              sector: sectorPair.eng,
              sectorAm: sectorPair.am,
              websiteUrl: String(fd.get('websiteUrl') || '').trim(),
              sortOrder: Number(fd.get('sortOrder') || 1),
              tier: tierVal,
              tierAm: tierPair.am,
              logo: String(fd.get('logo')).trim() || '/images/etef_logo.png',
              status: (fd.get('status') as any) || 'Published',
              description: descPair.eng,
              descriptionAm: descPair.am,
              since: existing ? existing.since : '2026',
              accordType: tierVal,
            };

            if (isEdit) {
              adminStore.updatePartner(existing!.id, item);
              showToast(isAmMode ? 'አጋሩ ተሻሽሏል' : 'Partner updated');
            } else {
              adminStore.addPartner(item);
              showToast(isAmMode ? 'አጋሩ ተጨምሯል' : 'Partner added');
            }
            renderPartners();
            updateNavBadges();
          }
        );
      };

      workspace.querySelector('#btn-add-partner')?.addEventListener('click', () => openPartnerForm());
      workspace.querySelectorAll('[data-action="edit-partner"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allPartners.find((p) => p.id === id);
          if (item) openPartnerForm(item);
        });
      });
    };

    // ------------------------------------------------------------------------
    // TAB: FAQ DESK
    // ------------------------------------------------------------------------
    const renderFaqs = () => {
      topBarTitle.textContent = 'FAQ Desk';
      const allFaqs = adminStore.getFaqs();
      const st = state.faqs;

      let filtered = allFaqs.filter((f) => {
        const matchesQuery =
          !st.search ||
          f.question.toLowerCase().includes(st.search.toLowerCase()) ||
          f.answer.toLowerCase().includes(st.search.toLowerCase());
        const matchesCat = st.category === 'all' || f.category === st.category;
        const matchesStatus = st.status === 'all' || f.status === st.status;
        return matchesQuery && matchesCat && matchesStatus;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / st.pageSize));
      if (st.page > totalPages) st.page = totalPages;
      const start = (st.page - 1) * st.pageSize;
      const pageItems = filtered.slice(start, start + st.pageSize);

      const categories = Array.from(new Set(allFaqs.map((f) => f.category)));

      workspace.innerHTML = `
        <div class="space-y-4">
          
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <input id="faq-search" type="text" placeholder="Search FAQ..." value="${escapeHtml(
                st.search
              )}" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 w-48 sm:w-64" />

              <select id="faq-cat-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Categories</option>
                ${categories.map((c) => `<option value="${escapeHtml(c)}" ${st.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              </select>

              <select id="faq-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Status</option>
                <option value="Published" ${st.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${st.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>

            <button id="btn-add-faq" class="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-plus text-[10px]"></i>
              <span>New FAQ</span>
            </button>
          </div>

          <div class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                    <th class="py-3 px-4 w-12">#</th>
                    <th class="py-3 px-4">Question</th>
                    <th class="py-3 px-4">Category</th>
                    <th class="py-3 px-4 text-center">Status</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${
                    pageItems.length === 0
                      ? `<tr><td colspan="5" class="py-10 text-center text-slate-400">No questions found.</td></tr>`
                      : pageItems
                          .map(
                            (f, idx) => `
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                      <td class="py-3 px-4">
                        <div class="font-semibold text-slate-900">${escapeHtml(f.question)}</div>
                        <div class="text-slate-500 text-[11px] line-clamp-1 mt-0.5">${escapeHtml(f.answer)}</div>
                      </td>
                      <td class="py-3 px-4 text-slate-600">${escapeHtml(f.category)}</td>
                      <td class="py-3 px-4 text-center">
                        <button data-action="toggle-faq" data-id="${f.id}" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                              f.status === 'Published'
                                ? 'bg-primary-50 text-primary-700 border border-primary-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }">
                          <i class="fa-solid ${f.status === 'Published' ? 'fa-check text-[10px]' : 'fa-minus text-[10px]'}"></i>
                          <span>${f.status}</span>
                        </button>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button data-action="edit-faq" data-id="${f.id}" class="px-2.5 py-1 text-slate-700 hover:text-primary-600 font-semibold cursor-pointer">
                            Edit
                          </button>
                          <button data-action="delete-faq" data-id="${f.id}" class="px-2.5 py-1 text-slate-500 hover:text-slate-900 font-semibold cursor-pointer">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>`
                          )
                          .join('')
                  }
                </tbody>
              </table>
            </div>

            <div id="faq-pagination-mount"></div>
          </div>
        </div>
      `;

      const mount = workspace.querySelector('#faq-pagination-mount');
      if (mount) {
        mount.appendChild(
          renderPaginationControls(filtered.length, st.page, st.pageSize, (newPage) => {
            st.page = newPage;
            renderFaqs();
          })
        );
      }

      workspace.querySelector('#faq-search')?.addEventListener('input', (e) => {
        st.search = (e.target as HTMLInputElement).value;
        st.page = 1;
        renderFaqs();
      });
      workspace.querySelector('#faq-cat-filter')?.addEventListener('change', (e) => {
        st.category = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderFaqs();
      });
      workspace.querySelector('#faq-status-filter')?.addEventListener('change', (e) => {
        st.status = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderFaqs();
      });

      workspace.querySelectorAll('[data-action="toggle-faq"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const newStatus = adminStore.toggleFaqStatus(id);
          showToast(`Status: ${newStatus}`);
          renderFaqs();
          updateNavBadges();
        });
      });

      workspace.querySelectorAll('[data-action="delete-faq"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allFaqs.find((f) => f.id === id);
          openConfirmDialog({
            root: workspace,
            title: 'Delete FAQ',
            message: `Delete "${item?.question || 'this question'}"? This cannot be undone.`,
            onConfirm: () => {
              adminStore.deleteFaq(id);
              showToast('FAQ deleted');
              renderFaqs();
              updateNavBadges();
            },
          });
        });
      });

      const openFaqForm = (existing?: FaqItem) => {
        const isEdit = Boolean(existing);
        const activeLang = getCurrentLang();
        const isAmMode = activeLang === 'አማ';
        const singleLangFields = isAmMode
          ? `
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">ጥያቄ (አማርኛ)</label>
              <input name="questionAm" required value="${escapeHtml(existing?.questionAm || existing?.question || '')}" placeholder="ጥያቄ..." class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">መልስ (አማርኛ)</label>
              ${renderRichTextToolbar('answerAm')}
              <textarea name="answerAm" rows="4" required class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(existing?.answerAm || existing?.answer || '')}</textarea>
            </div>
          `
          : `
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Question (English)</label>
              <input name="question" required value="${escapeHtml(existing?.question || existing?.questionAm || '')}" placeholder="Question..." class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Answer (English)</label>
              ${renderRichTextToolbar('answer')}
              <textarea name="answer" rows="4" required class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] leading-relaxed">${escapeHtml(existing?.answer || existing?.answerAm || '')}</textarea>
            </div>
          `;
        const fields = `
          ${singleLangFields}
          <div class="grid sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Category</label>
              <select name="category" required class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">
                ${(() => {
                  const canonical = ['Membership & Dues', 'Advocacy & Policy', 'Partnership & Policy', 'Training and Network', 'Others'];
                  const current = existing?.category?.trim();
                  const opts = current && !canonical.includes(current) ? [current, ...canonical] : canonical;
                  return opts
                    .map((cat) => `<option value="${escapeHtml(cat)}" ${(current || 'Membership & Dues') === cat ? 'selected' : ''}>${escapeHtml(cat)}</option>`)
                    .join('');
                })()}
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Order</label>
              <input name="sortOrder" type="number" min="1" value="${existing?.sortOrder ?? 1}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
              <select name="status" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">
                <option value="Published" ${existing?.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${existing?.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>
          </div>
        `;

        openModal(
          isEdit ? (isAmMode ? 'ጥያቄ አስተካክል' : 'Edit FAQ') : (isAmMode ? 'አዲስ ጥያቄ ጨምር' : 'New FAQ'),
          fields,
          async (fd) => {
            const qInput = String(fd.get(isAmMode ? 'questionAm' : 'question') || '').trim();
            const aInput = String(fd.get(isAmMode ? 'answerAm' : 'answer') || '').trim();
            const [qPair, aPair] = await translateMissingCounterparts(
              [
                { eng: isAmMode ? '' : qInput, am: isAmMode ? qInput : '' },
                { eng: isAmMode ? '' : aInput, am: isAmMode ? aInput : '' },
              ],
              activeLang
            );
            const item: FaqItem = {
              id: existing ? existing.id : 'faq-' + Date.now(),
              question: qPair.eng,
              questionAm: qPair.am,
              answer: aPair.eng,
              answerAm: aPair.am,
              category: String(fd.get('category')).trim(),
              sortOrder: Number(fd.get('sortOrder') || 1),
              status: (fd.get('status') as any) || 'Published',
            };

            if (isEdit) {
              adminStore.updateFaq(existing!.id, item);
              showToast(isAmMode ? 'ጥያቄው ተሻሽሏል' : 'FAQ updated');
            } else {
              adminStore.addFaq(item);
              showToast(isAmMode ? 'ጥያቄው ተጨምሯል' : 'FAQ added');
            }
            renderFaqs();
            updateNavBadges();
          }
        );
      };

      workspace.querySelector('#btn-add-faq')?.addEventListener('click', () => openFaqForm());
      workspace.querySelectorAll('[data-action="edit-faq"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allFaqs.find((f) => f.id === id);
          if (item) openFaqForm(item);
        });
      });
    };

    // ------------------------------------------------------------------------
    // TAB: HERO BANNERS (With File Upload & Live Preview)
    // ------------------------------------------------------------------------
    const renderHeroes = () => {
      topBarTitle.textContent = 'Hero Banners';
      const heroes = adminStore.getHeroes();
      let selectedHeroId = 'home';
      const curHero = () => heroes.find((h) => h.id === selectedHeroId) || heroes[0];

      const draw = () => {
        const h = curHero();
        workspace.innerHTML = `
          <div class="space-y-5">
            
            <!-- Page Selector Tabs (Wraps cleanly across screen widths — no overflow scrollbar) -->
            <div class="flex flex-wrap items-center gap-1.5 pb-1" id="hero-page-selector">
              ${heroes
                .map(
                  (hero) => `
                <button data-heroid="${hero.id}" class="px-2.5 sm:px-3.5 py-1.5 rounded-[3px] text-[11px] sm:text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                    hero.id === selectedHeroId
                      ? 'bg-primary-600 text-white shadow-2xs'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }">
                  ${hero.pageName}
                </button>`
                )
                .join('')}
            </div>

            <!-- Preview Card -->
            <div class="bg-slate-900 rounded-2xl overflow-hidden relative min-h-[220px] flex items-center justify-center p-6 text-center border border-slate-800">
              <img id="hero-preview-img" src="${escapeHtml(
                h.image
              )}" class="absolute inset-0 w-full h-full object-cover opacity-60" onerror="this.src='/images/hero_transport_hub.jpg'"/>
              <div class="relative z-10 max-w-xl space-y-2">
                <span id="hero-preview-badge" class="px-3 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white uppercase tracking-wider inline-block">
                  ${escapeHtml(h.badge)}
                </span>
                <h2 id="hero-preview-title" class="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  ${escapeHtml(h.title)}
                </h2>
                <p id="hero-preview-subtitle" class="text-xs text-white/90 line-clamp-2">
                  ${escapeHtml(h.subtitle)}
                </p>
              </div>
            </div>

            <!-- Form -->
            <form id="hero-edit-form" class="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              ${(() => {
                const activeLang = getCurrentLang();
                const isAmMode = activeLang === 'አማ';
                return `
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAmMode ? 'ዋና ርዕስ (አማርኛ)' : 'Headline (English)'}</label>
                <input name="heroTitle" required value="${escapeHtml(isAmMode ? h.titleAm || h.title : h.title || h.titleAm || '')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAmMode ? 'ንዑስ ርዕስ (አማርኛ)' : 'Subtitle (English)'}</label>
                <textarea name="heroSubtitle" rows="2" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 leading-relaxed">${escapeHtml(isAmMode ? h.subtitleAm || h.subtitle : h.subtitle || h.subtitleAm || '')}</textarea>
              </div>

              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">${isAmMode ? 'ባጅ ጽሑፍ (አማርኛ)' : 'Badge Text (English)'}</label>
                  <input name="heroBadge" value="${escapeHtml(isAmMode ? h.badgeAm || h.badge : h.badge || h.badgeAm || '')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
                </div>
                ${
                  h.id === 'home'
                    ? `<div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">Media Type</label>
                  <select name="mediaType" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
                    <option value="image" ${h.mediaType !== 'video' ? 'selected' : ''}>Image (Slow-Motion Pan)</option>
                    <option value="video" ${h.mediaType === 'video' ? 'selected' : ''}>Slow-Motion Video (.mp4/.webm)</option>
                  </select>
                </div>`
                    : `<div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">Brightness</label>
                  <select name="brightness" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
                    <option value="brightness-90" ${h.brightness === 'brightness-90' ? 'selected' : ''}>Darkened</option>
                    <option value="brightness-100" ${h.brightness === 'brightness-100' ? 'selected' : ''}>Normal</option>
                    <option value="brightness-105" ${h.brightness === 'brightness-105' ? 'selected' : ''}>Clear (Recommended)</option>
                    <option value="brightness-110" ${h.brightness === 'brightness-110' ? 'selected' : ''}>Bright</option>
                  </select>
                </div>`
                }
              </div>

              ${
                h.id === 'home'
                  ? `<div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">Slow-Motion Video URL</label>
                  <input name="videoUrl" value="${escapeHtml(h.videoUrl || '')}" placeholder="https://.../video.mp4" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">Brightness</label>
                  <select name="brightness" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
                    <option value="brightness-90" ${h.brightness === 'brightness-90' ? 'selected' : ''}>Darkened</option>
                    <option value="brightness-100" ${h.brightness === 'brightness-100' ? 'selected' : ''}>Normal</option>
                    <option value="brightness-105" ${h.brightness === 'brightness-105' ? 'selected' : ''}>Clear (Recommended)</option>
                    <option value="brightness-110" ${h.brightness === 'brightness-110' ? 'selected' : ''}>Bright</option>
                  </select>
                </div>
              </div>`
                  : ''
              }`;
              })()}

              <!-- Hero Image File Upload -->
              ${renderImageUploadInput('image', 'Hero Background Image / Video Poster', h.image, [
                { label: 'Expressway Traffic (Home Default)', value: '/images/figma_hero_traffic.png' },
                { label: 'Transport Fleet & Highway', value: '/images/hero_transport_hub.jpg' },
                { label: 'Fleet & Logistics', value: '/images/about_hero_fleet.jpg' },
                { label: 'Press & Media Hub', value: '/images/news_hero_press.jpg' },
                { label: 'Careers & Transit', value: '/images/vacancies_hero_careers.jpg' },
                { label: 'Partners Network', value: '/images/partners_hero_network.jpg' },
                { label: 'FAQ & Knowledge Hub', value: '/images/faq_hero_support.jpg' },
                { label: 'Headquarters Building', value: '/images/contact_hero_hq.jpg' },
              ])}

              <div class="pt-3 border-t border-slate-200 flex justify-end">
                <button type="submit" class="px-5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer">
                  Save Changes
                </button>
              </div>
            </form>

            ${
              h.id === 'home'
                ? (() => {
                    const promos = adminStore.getHeroPromotions();
                    const rotSlides = adminStore.getHomeHeroSlides(false);
                    const isAmPromo = getCurrentLang() === 'አማ';
                    return `
            <!-- Home Hero 10s Auto-Rotation & Promotions Manager -->
            <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 class="text-sm font-bold text-slate-900">Home Hero 10s Auto-Rotation &amp; Promotions</h3>
                  <p class="text-[11px] text-slate-500 mt-0.5">Automatically rotates every 10s across your Home Hero, most recently updated News, Job Vacancy, and active Promotions / Slow-Motion Video slides.</p>
                </div>
                <span class="px-2.5 py-1 rounded bg-blue-50 text-[#00158a] border border-blue-200 text-[11px] font-bold shrink-0">
                  ${rotSlides.length} Active Slides Rotating
                </span>
              </div>

              <!-- Post New Hero Promotion / Video Slide Form -->
              <form id="hero-promo-add-form" class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">+ Post New Home Hero Promotion / Video Slide</h4>
                <div class="grid sm:grid-cols-2 gap-3">
                  <input name="promoTitle" required placeholder="${isAmPromo ? 'ርዕስ (አማርኛ)' : 'Headline (English)'}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                  <input name="promoBadge" required value="${isAmPromo ? 'ልዩ ማስተዋወቂያ' : 'Promotion'}" placeholder="${isAmPromo ? 'ባጅ (አማርኛ)' : 'Badge (English)'}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                </div>
                <div>
                  <input name="promoSubtitle" placeholder="${isAmPromo ? 'አጭር መግለጫ (አማርኛ)' : 'Short description (English, optional)'}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                </div>
                <div class="grid sm:grid-cols-3 gap-3">
                  <select name="mediaType" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900">
                    <option value="image">Image (Slow-Motion)</option>
                    <option value="video">Slow-Motion Video (.mp4/.webm)</option>
                  </select>
                  <input name="image" value="/images/about_hero_fleet.jpg" placeholder="Poster / Image URL" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                  <input name="videoUrl" placeholder="Video URL (.mp4 / .webm, optional)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                </div>
                <div class="grid sm:grid-cols-2 gap-3">
                  <input name="promoCtaLabel" value="${isAmPromo ? 'ተጨማሪ ይመልከቱ' : 'Learn More'}" placeholder="${isAmPromo ? 'የቁልፍ ጽሑፍ (አማርኛ)' : 'Button Label (English)'}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                  <select name="ctaHref" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900">
                    <option value="/membership">Membership (/membership)</option>
                    <option value="/news">News (/news)</option>
                    <option value="/vacancies">Vacancies (/vacancies)</option>
                    <option value="/services">Services (/services)</option>
                    <option value="/about">About (/about)</option>
                    <option value="/contact">Contact (/contact)</option>
                  </select>
                </div>
                <div class="flex justify-end">
                  <button type="submit" class="px-4 py-2 rounded-lg bg-[#00158a] hover:bg-[#00106e] text-white font-bold text-xs cursor-pointer">
                    Post to Home Hero
                  </button>
                </div>
              </form>

              <!-- Existing Promotions List -->
              <div class="space-y-2.5">
                ${promos
                  .map(
                    (p) => `
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 bg-white">
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 mb-0.5">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${p.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'}">
                        ${p.active ? 'Active' : 'Paused'}
                      </span>
                      <span class="text-[10px] font-semibold text-slate-500">${escapeHtml(p.mediaType === 'video' ? 'Slow-Motion Video' : 'Slow-Motion Image')}</span>
                    </div>
                    <p class="text-xs font-bold text-slate-900 truncate">${escapeHtml(isAmPromo ? p.titleAm || p.titleEng : p.titleEng)}</p>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <button type="button" data-toggle-promo="${escapeHtml(p.id)}" class="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer">
                      ${p.active ? 'Pause' : 'Activate'}
                    </button>
                    <button type="button" data-delete-promo="${escapeHtml(p.id)}" class="px-2.5 py-1 rounded border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[11px] font-semibold text-rose-700 cursor-pointer">
                      Delete
                    </button>
                  </div>
                </div>`
                  )
                  .join('')}
              </div>
            </div>`;
                  })()
                : ''
            }

          </div>
        `;

        initImageUploaders(workspace, showToast);

        workspace.querySelectorAll('#hero-page-selector button').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedHeroId = (btn as HTMLElement).dataset.heroid || 'home';
            draw();
          });
        });

        const titleInput = workspace.querySelector<HTMLInputElement>('input[name="heroTitle"]');
        const subInput = workspace.querySelector<HTMLTextAreaElement>('textarea[name="heroSubtitle"]');
        const badgeInput = workspace.querySelector<HTMLInputElement>('input[name="heroBadge"]');

        titleInput?.addEventListener('input', () => {
          const el = workspace.querySelector('#hero-preview-title');
          if (el) el.textContent = titleInput.value;
        });
        subInput?.addEventListener('input', () => {
          const el = workspace.querySelector('#hero-preview-subtitle');
          if (el) el.textContent = subInput.value;
        });
        badgeInput?.addEventListener('input', () => {
          const el = workspace.querySelector('#hero-preview-badge');
          if (el) el.textContent = badgeInput.value;
        });

        workspace.querySelector('#hero-edit-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const heroForm = e.currentTarget as HTMLFormElement;
          const activeLang = getCurrentLang();
          const isAmMode = activeLang === 'አማ';
          const okHero = validateFormRules(heroForm, [
            { name: 'heroTitle', label: isAmMode ? 'ዋና ርዕስ' : 'Headline', required: true, minLength: 3 },
            { name: 'heroSubtitle', label: isAmMode ? 'ንዑስ ርዕስ' : 'Subtitle', required: true, minLength: 5 },
            { name: 'videoUrl', label: 'Slow-Motion Video URL', type: 'url', allowRelativeUrl: true },
          ]);
          if (!okHero) return;
          const fd = new FormData(heroForm);
          const titleVal = String(fd.get('heroTitle') || '').trim();
          const subVal = String(fd.get('heroSubtitle') || '').trim();
          const badgeVal = String(fd.get('heroBadge') || '').trim();
          const [tPair, sPair, bPair] = await translateMissingCounterparts(
            [
              { eng: isAmMode ? '' : titleVal, am: isAmMode ? titleVal : '' },
              { eng: isAmMode ? '' : subVal, am: isAmMode ? subVal : '' },
              { eng: isAmMode ? '' : badgeVal, am: isAmMode ? badgeVal : '' },
            ],
            activeLang
          );
          const updates: Partial<HeroItem> = {
            title: tPair.eng,
            titleAm: tPair.am,
            subtitle: sPair.eng,
            subtitleAm: sPair.am,
            badge: bPair.eng,
            badgeAm: bPair.am,
            mediaType: fd.get('mediaType') === 'video' ? 'video' : 'image',
            videoUrl: fd.get('videoUrl') !== null ? String(fd.get('videoUrl')).trim() : h.videoUrl,
            image: String(fd.get('image')).trim() || h.image,
            brightness: String(fd.get('brightness')).trim(),
          };

          adminStore.updateHero(selectedHeroId, updates);

          if (selectedHeroId === 'home') {
            try {
              await api(`/admin/homepage/hero?publish=true`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
                body: JSON.stringify({ title: updates.title, subtitle: updates.subtitle }),
              });
            } catch {
              // ignore
            }
          }

          showToast(isAmMode ? 'የገጹ ሽፋን ተቀምጧል' : 'Hero banner saved');
          draw();
        });

        workspace.querySelector('#hero-promo-add-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const promoForm = e.currentTarget as HTMLFormElement;
          const activeLang = getCurrentLang();
          const isAmMode = activeLang === 'አማ';
          const okPromo = validateFormRules(promoForm, [
            { name: 'promoTitle', label: isAmMode ? 'ርዕስ' : 'Promotion Headline', required: true, minLength: 3 },
            { name: 'image', label: 'Poster Image URL', type: 'url', allowRelativeUrl: true },
            { name: 'videoUrl', label: 'Video URL', type: 'url', allowRelativeUrl: true },
          ]);
          if (!okPromo) return;
          const fd = new FormData(promoForm);
          const pTitle = String(fd.get('promoTitle') || '').trim();
          const pBadge = String(fd.get('promoBadge') || (isAmMode ? 'ልዩ ማስተዋወቂያ' : 'Promotion')).trim();
          const pSub = String(fd.get('promoSubtitle') || '').trim();
          const pCta = String(fd.get('promoCtaLabel') || (isAmMode ? 'ተጨማሪ ይመልከቱ' : 'Learn More')).trim();
          const [tPair, bPair, sPair, cPair] = await translateMissingCounterparts(
            [
              { eng: isAmMode ? '' : pTitle, am: isAmMode ? pTitle : '' },
              { eng: isAmMode ? '' : pBadge, am: isAmMode ? pBadge : '' },
              { eng: isAmMode ? '' : pSub, am: isAmMode ? pSub : '' },
              { eng: isAmMode ? '' : pCta, am: isAmMode ? pCta : '' },
            ],
            activeLang
          );
          adminStore.addHeroPromotion({
            id: `promo-${Date.now()}`,
            titleEng: tPair.eng,
            titleAm: tPair.am,
            badgeEng: bPair.eng,
            badgeAm: bPair.am,
            subtitleEng: sPair.eng,
            subtitleAm: sPair.am,
            mediaType: fd.get('mediaType') === 'video' ? 'video' : 'image',
            image: String(fd.get('image') || '/images/about_hero_fleet.jpg').trim(),
            videoUrl: String(fd.get('videoUrl') || '').trim(),
            ctaLabelEng: cPair.eng,
            ctaLabelAm: cPair.am,
            ctaHref: String(fd.get('ctaHref') || '/membership').trim(),
            active: true,
          });
          showToast(isAmMode ? 'ማስተዋወቂያው ተለጥፏል' : 'Home hero promotion posted');
          draw();
        });

        workspace.querySelectorAll<HTMLButtonElement>('[data-toggle-promo]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.togglePromo!;
            const existing = adminStore.getHeroPromotions().find((p) => p.id === id);
            if (existing) {
              adminStore.updateHeroPromotion(id, { active: !existing.active });
              showToast(existing.active ? 'Promotion paused' : 'Promotion activated');
              draw();
            }
          });
        });

        workspace.querySelectorAll<HTMLButtonElement>('[data-delete-promo]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.deletePromo!;
            adminStore.deleteHeroPromotion(id);
            showToast('Promotion removed');
            draw();
          });
        });
      };

      draw();
    };

    // ------------------------------------------------------------------------
    // TAB: BOARD MEMBERS & LEADERSHIP (13 Executive Board Members)
    // ------------------------------------------------------------------------
    const renderBoard = () => {
      topBarTitle.textContent = 'Board Members & Leadership';
      const draw = () => {
        const board = adminStore.getBoard();
        const aboutSections = adminStore.getAboutSections();
        workspace.innerHTML = `
          <div class="space-y-6">
            <!-- About Page Institutional Sections Editor -->
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5 space-y-3">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div>
                  <h2 class="text-sm sm:text-base font-bold text-slate-900">About Page Sections (History, Vision, Mission &amp; Goal)</h2>
                  <p class="text-xs text-slate-500">Bilingual institutional narrative displayed on the public About Us page.</p>
                </div>
                <a href="/about" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-[3px] border border-slate-300 hover:border-[#00158a] text-xs font-bold text-slate-700 hover:text-[#00158a] no-underline shrink-0">
                  Preview About ↗
                </a>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                ${aboutSections
                  .map(
                    (sec) => `
                  <div class="border border-slate-200 rounded-[3px] p-3 bg-slate-50/40 flex flex-col justify-between gap-2">
                    <div>
                      <div class="text-xs font-bold text-[#00158a]">${escapeHtml(sec.labelEng)}</div>
                      <div class="text-[11px] font-medium text-slate-500">${escapeHtml(sec.labelAm)}</div>
                      <p class="text-[11px] text-slate-600 line-clamp-2 mt-1.5 leading-relaxed">${escapeHtml(sec.bodyEng)}</p>
                    </div>
                    <div class="flex justify-end pt-1.5 border-t border-slate-100">
                      <button type="button" class="btn-edit-about-sec px-2.5 py-1 rounded-[3px] border border-slate-300 bg-white hover:border-[#00158a] text-[11px] font-bold text-slate-700 hover:text-[#00158a] cursor-pointer" data-sec-id="${escapeHtml(sec.id)}">
                        Edit EN / አማ
                      </button>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>

            <!-- Header Strip -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 class="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">Board of Directors &amp; Leadership</h1>
                <p class="text-xs sm:text-sm text-slate-500 mt-1">Manage executive board members, executive designations, photos, and biographies published on the public About page.</p>
              </div>
              <div class="flex items-center gap-3 shrink-0">
                <span class="px-3 py-1.5 rounded-[3px] bg-[#eef5fd] text-[#00158a] border border-blue-200 text-xs font-bold font-mono">
                  ${board.length} Members Active
                </span>
                <button id="btn-add-board-member" class="px-4 py-2 bg-[#00158a] hover:bg-[#00116e] text-white rounded-[3px] font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5">
                  <i class="fa-solid fa-plus text-xs"></i>
                  <span>Add Board Member</span>
                </button>
              </div>
            </div>

            <!-- Board Members Cards Grid (2 small columns on mobile, 3 on desktop) -->
            <div class="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
              ${board.map((m, idx) => `
                <div class="bg-white rounded-[3px] border border-slate-200 p-2.5 sm:p-5 shadow-xs hover:border-[#00158a] transition-all flex flex-col justify-between group min-w-0">
                  <div>
                    <div class="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 mb-2.5 sm:mb-4">
                      <div class="w-12 h-14 sm:w-16 sm:h-20 rounded-[3px] overflow-hidden bg-slate-100 border border-slate-200 shrink-0 shadow-2xs">
                        <img src="${escapeHtml(m.image || '/images/board/board_placeholder.jpg')}" alt="${escapeHtml(m.nameEng)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onerror="this.src='/images/board/board_placeholder.jpg'"/>
                      </div>
                      <div class="min-w-0 flex-1">
                        <span class="inline-block px-1.5 sm:px-2 py-0.5 rounded-[3px] text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#00158a] border border-blue-100 mb-1 truncate max-w-full">
                          ${escapeHtml(m.roleBadgeEng || m.roleEng || 'Board Member')}
                        </span>
                        <h3 class="font-bold text-slate-900 text-xs sm:text-sm truncate">${escapeHtml(m.nameEng)}</h3>
                        <p class="text-[10.5px] sm:text-xs text-slate-500 font-medium truncate">${escapeHtml(m.nameAm || '')}</p>
                        <p class="hidden sm:block text-[11px] text-[#00158a] font-semibold mt-0.5 truncate">${escapeHtml(m.roleEng)}</p>
                      </div>
                    </div>
                    <p class="text-[10.5px] sm:text-xs text-slate-600 line-clamp-2 sm:line-clamp-3 leading-relaxed mb-2.5 sm:mb-4 font-normal">
                      ${escapeHtml(m.descEng || m.descAm || 'Official executive representation before regulatory authorities.')}
                    </p>
                  </div>

                  <div class="pt-2 sm:pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
                    <span class="text-[10px] font-mono text-slate-400">#${idx + 1}</span>
                    <div class="flex items-center gap-1">
                      <button class="btn-edit-board px-2 sm:px-3 py-1 rounded-[3px] border border-slate-200 hover:border-[#00158a] text-slate-700 hover:text-[#00158a] text-[10.5px] sm:text-xs font-bold transition-colors cursor-pointer" data-key="${escapeHtml(m.bioKey)}">
                        <i class="fa-solid fa-pen-to-square text-[10px] mr-0.5 sm:mr-1"></i> Edit
                      </button>
                      <button class="btn-delete-board p-1 sm:p-1.5 rounded-[3px] text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer" data-key="${escapeHtml(m.bioKey)}" title="Delete member">
                        <i class="fa-solid fa-trash-can text-[11px]"></i>
                      </button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;

        // Add Member Button
        workspace.querySelector('#btn-add-board-member')?.addEventListener('click', () => {
          const activeLang = getCurrentLang();
          const isAmMode = activeLang === 'አማ';
          openModal(
            isAmMode ? 'አዲስ የቦርድ አባል ጨምር' : 'Add Board Member',
            `
              ${renderImageUploadInput('image', isAmMode ? 'የመሪው ፎቶ' : 'Executive Photo', '', [
                { label: 'Placeholder Silhouette', value: '/images/board/board_placeholder.jpg' },
                { label: 'Board 1 (President)', value: '/images/board/board_1.jpg' },
                { label: 'Board 2 (VP)', value: '/images/board/board_2.jpg' },
              ])}
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">${isAmMode ? 'ሙሉ ስም (አማርኛ) *' : 'Full Name (ENG) *'}</label>
                <input name="boardName" required placeholder="${isAmMode ? 'ለምሳሌ፡ አቶ አበበ ቢቂላ' : 'e.g. Ato Abebe Bikila'}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">${isAmMode ? 'የሥራ ድርሻ (አማርኛ) *' : 'Role Title (ENG) *'}</label>
                  <input name="boardRole" required placeholder="${isAmMode ? 'ለምሳሌ፡ የሥራ አመራር ቦርድ አባል' : 'e.g. Executive Board Member'}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">${isAmMode ? 'ባጅ (አማርኛ)' : 'Badge (ENG)'}</label>
                  <input name="boardBadge" value="${isAmMode ? 'የቦርድ አባል' : 'Board Member'}" placeholder="${isAmMode ? 'የቦርድ አባል' : 'e.g. Board Member'}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">${isAmMode ? 'የግለሰቡ መግለጫ (አማርኛ)' : 'Biography / Summary (ENG)'}</label>
                <textarea name="boardDesc" rows="3" placeholder="${isAmMode ? 'የትራንስፖርት ዘርፍ የሥራ ልምድ...' : 'Executive responsibilities, carrier background...'}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"></textarea>
              </div>
            `,
            async (fd) => {
              const nameVal = String(fd.get('boardName') || '').trim();
              const roleVal = String(fd.get('boardRole') || '').trim();
              const badgeVal = String(fd.get('boardBadge') || (isAmMode ? 'የቦርድ አባል' : 'Board Member')).trim();
              const descVal = String(fd.get('boardDesc') || '').trim();
              const [nPair, rPair, bPair, dPair] = await translateMissingCounterparts(
                [
                  { eng: isAmMode ? '' : nameVal, am: isAmMode ? nameVal : '' },
                  { eng: isAmMode ? '' : roleVal, am: isAmMode ? roleVal : '' },
                  { eng: isAmMode ? '' : badgeVal, am: isAmMode ? badgeVal : '' },
                  { eng: isAmMode ? '' : descVal, am: isAmMode ? descVal : '' },
                ],
                activeLang
              );
              const bioKey = 'board_' + Date.now();
              adminStore.addBoardMember({
                bioKey,
                nameEng: nPair.eng,
                nameAm: nPair.am,
                roleEng: rPair.eng,
                roleAm: rPair.am,
                roleBadgeEng: bPair.eng,
                roleBadgeAm: bPair.am,
                descEng: dPair.eng,
                descAm: dPair.am,
                image: String(fd.get('image') || '/images/board/board_placeholder.jpg'),
                isPlaceholder: false,
              });
              showToast(isAmMode ? 'የቦርድ አባሉ ተጨምሯል' : 'Board Member added successfully');
              draw();
            }
          );
        });

        // Edit Member Buttons
        workspace.querySelectorAll('.btn-edit-board').forEach((btn) => {
          btn.addEventListener('click', () => {
            const key = (btn as HTMLElement).dataset.key;
            const m = board.find((b) => b.bioKey === key);
            if (!m) return;
            const activeLang = getCurrentLang();
            const isAmMode = activeLang === 'አማ';
            openModal(
              `${isAmMode ? 'የቦርድ አባል አስተካክል፡' : 'Edit Board Member:'} ${isAmMode ? m.nameAm || m.nameEng : m.nameEng}`,
              `
                ${renderImageUploadInput('image', isAmMode ? 'የመሪው ፎቶ' : 'Executive Photo', m.image, [
                  { label: 'Placeholder Silhouette', value: '/images/board/board_placeholder.jpg' },
                  { label: 'Current Photo', value: m.image },
                ])}
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">${isAmMode ? 'ሙሉ ስም (አማርኛ) *' : 'Full Name (ENG) *'}</label>
                  <input name="boardName" required value="${escapeHtml(isAmMode ? m.nameAm || m.nameEng : m.nameEng || m.nameAm)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">${isAmMode ? 'የሥራ ድርሻ (አማርኛ) *' : 'Role Title (ENG) *'}</label>
                    <input name="boardRole" required value="${escapeHtml(isAmMode ? m.roleAm || m.roleEng : m.roleEng || m.roleAm)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">${isAmMode ? 'ባጅ (አማርኛ)' : 'Badge (ENG)'}</label>
                    <input name="boardBadge" value="${escapeHtml(isAmMode ? m.roleBadgeAm || m.roleBadgeEng : m.roleBadgeEng || m.roleBadgeAm)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                  </div>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">${isAmMode ? 'የግለሰቡ መግለጫ (አማርኛ)' : 'Biography (ENG)'}</label>
                  <textarea name="boardDesc" rows="3" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs">${escapeHtml(isAmMode ? m.descAm || m.descEng : m.descEng || m.descAm)}</textarea>
                </div>
              `,
              async (fd) => {
                const nameVal = String(fd.get('boardName') || '').trim();
                const roleVal = String(fd.get('boardRole') || '').trim();
                const badgeVal = String(fd.get('boardBadge') || '').trim();
                const descVal = String(fd.get('boardDesc') || '').trim();
                const [nPair, rPair, bPair, dPair] = await translateMissingCounterparts(
                  [
                    { eng: isAmMode ? '' : nameVal, am: isAmMode ? nameVal : '' },
                    { eng: isAmMode ? '' : roleVal, am: isAmMode ? roleVal : '' },
                    { eng: isAmMode ? '' : badgeVal, am: isAmMode ? badgeVal : '' },
                    { eng: isAmMode ? '' : descVal, am: isAmMode ? descVal : '' },
                  ],
                  activeLang
                );
                adminStore.updateBoardMember(m.bioKey, {
                  nameEng: nPair.eng,
                  nameAm: nPair.am,
                  roleEng: rPair.eng,
                  roleAm: rPair.am,
                  roleBadgeEng: bPair.eng,
                  roleBadgeAm: bPair.am,
                  descEng: dPair.eng,
                  descAm: dPair.am,
                  image: String(fd.get('image') || m.image),
                });
                showToast(isAmMode ? 'የቦርድ አባሉ ተሻሽሏል' : 'Board Member updated successfully');
                draw();
              }
            );
          });
        });

        // Edit About Section Buttons
        workspace.querySelectorAll<HTMLButtonElement>('.btn-edit-about-sec').forEach((btn) => {
          btn.addEventListener('click', () => {
            const secId = btn.dataset.secId as any;
            const sec = aboutSections.find((s) => s.id === secId);
            if (!sec) return;
            const activeLang = getCurrentLang();
            const isAmMode = activeLang === 'አማ';
            const fields = isAmMode
              ? `<div><label class="block text-xs font-semibold mb-1">ርዕስ (አማርኛ)</label><input name="secLabel" required value="${escapeHtml(sec.labelAm || sec.labelEng)}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
                 <div><label class="block text-xs font-semibold mb-1">ይዘት (አማርኛ)</label>${renderRichTextToolbar('secBody')}<textarea name="secBody" rows="5" required class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs">${escapeHtml(sec.bodyAm || sec.bodyEng)}</textarea></div>`
              : `<div><label class="block text-xs font-semibold mb-1">Section Title (English)</label><input name="secLabel" required value="${escapeHtml(sec.labelEng || sec.labelAm)}" class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs" /></div>
                 <div><label class="block text-xs font-semibold mb-1">Content (English)</label>${renderRichTextToolbar('secBody')}<textarea name="secBody" rows="5" required class="w-full px-3 py-2 border border-slate-300 rounded-[3px] text-xs">${escapeHtml(sec.bodyEng || sec.bodyAm)}</textarea></div>`;
            openModal(`${isAmMode ? 'ስለ እኛ ክፍል አስተካክል፡' : 'Edit About Section:'} ${isAmMode ? sec.labelAm || sec.labelEng : sec.labelEng}`, fields, async (fd) => {
              const labelVal = String(fd.get('secLabel') || '').trim();
              const bodyVal = String(fd.get('secBody') || '').trim();
              const [lPair, bPair] = await translateMissingCounterparts(
                [
                  { eng: isAmMode ? '' : labelVal, am: isAmMode ? labelVal : '' },
                  { eng: isAmMode ? '' : bodyVal, am: isAmMode ? bodyVal : '' },
                ],
                activeLang
              );
              adminStore.updateAboutSection(sec.id, {
                labelEng: lPair.eng,
                labelAm: lPair.am,
                bodyEng: bPair.eng,
                bodyAm: bPair.am,
              });
              showToast(isAmMode ? 'የስለ እኛ ክፍል ተሻሽሏል' : 'About page section updated');
              draw();
            });
          });
        });

        // Delete Member Buttons
        workspace.querySelectorAll('.btn-delete-board').forEach((btn) => {
          btn.addEventListener('click', () => {
            const key = (btn as HTMLElement).dataset.key;
            if (!key) return;
            const m = board.find((b) => b.bioKey === key);
            if (!m) return;
            openConfirmDialog({
              root,
              title: 'Delete board member',
              message: `Delete ${m.nameEng}? This removes the director from the public directory.`,
              onConfirm: () => {
                adminStore.deleteBoardMember(key);
                showToast('Board member removed');
                draw();
              },
            });
          });
        });
      };

      draw();
    };

    // ------------------------------------------------------------------------
    // TAB: BRANDING & CONTACT (With Logo & Favicon File Upload)
    // ------------------------------------------------------------------------
    const renderContact = () => {
      topBarTitle.textContent = 'Branding & Contacts';
      const content = adminStore.getContent();

      workspace.innerHTML = `
        <form id="contact-edit-form" class="space-y-5">
          
          <!-- Logos Card -->
          <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 class="font-bold text-slate-900 text-sm">Official Logos &amp; Emblems</h3>

            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                ${renderImageUploadInput('logoUrl', 'Header & Footer Logo File', content.logoUrl || '/favicon.png', [
                  { label: 'Standard ETEF Favicon', value: '/favicon.png' },
                  { label: 'ETEF Crest Logo', value: '/images/etef_logo.png' },
                ])}
              </div>

              <div>
                ${renderImageUploadInput('faviconUrl', 'Browser Favicon File', content.faviconUrl || '/favicon.png', [
                  { label: 'Standard ETEF Favicon', value: '/favicon.png' },
                ])}
              </div>
            </div>
          </div>

          <!-- Legal Names & Charter -->
          <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 class="font-bold text-slate-900 text-sm">Organization Details</h3>

            ${(() => {
              const isAmContact = getCurrentLang() === 'አማ';
              return `
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAmContact ? 'የድርጅቱ ስም (አማርኛ)' : 'Name (English)'}</label>
                <input name="federationName" required value="${escapeHtml(
                  isAmContact ? content.federationNameAm || content.federationNameEng : content.federationNameEng || content.federationNameAm
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAmContact ? 'የሕግ አዋጅ ማጣቀሻ (አማርኛ)' : 'Proclamation Reference (English)'}</label>
                <input name="proclamationText" value="${escapeHtml(
                  isAmContact ? content.proclamationTextAm || content.proclamationTextEng : content.proclamationTextEng || content.proclamationTextAm
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
              </div>
            </div>`;
            })()}
          </div>

          <!-- Contact Information -->
          <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 class="font-bold text-slate-900 text-sm">Office &amp; Contact</h3>

            <div class="grid sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Phone</label>
                <input name="contactPhone" value="${escapeHtml(
                  content.contactPhone
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 font-mono" />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Email</label>
                <input name="contactEmail" type="email" value="${escapeHtml(
                  content.contactEmail
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 font-mono" />
              </div>

              <div class="sm:col-span-2">
                <label class="block text-xs font-semibold text-slate-800 mb-1">Address</label>
                <input name="contactAddress" value="${escapeHtml(
                  content.contactAddress
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
              </div>

              <div class="sm:col-span-2">
                <label class="block text-xs font-semibold text-slate-800 mb-1">Working Hours</label>
                <input name="supportHours" value="${escapeHtml(
                  content.supportHours
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
              </div>
            </div>
          </div>

          <!-- Social Links -->
          <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 class="font-bold text-slate-900 text-sm">Social Links</h3>

            <div class="grid sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Facebook</label>
                <input name="facebookUrl" value="${escapeHtml(
                  content.facebookUrl || 'https://facebook.com/etef.ethiopia'
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 font-mono" />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Telegram</label>
                <input name="telegramUrl" value="${escapeHtml(
                  content.telegramUrl || 'https://t.me/etef_official'
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 font-mono" />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">LinkedIn</label>
                <input name="linkedinUrl" value="${escapeHtml(
                  content.linkedinUrl || 'https://linkedin.com/company/etef-ethiopia'
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 font-mono" />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Twitter / X</label>
                <input name="twitterUrl" value="${escapeHtml(
                  content.twitterUrl || 'https://twitter.com/etef_ethiopia'
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 font-mono" />
              </div>
            </div>
          </div>

          <div class="flex justify-end">
            <button type="submit" class="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer">
              Save Settings
            </button>
          </div>
        </form>

        <!-- Membership Payment Channels Manager -->
        <div id="admin-payment-methods-card" class="mt-6 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 class="font-bold text-slate-900 text-sm">Membership Payment Method Channels</h3>
              <p class="text-xs text-slate-500">Configure the bank &amp; mobile money payment channels displayed to members before application submission.</p>
            </div>
            <button type="button" id="btn-save-payment-channels" class="px-4 py-2 rounded-xl bg-[#00158a] hover:bg-[#00116e] text-white font-semibold text-xs cursor-pointer">
              Save Payment Channels
            </button>
          </div>
          <div id="admin-payment-channels-list" class="space-y-3 text-xs">
            <div class="text-slate-500 py-4 text-center"><i class="fa-solid fa-circle-notch fa-spin mr-1"></i> Loading payment channels...</div>
          </div>
        </div>
      `;

      initImageUploaders(workspace, showToast);

      workspace.querySelector('#contact-edit-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cForm = e.currentTarget as HTMLFormElement;
        const activeLang = getCurrentLang();
        const isAmMode = activeLang === 'አማ';
        const okContact = validateFormRules(cForm, [
          { name: 'federationName', label: isAmMode ? 'የድርጅቱ ስም' : 'Federation Name', required: true, minLength: 3 },
          { name: 'contactEmail', label: 'Official Email', required: true, type: 'email' },
          { name: 'contactPhone', label: 'Official Phone', required: true, type: 'phone' },
          { name: 'contactAddress', label: 'Headquarters Address', required: true, minLength: 5 },
          { name: 'facebookUrl', label: 'Facebook URL', type: 'url', allowRelativeUrl: false },
          { name: 'telegramUrl', label: 'Telegram URL', type: 'url', allowRelativeUrl: false },
          { name: 'linkedinUrl', label: 'LinkedIn URL', type: 'url', allowRelativeUrl: false },
          { name: 'twitterUrl', label: 'X / Twitter URL', type: 'url', allowRelativeUrl: false },
        ]);
        if (!okContact) return;
        const fd = new FormData(cForm);
        if (!isValidEmail(String(fd.get('contactEmail'))) || !isValidPhone(String(fd.get('contactPhone'))) || !isValidUrlOrPath(String(fd.get('logoUrl') || ''), true)) {
          showToast('Please verify email, phone, and URL fields.');
          return;
        }
        const nameVal = String(fd.get('federationName') || '').trim();
        const procVal = String(fd.get('proclamationText') || '').trim();
        const [nPair, pPair] = await translateMissingCounterparts(
          [
            { eng: isAmMode ? '' : nameVal, am: isAmMode ? nameVal : '' },
            { eng: isAmMode ? '' : procVal, am: isAmMode ? procVal : '' },
          ],
          activeLang
        );
        const settings: ContentSettings = {
          federationNameEng: nPair.eng,
          federationNameAm: nPair.am,
          proclamationTextEng: pPair.eng,
          proclamationTextAm: pPair.am,
          statMembers: content.statMembers,
          statAssociations: content.statAssociations,
          statUnions: content.statUnions,
          statDate: content.statDate,
          contactEmail: String(fd.get('contactEmail')).trim(),
          contactPhone: String(fd.get('contactPhone')).trim(),
          contactAddress: String(fd.get('contactAddress')).trim(),
          supportHours: String(fd.get('supportHours')).trim(),
          logoUrl: String(fd.get('logoUrl')).trim(),
          faviconUrl: String(fd.get('faviconUrl')).trim(),
          facebookUrl: String(fd.get('facebookUrl')).trim(),
          telegramUrl: String(fd.get('telegramUrl')).trim(),
          linkedinUrl: String(fd.get('linkedinUrl')).trim(),
          twitterUrl: String(fd.get('twitterUrl')).trim(),
        };

        adminStore.saveContent(settings);

        const headerLogo = root.querySelector<HTMLImageElement>('#admin-header-logo');
        if (headerLogo && settings.logoUrl) headerLogo.src = settings.logoUrl;

        showToast('Settings saved');
      });

      // Load and manage configured payment channels
      const payListEl = workspace.querySelector<HTMLElement>('#admin-payment-channels-list');
      let adminPayChannels: any[] = [];
      const drawPayChannels = () => {
        if (!payListEl) return;
        if (!adminPayChannels.length) {
          payListEl.innerHTML = '<div class="text-slate-400 text-xs py-3">No payment channels configured yet.</div>';
          return;
        }
        payListEl.innerHTML = adminPayChannels
          .map(
            (ch, idx) => `
          <div class="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end" data-pay-idx="${idx}">
            <div class="sm:col-span-2">
              <label class="block text-[10px] font-bold text-slate-600 mb-1">Code</label>
              <input data-pf="code" value="${escapeHtml(ch.code)}" class="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-mono" />
            </div>
            <div class="sm:col-span-3">
              <label class="block text-[10px] font-bold text-slate-600 mb-1">Channel Name (EN)</label>
              <input data-pf="name_en" value="${escapeHtml(ch.name_en)}" class="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs" />
            </div>
            <div class="sm:col-span-3">
              <label class="block text-[10px] font-bold text-slate-600 mb-1">Account Name</label>
              <input data-pf="account_name" value="${escapeHtml(ch.account_name)}" class="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[10px] font-bold text-slate-600 mb-1">Account / Phone</label>
              <input data-pf="account_number" value="${escapeHtml(ch.account_number)}" class="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-mono" />
            </div>
            <div class="sm:col-span-2 flex items-center justify-between gap-2">
              <div class="flex-1">
                <label class="block text-[10px] font-bold text-slate-600 mb-1">Fee (ETB)</label>
                <input data-pf="fee_amount_etb" type="number" min="0" value="${escapeHtml(ch.fee_amount_etb ?? 2500)}" class="w-full px-2 py-1.5 bg-white border border-slate-300 rounded text-xs font-mono" />
              </div>
              <label class="flex items-center gap-1 text-[11px] font-bold text-slate-700 pt-4 cursor-pointer">
                <input type="checkbox" data-pf="is_active" ${ch.is_active !== false ? 'checked' : ''} />
                <span>On</span>
              </label>
            </div>
          </div>`
          )
          .join('');
      };

      void api('/admin/payment-methods')
        .then((res) => {
          if (Array.isArray(res?.items)) {
            adminPayChannels = res.items;
            drawPayChannels();
          }
        })
        .catch(() => {
          if (payListEl) payListEl.innerHTML = '<div class="text-rose-600 text-xs py-2">Unable to load payment channels from server.</div>';
        });

      workspace.querySelector('#btn-save-payment-channels')?.addEventListener('click', async () => {
        if (!payListEl) return;
        const rows = Array.from(payListEl.querySelectorAll<HTMLElement>('[data-pay-idx]'));
        const payloadItems = rows.map((rowEl, idx) => {
          const orig = adminPayChannels[idx] || {};
          const getV = (field: string) => rowEl.querySelector<HTMLInputElement>(`[data-pf="${field}"]`)?.value.trim() || '';
          const isAct = rowEl.querySelector<HTMLInputElement>('[data-pf="is_active"]')?.checked ?? true;
          return {
            ...orig,
            code: getV('code'),
            name_en: getV('name_en'),
            account_name: getV('account_name'),
            account_number: getV('account_number'),
            fee_amount_etb: Number(getV('fee_amount_etb') || 2500),
            is_active: isAct,
          };
        });
        try {
          const res = await api('/admin/payment-methods', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
            body: JSON.stringify({ items: payloadItems }),
          });
          if (Array.isArray(res?.items)) {
            adminPayChannels = res.items;
            drawPayChannels();
          }
          showToast('Payment channels saved', 'success');
        } catch (err: any) {
          showToast(`Failed to save payment channels: ${err?.message || 'Error'}`, 'error');
        }
      });
    };

    // ------------------------------------------------------------------------
    // TAB: MEMBERSHIPS, DEDICATED APPLICANT DOCUMENT PAGE & DIRECTORY
    // ------------------------------------------------------------------------
    const statusBadgeHtml = (status: string) => {
      const normalized = String(status || 'PENDING').toUpperCase();
      if (normalized === 'APPROVED') {
        return '<span class="px-2.5 py-0.5 rounded-[3px] text-[10px] font-extrabold uppercase bg-emerald-600 text-white">APPROVED</span>';
      }
      if (normalized === 'REVIEW') {
        return '<span class="px-2.5 py-0.5 rounded-[3px] text-[10px] font-extrabold uppercase bg-[#00158a] text-white">UNDER REVIEW</span>';
      }
      if (normalized === 'REVISION') {
        return '<span class="px-2.5 py-0.5 rounded-[3px] text-[10px] font-extrabold uppercase bg-orange-600 text-white">REVISION REQUESTED</span>';
      }
      if (normalized === 'REJECTED') {
        return '<span class="px-2.5 py-0.5 rounded-[3px] text-[10px] font-extrabold uppercase bg-rose-600 text-white">REJECTED</span>';
      }
      return '<span class="px-2.5 py-0.5 rounded-[3px] text-[10px] font-extrabold uppercase bg-amber-500 text-white">PENDING REVIEW</span>';
    };

    const renderApplicationDetailPage = (appId: string, reqSeq = navSeq) => {
      topBarTitle.textContent = 'Applicant Document';
      let revisionComposerOpen = false;
      let isSavingDecision = false;

      const findApp = () => (cachedApplications || []).find((a: any) => String(a.id) === String(appId));

      const drawDetail = (loadError = '') => {
        const app = findApp();
        if (!app) {
          workspace.innerHTML = `
            <div class="space-y-4">
              <div class="flex items-center justify-between bg-white border border-slate-200 rounded-[3px] px-4 py-3">
                <button type="button" id="app-detail-back" class="px-3 py-1.5 rounded-[3px] border border-slate-300 bg-white hover:border-[#00158a] hover:text-[#00158a] text-slate-700 font-bold text-xs cursor-pointer inline-flex items-center gap-1.5">
                  <i class="fa-solid fa-arrow-left text-[10px]"></i>
                  <span>Back to Applications</span>
                </button>
              </div>
              <div class="bg-white border border-slate-200 rounded-[3px] p-8 text-center">
                ${
                  loadError
                    ? `<div class="text-sm font-bold text-rose-700">Unable to load application record</div><p class="text-xs text-slate-600 mt-1">${escapeHtml(loadError)}</p>`
                    : cachedApplications === null
                    ? `<div class="inline-flex items-center gap-2 text-xs font-semibold text-slate-600"><i class="fa-solid fa-circle-notch fa-spin text-[#00158a]"></i><span>Loading application record...</span></div>`
                    : `<div class="text-sm font-bold text-slate-800">Application record not found</div><p class="text-xs text-slate-500 mt-1">This application may have been removed or the reference ID is invalid.</p>`
                }
              </div>
            </div>
          `;
          workspace.querySelector('#app-detail-back')?.addEventListener('click', () => {
            switchCategory('memberships');
          });
          return;
        }

        const fd = app.form_data || {};
        const gm = fd.generalManager || {
          name: app.general_manager_name,
          phone: app.general_manager_phone,
          email: app.general_manager_email,
        };
        const rep = fd.representative || {
          name: app.federation_representative_name,
          phone: app.federation_representative_phone,
          email: '',
        };
        const board: Array<{ index: string; name: string; role: string; phone: string }> = Array.isArray(fd.boardMembers)
          ? fd.boardMembers
          : [];
        const sectors: string[] = Array.isArray(fd.sectors) && fd.sectors.length > 0
          ? fd.sectors
          : [app.transport_sector || 'Commercial Transport'];
        const submittedLabel = app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : '-';

        workspace.innerHTML = `
          <div class="space-y-4">
            <!-- Top Navigation & Document Header -->
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 sm:p-5">
              <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <button type="button" id="app-detail-back" class="px-3 py-1.5 rounded-[3px] border border-slate-300 bg-white hover:border-[#00158a] hover:text-[#00158a] text-slate-700 font-bold text-xs cursor-pointer inline-flex items-center gap-1.5">
                  <i class="fa-solid fa-arrow-left text-[10px]"></i>
                  <span>Back to Applications</span>
                </button>
                <div class="flex flex-wrap items-center gap-2">
                  <a href="${API}/admin/applications/${encodeURIComponent(app.id)}/document" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-[3px] bg-white border border-slate-300 hover:border-[#00158a] text-[#00158a] font-semibold text-xs inline-flex items-center gap-1.5 no-underline">
                    <i class="fa-solid fa-file-pdf text-[11px]"></i>
                    <span>A4 Print View</span>
                  </a>
                  <button type="button" id="app-detail-print" class="px-3 py-1.5 rounded-[3px] bg-white border border-slate-300 hover:border-[#00158a] text-slate-700 font-semibold text-xs cursor-pointer inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-print text-[11px]"></i>
                    <span>Print</span>
                  </button>
                </div>
              </div>

              <div class="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono text-xs font-extrabold text-[#00158a] bg-[#eef5fd] border border-blue-200 px-2 py-0.5 rounded-[3px]">${escapeHtml(app.reference || 'ETEF-2026')}</span>
                    ${statusBadgeHtml(app.status)}
                    <span class="text-[11px] text-slate-500 font-medium">Submitted ${escapeHtml(submittedLabel)}</span>
                  </div>
                  <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 mt-2">${escapeHtml(app.organization_name)}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(app.organization_type || 'Share Company')} • ${escapeHtml([app.city, app.region].filter(Boolean).join(', ') || 'Ethiopia')}</p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <button type="button" id="doc-action-approve" ${isSavingDecision ? 'disabled' : ''} class="px-3.5 py-2 rounded-[3px] bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-circle-check text-xs"></i>
                    <span>Approve</span>
                  </button>
                  <button type="button" id="doc-action-review" ${isSavingDecision ? 'disabled' : ''} class="px-3.5 py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] disabled:opacity-60 text-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-magnifying-glass text-xs"></i>
                    <span>Under Review</span>
                  </button>
                  <button type="button" id="doc-action-revision" ${isSavingDecision ? 'disabled' : ''} class="px-3.5 py-2 rounded-[3px] bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-rotate text-xs"></i>
                    <span>Request Revision</span>
                  </button>
                  <button type="button" id="doc-action-reject" ${isSavingDecision ? 'disabled' : ''} class="px-3.5 py-2 rounded-[3px] bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-ban text-xs"></i>
                    <span>Reject</span>
                  </button>
                </div>
              </div>

              ${
                app.status === 'REVISION' && app.review_note
                  ? `<div class="mt-4 p-3 rounded-[3px] bg-orange-50 border border-orange-200 text-xs text-orange-950">
                      <span class="font-extrabold uppercase tracking-wider text-[10px] text-orange-800 block mb-1">Revision Note Sent to Applicant</span>
                      <p class="whitespace-pre-wrap">${escapeHtml(app.review_note)}</p>
                    </div>`
                  : ''
              }

              ${
                revisionComposerOpen
                  ? `<div class="mt-4 p-4 rounded-[3px] bg-slate-50 border border-orange-300 space-y-2.5">
                      <label for="app-revision-note-input" class="block text-xs font-extrabold text-slate-800">Revision Instructions for Applicant</label>
                      <textarea id="app-revision-note-input" rows="3" placeholder="Specify missing documents, corrections, or board details required..." class="w-full px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a]">${escapeHtml(app.review_note || '')}</textarea>
                      <div class="flex items-center gap-2">
                        <button type="button" id="app-revision-submit" ${isSavingDecision ? 'disabled' : ''} class="px-3.5 py-1.5 rounded-[3px] bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white font-bold text-xs cursor-pointer">Send Revision Request</button>
                        <button type="button" id="app-revision-cancel" class="px-3.5 py-1.5 rounded-[3px] bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs cursor-pointer">Cancel</button>
                      </div>
                    </div>`
                  : ''
              }
            </div>

            <!-- Concise 2-Column Overview -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div class="bg-white border border-slate-200 rounded-[3px] p-4 space-y-3">
                <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#00158a] border-b border-slate-100 pb-2">Organization &amp; Address</h3>
                <dl class="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                  <div>
                    <dt class="text-[11px] text-slate-500">Commercial Reg No</dt>
                    <dd class="font-mono font-bold text-slate-900">${escapeHtml(fd.commercialRegNo || '-')}</dd>
                  </div>
                  <div>
                    <dt class="text-[11px] text-slate-500">Region</dt>
                    <dd class="font-semibold text-slate-900">${escapeHtml(app.region || '-')}</dd>
                  </div>
                  <div>
                    <dt class="text-[11px] text-slate-500">City / Sub-City / Woreda</dt>
                    <dd class="font-semibold text-slate-900">${escapeHtml([app.city, app.sub_city || fd.subCity, app.woreda || fd.woreda ? `Woreda ${app.woreda || fd.woreda}` : ''].filter(Boolean).join(' • ') || '-')}</dd>
                  </div>
                  <div>
                    <dt class="text-[11px] text-slate-500">Official Phone</dt>
                    <dd class="font-mono font-bold text-slate-900">${escapeHtml(app.phone || '-')}</dd>
                  </div>
                  <div class="col-span-2">
                    <dt class="text-[11px] text-slate-500">Specific Location / Office Address</dt>
                    <dd class="font-semibold text-slate-900">${escapeHtml([app.office_address, fd.landmark && fd.landmark !== app.office_address ? fd.landmark : ''].filter(Boolean).join(' • ') || '-')}</dd>
                  </div>
                  <div class="col-span-2">
                    <dt class="text-[11px] text-slate-500">Registered Organization Email</dt>
                    <dd class="font-medium text-slate-900">${escapeHtml(fd.registeredOrganizationEmail || app.email || '-')}</dd>
                  </div>
                </dl>
              </div>

              <div class="bg-white border border-slate-200 rounded-[3px] p-4 space-y-3">
                <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#00158a] border-b border-slate-100 pb-2">Scale &amp; Key Leadership</h3>
                <div class="flex flex-wrap gap-1.5">
                  ${sectors.map((s) => `<span class="px-2 py-0.5 rounded-[3px] bg-[#eef5fd] text-[#00158a] font-bold text-[11px] border border-blue-200">${escapeHtml(s)}</span>`).join('')}
                </div>
                <div class="grid grid-cols-2 gap-2.5 text-xs">
                  <div class="p-2.5 rounded-[3px] bg-slate-50 border border-slate-200">
                    <span class="text-[11px] text-slate-500 block">Registered Members</span>
                    <span class="text-sm font-extrabold text-slate-900 font-mono">${app.member_count || 1}</span>
                  </div>
                  <div class="p-2.5 rounded-[3px] bg-slate-50 border border-slate-200">
                    <span class="text-[11px] text-slate-500 block">Fleet Vehicles</span>
                    <span class="text-sm font-extrabold text-[#00158a] font-mono">${app.vehicle_count || 1}</span>
                  </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs border-t border-slate-100">
                  <div>
                    <span class="text-[11px] text-slate-500 block">General Manager</span>
                    <span class="font-bold text-slate-900 block">${escapeHtml(gm.name || '-')}</span>
                    <span class="font-mono text-slate-600 block">${escapeHtml(gm.phone || '-')}${gm.altPhone ? ` · Alt: ${escapeHtml(gm.altPhone)}` : ''}</span>
                    ${gm.email ? `<span class="text-[11px] text-slate-500 block">${escapeHtml(gm.email)}</span>` : ''}
                  </div>
                  <div>
                    <span class="text-[11px] text-slate-500 block">Federation Representative</span>
                    <span class="font-bold text-slate-900 block">${escapeHtml(rep.name || '-')}</span>
                    <span class="font-mono text-slate-600 block">${escapeHtml(rep.phone || '-')}${rep.altPhone ? ` · Alt: ${escapeHtml(rep.altPhone)}` : ''}</span>
                    ${rep.email ? `<span class="text-[11px] text-slate-500 block">${escapeHtml(rep.email)}</span>` : ''}
                  </div>
                </div>
                ${fd.signatoryName || fd.applicationDate ? `<div class="text-[11px] text-slate-600 pt-2 border-t border-slate-100 flex flex-wrap justify-between gap-2"><span><strong>Signatory:</strong> ${escapeHtml(fd.signatoryName || '-')}</span><span><strong>Date:</strong> ${escapeHtml(fd.applicationDate || '-')}</span></div>` : ''}
              </div>
            </div>

            <!-- Board of Directors -->
            <div class="bg-white border border-slate-200 rounded-[3px] overflow-hidden">
              <div class="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#00158a]">Board of Directors</h3>
                <span class="text-[11px] text-slate-500">${board.length} listed</span>
              </div>
              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                  <thead class="bg-slate-50 text-slate-500 uppercase tracking-wider font-extrabold text-[11px] border-b border-slate-200">
                    <tr>
                      <th class="py-2.5 px-4 w-12">#</th>
                      <th class="py-2.5 px-4">Full Name</th>
                      <th class="py-2.5 px-4">Role</th>
                      <th class="py-2.5 px-4">Phone Number</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${
                      board.length === 0
                        ? `<tr><td colspan="4" class="py-6 text-center text-slate-400">No board members entered in the digital submission.</td></tr>`
                        : board
                            .map(
                              (b, idx) => `
                          <tr class="hover:bg-slate-50/60">
                            <td class="py-2.5 px-4 font-mono text-slate-400">${escapeHtml(b.index || String(idx + 1))}</td>
                            <td class="py-2.5 px-4 font-bold text-slate-900">${escapeHtml(b.name || '-')}</td>
                            <td class="py-2.5 px-4 text-slate-700">${escapeHtml(b.role || '-')}</td>
                            <td class="py-2.5 px-4 font-mono text-slate-600">${escapeHtml(b.phone || '-')}</td>
                          </tr>`
                            )
                            .join('')
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Payment & Submitted Attachments (Proof, Trade License, Stamp, Digital Signature) -->
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#00158a]">Payment Verification &amp; Attached Documents</h3>
                <span class="px-2 py-0.5 rounded-[3px] bg-blue-50 text-[#00158a] font-mono text-[11px] font-bold border border-blue-200">
                  ${escapeHtml(app.payment_channel || fd.paymentChannel || 'No payment channel')} ${app.payment_reference || fd.paymentReference ? `• Ref: ${escapeHtml(app.payment_reference || fd.paymentReference)}` : ''} ${app.payment_amount || fd.paymentAmount ? `(${escapeHtml(app.payment_amount || fd.paymentAmount)})` : ''}
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                ${[
                  { kind: 'paymentProof', label: 'Payment Proof', path: app.payment_proof_path, icon: 'fa-receipt' },
                  { kind: 'tradeLicense', label: 'Trade License', path: app.trade_license_path, icon: 'fa-file-lines' },
                  { kind: 'seal', label: 'Official Stamp', path: app.seal_path, icon: 'fa-stamp' },
                  { kind: 'signature', label: 'Digital Signature', path: app.signature_path, icon: 'fa-signature' },
                ]
                  .map((att) => {
                    const url = `${API}/admin/applications/${encodeURIComponent(app.id)}/files/${att.kind}`;
                    const isPdf = String(att.path || '').toLowerCase().endsWith('.pdf');
                    return `
                      <div class="rounded-[3px] border border-slate-200 bg-slate-50/70 p-3 flex flex-col justify-between gap-2">
                        <div class="flex items-center justify-between gap-1">
                          <span class="font-bold text-slate-900 text-[11px]"><i class="fa-solid ${att.icon} text-[#00158a] mr-1"></i>${att.label}</span>
                          ${att.path ? '<span class="text-[10px] font-bold text-emerald-700">Attached</span>' : '<span class="text-[10px] text-slate-400">Missing</span>'}
                        </div>
                        ${
                          att.path
                            ? isPdf
                              ? `<div class="h-24 rounded-[3px] bg-white border border-slate-200 flex flex-col items-center justify-center text-rose-600"><i class="fa-solid fa-file-pdf text-2xl"></i><span class="text-[10px] font-bold mt-1">PDF Document</span></div>`
                              : `<a href="${url}" target="_blank" rel="noopener noreferrer" class="block h-24 rounded-[3px] bg-white border border-slate-200 overflow-hidden"><img src="${url}" alt="${att.label}" class="w-full h-full object-contain p-1" /></a>`
                            : `<div class="h-24 rounded-[3px] bg-white border border-dashed border-slate-200 flex items-center justify-center text-[10px] text-slate-400">Not attached</div>`
                        }
                        ${
                          att.path
                            ? `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-center py-1 rounded-[3px] bg-white border border-slate-300 hover:border-[#00158a] text-[11px] font-bold text-[#00158a] no-underline">View Full File</a>`
                            : ''
                        }
                      </div>`;
                  })
                  .join('')}
              </div>
            </div>

            <!-- Signatory Declaration -->
            <div class="bg-white border border-slate-200 rounded-[3px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <span class="text-[11px] text-slate-500 block">Authorized Signatory</span>
                <span class="font-bold text-slate-900">${escapeHtml(fd.signatoryName || gm.name || 'Executive Signatory')}</span>
                <span class="text-slate-400 mx-2">•</span>
                <span class="font-mono text-slate-600">${escapeHtml(fd.applicationDate || submittedLabel)}</span>
              </div>
              <p class="text-[11px] text-slate-600 italic max-w-2xl">
                "እኛ ከላይ ስማችን የተጠቀሰው ትራንስፖርት ድርጅት የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን መተዳደሪያ ደንብ እና የሀገሪቱን ሕጎች አክብረን በአባልነት ለመመዝገብ የቀረበውን መረጃ በሙሉ እውነተኛ መሆኑን እናረጋግጣለን።"
              </p>
            </div>
          </div>
        `;

        const setStatus = async (newStatus: string, reviewNote = '') => {
          if (isSavingDecision) return;
          isSavingDecision = true;
          drawDetail();
          try {
            const res = await api('/admin/applications/' + encodeURIComponent(app.id), {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
              body: JSON.stringify({ status: newStatus, reviewNote }),
            });
            const updatedRow = res?.item;
            if (cachedApplications) {
              const idx = cachedApplications.findIndex((a: any) => String(a.id) === String(app.id));
              if (idx >= 0) {
                cachedApplications[idx] = updatedRow ? { ...cachedApplications[idx], ...updatedRow } : { ...cachedApplications[idx], status: newStatus, review_note: newStatus === 'REVISION' ? reviewNote : null };
              }
              cachedDashboardMetrics.approvedMembers = cachedApplications.filter((a: any) =>
                ['approved', 'active'].includes(String(a.status || '').toLowerCase())
              ).length;
              cachedDashboardMetrics.pendingApps = cachedApplications.filter((a: any) =>
                ['pending', 'submitted', ''].includes(String(a.status || '').toLowerCase())
              ).length;
            }
            cachedDirectoryMembers = null;
            revisionComposerOpen = false;
            showToast(newStatus === 'REVISION' ? 'Revision request sent to applicant' : `Application marked as ${newStatus}`, 'success');
            updateNavBadges();
          } catch (e: any) {
            showToast(`Failed to update status: ${e?.message || 'Server error'}`, 'error');
          } finally {
            isSavingDecision = false;
            if (reqSeq === navSeq && activeCategory === 'memberships' && selectedApplicationId === appId) {
              drawDetail();
            }
          }
        };

        workspace.querySelector('#app-detail-back')?.addEventListener('click', () => {
          switchCategory('memberships');
        });
        workspace.querySelector('#app-detail-print')?.addEventListener('click', () => window.print());
        workspace.querySelector('#doc-action-approve')?.addEventListener('click', () => void setStatus('APPROVED'));
        workspace.querySelector('#doc-action-review')?.addEventListener('click', () => void setStatus('REVIEW'));
        workspace.querySelector('#doc-action-revision')?.addEventListener('click', () => {
          revisionComposerOpen = !revisionComposerOpen;
          drawDetail();
          workspace.querySelector<HTMLTextAreaElement>('#app-revision-note-input')?.focus();
        });
        workspace.querySelector('#doc-action-reject')?.addEventListener('click', () => void setStatus('REJECTED'));
        workspace.querySelector('#app-revision-cancel')?.addEventListener('click', () => {
          revisionComposerOpen = false;
          drawDetail();
        });
        workspace.querySelector('#app-revision-submit')?.addEventListener('click', () => {
          const noteInput = workspace.querySelector<HTMLTextAreaElement>('#app-revision-note-input');
          const note = (noteInput?.value || '').trim();
          if (!note) {
            showToast('Please enter a revision note before sending.', 'error');
            noteInput?.focus();
            return;
          }
          void setStatus('REVISION', note);
        });
      };

      drawDetail();

      if (cachedApplications === null) {
        void api('/admin/applications')
          .then((res) => {
            cachedApplications = Array.isArray(res?.items) ? res.items : [];
            if (reqSeq === navSeq && activeCategory === 'memberships' && selectedApplicationId === appId) {
              drawDetail();
            }
          })
          .catch((err) => {
            if (reqSeq === navSeq && activeCategory === 'memberships' && selectedApplicationId === appId) {
              drawDetail((err as Error)?.message || 'Unable to fetch application details.');
            }
          });
      }
    };

    const renderMemberships = async (reqSeq = navSeq, skipFetch = false) => {
      if (selectedApplicationId) {
        renderApplicationDetailPage(selectedApplicationId, reqSeq);
        return;
      }

      topBarTitle.textContent = 'Memberships & Applications';
      let directoryLoadError = '';

      const drawMemberships = () => {
        if (selectedApplicationId) return;
        const activeEl = document.activeElement as HTMLInputElement | null;
        const focusedId = activeEl?.id || '';
        const selStart = typeof activeEl?.selectionStart === 'number' ? activeEl.selectionStart : null;
        const selEnd = typeof activeEl?.selectionEnd === 'number' ? activeEl.selectionEnd : null;

        const currentTab = state.membershipTab || 'applications';
        const allMembers = cachedDirectoryMembers || [];
        const applications = cachedApplications || [];
        const pendingCount = applications.filter((a) => ['PENDING', 'REVIEW', 'REVISION'].includes(a.status)).length;
        const isSyncing = cachedApplications === null || cachedDirectoryMembers === null;

        workspace.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <!-- Sub-Tab Navigation Strip -->
              <div class="flex items-center gap-2 p-1 bg-slate-100 border border-slate-200 rounded-[3px] max-w-md w-full sm:w-auto">
                <button type="button" id="subtab-applications" class="flex-1 sm:flex-initial py-1.5 px-3.5 rounded-[3px] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                  currentTab === 'applications' ? 'bg-[#00158a] text-white' : 'text-slate-700 hover:text-[#00158a]'
                }">
                  <i class="fa-solid fa-file-shield text-xs"></i>
                  <span>Submitted Applications</span>
                  ${pendingCount > 0 ? `<span class="px-1.5 py-0.2 rounded-[3px] text-[10px] font-extrabold ${currentTab === 'applications' ? 'bg-white text-[#00158a]' : 'bg-[#00158a] text-white'}">${pendingCount}</span>` : ''}
                </button>
                <button type="button" id="subtab-directory" class="flex-1 sm:flex-initial py-1.5 px-3.5 rounded-[3px] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                  currentTab === 'directory' ? 'bg-[#00158a] text-white' : 'text-slate-700 hover:text-[#00158a]'
                }">
                  <i class="fa-solid fa-building text-xs"></i>
                  <span>Enrolled Directory</span>
                  <span class="px-1.5 py-0.2 rounded-[3px] text-[10px] font-extrabold ${currentTab === 'directory' ? 'bg-white text-[#00158a]' : 'bg-slate-300 text-slate-800'}">${allMembers.length}</span>
                </button>
              </div>
              ${isSyncing ? `<span class="text-[11px] font-medium text-slate-500 inline-flex items-center gap-1.5"><i class="fa-solid fa-circle-notch fa-spin text-[#00158a]"></i>Syncing records...</span>` : ''}
            </div>

            <div id="memberships-subtab-mount"></div>
          </div>
        `;

        workspace.querySelector('#subtab-applications')?.addEventListener('click', () => {
          state.membershipTab = 'applications';
          drawMemberships();
        });
        workspace.querySelector('#subtab-directory')?.addEventListener('click', () => {
          state.membershipTab = 'directory';
          drawMemberships();
        });

        const subMount = workspace.querySelector<HTMLElement>('#memberships-subtab-mount')!;

        if (currentTab === 'applications') {
          const appState = state.applications;
          const filteredApps = applications.filter((a) => {
            const q = appState.search.toLowerCase();
            const matchQ =
              !q ||
              (a.organization_name || '').toLowerCase().includes(q) ||
              (a.reference || '').toLowerCase().includes(q) ||
              (a.city || '').toLowerCase().includes(q);
            const matchStatus = appState.status === 'all' || a.status === appState.status;
            return matchQ && matchStatus;
          });

          const totalPages = Math.max(1, Math.ceil(filteredApps.length / appState.pageSize));
          if (appState.page > totalPages) appState.page = totalPages;
          const start = (appState.page - 1) * appState.pageSize;
          const pageItems = filteredApps.slice(start, start + appState.pageSize);

          subMount.innerHTML = `
            <div class="space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-2">
                  <input id="app-search" type="text" placeholder="Search by organization or reference..." value="${escapeHtml(
                    appState.search
                  )}" class="px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] w-64 sm:w-80" />

                  <select id="app-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-700 focus:outline-none focus:border-[#00158a]">
                    <option value="all" ${appState.status === 'all' ? 'selected' : ''}>All Statuses</option>
                    <option value="PENDING" ${appState.status === 'PENDING' ? 'selected' : ''}>Pending Review</option>
                    <option value="REVIEW" ${appState.status === 'REVIEW' ? 'selected' : ''}>Under Review</option>
                    <option value="REVISION" ${appState.status === 'REVISION' ? 'selected' : ''}>Revision Requested</option>
                    <option value="APPROVED" ${appState.status === 'APPROVED' ? 'selected' : ''}>Approved</option>
                    <option value="REJECTED" ${appState.status === 'REJECTED' ? 'selected' : ''}>Rejected</option>
                  </select>
                </div>

                <div class="text-xs text-slate-500 font-semibold">
                  ${filteredApps.length} Application${filteredApps.length === 1 ? '' : 's'} on record
                </div>
              </div>

              <div class="bg-white border border-slate-200 rounded-[3px] overflow-hidden">
                <div class="overflow-x-auto">
                  <table class="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-extrabold text-[11px]">
                        <th class="py-3 px-4 w-12">#</th>
                        <th class="py-3 px-4">Tracking Reference</th>
                        <th class="py-3 px-4">Organization &amp; Location</th>
                        <th class="py-3 px-4">Sector</th>
                        <th class="py-3 px-4">Fleet / Members</th>
                        <th class="py-3 px-4 text-center">Status</th>
                        <th class="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                      ${
                        cachedApplications === null
                          ? `<tr><td colspan="7" class="py-10 text-center text-slate-400">Loading applications...</td></tr>`
                          : pageItems.length === 0
                          ? `<tr><td colspan="7" class="py-10 text-center text-slate-400">No membership applications found matching criteria.</td></tr>`
                          : pageItems
                              .map((app, idx) => {
                                const badge =
                                  app.status === 'APPROVED'
                                    ? '<span class="px-2 py-0.5 rounded-[3px] text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">APPROVED</span>'
                                    : app.status === 'REVIEW'
                                    ? '<span class="px-2 py-0.5 rounded-[3px] text-[10px] font-extrabold bg-blue-50 text-[#00158a] border border-blue-200">REVIEW</span>'
                                    : app.status === 'REVISION'
                                    ? '<span class="px-2 py-0.5 rounded-[3px] text-[10px] font-extrabold bg-orange-50 text-orange-700 border border-orange-200">REVISION</span>'
                                    : app.status === 'REJECTED'
                                    ? '<span class="px-2 py-0.5 rounded-[3px] text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">REJECTED</span>'
                                    : '<span class="px-2 py-0.5 rounded-[3px] text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">PENDING</span>';

                                return `
                                  <tr class="hover:bg-slate-50/70 transition-colors">
                                    <td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                                    <td class="py-3 px-4 font-mono font-bold text-[#00158a]">${escapeHtml(app.reference || 'ETEF-2026')}</td>
                                    <td class="py-3 px-4">
                                      <div class="font-bold text-slate-900">${escapeHtml(app.organization_name)}</div>
                                      <div class="text-slate-500 text-[11px]">${escapeHtml(app.city || app.region || 'Ethiopia')}</div>
                                    </td>
                                    <td class="py-3 px-4 text-slate-700 font-medium">${escapeHtml(app.transport_sector || 'Transport')}</td>
                                    <td class="py-3 px-4 font-mono text-slate-700">
                                      <span class="font-bold text-[#00158a]">${app.vehicle_count || 1}</span> trucks / ${app.member_count || 1} members
                                    </td>
                                    <td class="py-3 px-4 text-center">${badge}</td>
                                    <td class="py-3 px-4 text-right">
                                      <button type="button" data-action="view-app-doc" data-id="${escapeHtml(String(app.id))}" class="px-3 py-1.5 bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs rounded-[3px] cursor-pointer inline-flex items-center gap-1.5">
                                        <i class="fa-solid fa-file-lines text-[10px]"></i>
                                        <span>View Document</span>
                                      </button>
                                    </td>
                                  </tr>
                                `;
                              })
                              .join('')
                      }
                    </tbody>
                  </table>
                </div>

                <div id="app-pagination-mount"></div>
              </div>
            </div>
          `;

          const pMount = subMount.querySelector('#app-pagination-mount');
          if (pMount) {
            pMount.appendChild(
              renderPaginationControls(filteredApps.length, appState.page, appState.pageSize, (newPage) => {
                appState.page = newPage;
                drawMemberships();
              })
            );
          }

          subMount.querySelector('#app-search')?.addEventListener('input', (e) => {
            appState.search = (e.target as HTMLInputElement).value;
            appState.page = 1;
            drawMemberships();
          });

          subMount.querySelector('#app-status-filter')?.addEventListener('change', (e) => {
            appState.status = (e.target as HTMLSelectElement).value;
            appState.page = 1;
            drawMemberships();
          });

          subMount.querySelectorAll('[data-action="view-app-doc"]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const id = (btn as HTMLElement).dataset.id;
              if (id) switchCategory('memberships', { appId: id });
            });
          });
        } else {
          // TAB 2: ENROLLED MEMBER DIRECTORY — approved applications are the source of truth.
          const st = state.members;
          const filtered = allMembers.filter((m) => {
            const query = st.search.toLowerCase();
            const matchesQuery =
              !query ||
              m.name.toLowerCase().includes(query) ||
              m.sector.toLowerCase().includes(query) ||
              m.region.toLowerCase().includes(query) ||
              m.reference.toLowerCase().includes(query);
            const matchesStatus = st.status === 'all' || m.status === st.status;
            return matchesQuery && matchesStatus;
          });

          const totalPages = Math.max(1, Math.ceil(filtered.length / st.pageSize));
          if (st.page > totalPages) st.page = totalPages;
          const start = (st.page - 1) * st.pageSize;
          const pageItems = filtered.slice(start, start + st.pageSize);

          subMount.innerHTML = `
            <div class="space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-2">
                  <input id="mb-search" type="text" placeholder="Search organization, sector, region or reference..." value="${escapeHtml(st.search)}" class="px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] w-56 sm:w-80" />
                  <select id="mb-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-700 focus:outline-none focus:border-[#00158a]">
                    <option value="all" ${st.status === 'all' ? 'selected' : ''}>All Statuses</option>
                    <option value="Active" ${st.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Suspended" ${st.status === 'Suspended' ? 'selected' : ''}>Suspended</option>
                  </select>
                </div>
                <div class="flex items-center gap-3">
                  <span class="text-xs text-slate-500">${filtered.length} of ${allMembers.length} approved members</span>
                  <button type="button" id="btn-export-members" class="px-3.5 py-2 rounded-[3px] bg-white border border-slate-300 hover:border-[#00158a] text-slate-700 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer">
                    <i class="fa-solid fa-file-csv text-[#00158a]"></i><span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div class="rounded-[3px] border border-blue-200 bg-[#eef5fd] px-4 py-2.5 text-xs text-slate-800">
                The directory is generated from approved membership applications. New organizations appear here automatically after an application is approved.
              </div>
              ${directoryLoadError ? `<div role="alert" class="rounded-[3px] border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">Could not load the official member directory: ${escapeHtml(directoryLoadError)}.</div>` : ''}

              <div class="bg-white border border-slate-200 rounded-[3px] overflow-hidden">
                <div class="overflow-x-auto">
                  <table class="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                        <th class="py-3 px-4 w-12">#</th>
                        <th class="py-3 px-4">Member Organization</th>
                        <th class="py-3 px-4">Sector</th>
                        <th class="py-3 px-4">Fleet / Members</th>
                        <th class="py-3 px-4">Joined</th>
                        <th class="py-3 px-4 text-center">Directory Status</th>
                        <th class="py-3 px-4 text-right">Application</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                      ${
                        cachedDirectoryMembers === null
                          ? `<tr><td colspan="7" class="py-10 text-center text-slate-400">Loading member directory...</td></tr>`
                          : pageItems.length === 0
                          ? `<tr><td colspan="7" class="py-10 text-center text-slate-500"><div class="font-semibold text-slate-700">No approved members found</div><div class="mt-1 text-[11px]">Approve a submitted membership application to add an organization to this directory.</div></td></tr>`
                          : pageItems
                              .map(
                                (m, idx) => `
                          <tr class="hover:bg-slate-50/60 transition-colors">
                            <td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                            <td class="py-3 px-4">
                              <div class="font-semibold text-slate-900">${escapeHtml(m.name)}</div>
                              <div class="text-slate-500 text-[11px]">${escapeHtml(m.region)}${m.reference ? ` · ${escapeHtml(m.reference)}` : ''}</div>
                            </td>
                            <td class="py-3 px-4 text-slate-600">${escapeHtml(m.sector)}</td>
                            <td class="py-3 px-4 font-mono text-slate-600">${escapeHtml(m.fleetCount)}</td>
                            <td class="py-3 px-4 text-slate-600">${escapeHtml(m.joinedDate)}</td>
                            <td class="py-3 px-4 text-center">
                              <button type="button" data-action="toggle-member" data-id="${escapeHtml(m.id)}" data-status="${m.status}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold cursor-pointer transition-colors ${m.status === 'Active' ? 'bg-blue-50 text-[#00158a] border border-blue-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}" aria-label="${m.status === 'Active' ? 'Suspend' : 'Reactivate'} ${escapeHtml(m.name)}">
                                <i class="fa-solid ${m.status === 'Active' ? 'fa-check text-[10px]' : 'fa-minus text-[10px]'}"></i><span>${m.status}</span>
                              </button>
                            </td>
                            <td class="py-3 px-4 text-right">
                              <button type="button" data-action="view-member-application" data-id="${escapeHtml(m.id)}" class="px-2.5 py-1 text-[#00158a] hover:underline font-bold cursor-pointer">View document</button>
                            </td>
                          </tr>`
                              )
                              .join('')
                      }
                    </tbody>
                  </table>
                </div>
                <div id="mb-pagination-mount"></div>
              </div>
            </div>
          `;

          const mount = subMount.querySelector('#mb-pagination-mount');
          if (mount) {
            mount.appendChild(
              renderPaginationControls(filtered.length, st.page, st.pageSize, (newPage) => {
                st.page = newPage;
                drawMemberships();
              })
            );
          }

          subMount.querySelector('#mb-search')?.addEventListener('input', (e) => {
            st.search = (e.target as HTMLInputElement).value;
            st.page = 1;
            drawMemberships();
          });
          subMount.querySelector('#mb-status-filter')?.addEventListener('change', (e) => {
            st.status = (e.target as HTMLSelectElement).value;
            st.page = 1;
            drawMemberships();
          });

          subMount.querySelector('#btn-export-members')?.addEventListener('click', () => {
            const headers = ['Organization', 'Sector', 'Region', 'Fleet and Members', 'Status', 'Joined', 'Reference'];
            const csvRows = [headers, ...filtered.map((m) => [m.name, m.sector, m.region, m.fleetCount, m.status, m.joinedDate, m.reference])];
            const csv = csvRows.map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
            const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `etef-member-directory-${new Date().toISOString().slice(0, 10)}.csv`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
            showToast('Member directory exported');
          });

          subMount.querySelectorAll<HTMLButtonElement>('[data-action="toggle-member"]').forEach((button) => {
            button.addEventListener('click', async () => {
              const id = button.dataset.id;
              const currentlyActive = button.dataset.status === 'Active';
              if (!id) return;
              button.disabled = true;
              try {
                await api(`/admin/members/${encodeURIComponent(id)}/status`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
                  body: JSON.stringify({ status: currentlyActive ? 'SUSPENDED' : 'ACTIVE' }),
                });
                if (cachedDirectoryMembers) {
                  cachedDirectoryMembers = cachedDirectoryMembers.map((member) =>
                    member.id === id ? { ...member, status: currentlyActive ? 'Suspended' : 'Active' } : member
                  );
                }
                showToast(currentlyActive ? 'Member suspended' : 'Member reactivated', 'success');
                drawMemberships();
                updateNavBadges();
              } catch (error) {
                showToast(`Could not update member: ${(error as Error).message}`, 'error');
                button.disabled = false;
              }
            });
          });

          subMount.querySelectorAll<HTMLButtonElement>('[data-action="view-member-application"]').forEach((button) => {
            button.addEventListener('click', () => {
              const id = button.dataset.id;
              if (id) switchCategory('memberships', { appId: id });
            });
          });
        }

        if (focusedId === 'app-search' || focusedId === 'mb-search') {
          const nextInput = subMount.querySelector<HTMLInputElement>(`#${focusedId}`);
          if (nextInput) {
            nextInput.focus();
            if (selStart !== null && selEnd !== null) {
              nextInput.setSelectionRange(selStart, selEnd);
            }
          }
        }
      };

      // Instant render from memory cache first
      drawMemberships();

      if (skipFetch) return;

      // Parallel background refresh with request-sequence guard
      void Promise.allSettled([api('/admin/members'), api('/admin/applications')]).then(([memSettled, appSettled]) => {
        if (memSettled.status === 'fulfilled' && Array.isArray(memSettled.value?.items)) {
          cachedDirectoryMembers = memSettled.value.items.map(mapDirectoryMember);
        } else if (memSettled.status === 'rejected') {
          directoryLoadError = memSettled.reason?.message || 'Unable to load the member directory.';
        }

        if (appSettled.status === 'fulfilled' && Array.isArray(appSettled.value?.items)) {
          syncCachedApplicationMetrics(appSettled.value.items);
        }

        if (reqSeq === navSeq && activeCategory === 'memberships' && !selectedApplicationId) {
          drawMemberships();
          updateNavBadges();
        }
      });
    };

    // ------------------------------------------------------------------------
    // TAB: ACTIVITY AUDIT LOG
    // ------------------------------------------------------------------------
    const renderAudit = async (reqSeq = navSeq, skipFetch = false) => {
      topBarTitle.textContent = 'Activity Log';
      const st = state.audit;

      const drawAudit = (loadError = '') => {
        const activeEl = document.activeElement as HTMLInputElement | null;
        const focusedId = activeEl?.id || '';
        const selStart = typeof activeEl?.selectionStart === 'number' ? activeEl.selectionStart : null;
        const selEnd = typeof activeEl?.selectionEnd === 'number' ? activeEl.selectionEnd : null;

        const allLogs = cachedAuditLogs || [];
        const filtered = allLogs.filter((log) => {
          const q = st.search.toLowerCase();
          const matchesQuery =
            !q ||
            log.target.toLowerCase().includes(q) ||
            log.operator.toLowerCase().includes(q) ||
            log.category.toLowerCase().includes(q);
          const matchesCat = st.category === 'all' || log.category === st.category;
          return matchesQuery && matchesCat;
        });
        const totalPages = Math.max(1, Math.ceil(filtered.length / st.pageSize));
        if (st.page > totalPages) st.page = totalPages;
        const start = (st.page - 1) * st.pageSize;
        const pageItems = filtered.slice(start, start + st.pageSize);
        const categories = Array.from(new Set(allLogs.map((log) => log.category))).sort();

        workspace.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <input id="log-search" type="text" placeholder="Search activity..." value="${escapeHtml(st.search)}" class="px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 focus:outline-none focus:border-[#00158a] w-48 sm:w-64" />
                <select id="log-cat-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-700 focus:outline-none focus:border-[#00158a]">
                  <option value="all">All Categories</option>
                  ${categories.map((category) => `<option value="${escapeHtml(category)}" ${st.category === category ? 'selected' : ''}>${escapeHtml(category)}</option>`).join('')}
                </select>
              </div>
              <div class="flex items-center gap-2">
                ${cachedAuditLogs === null && !loadError ? `<span class="text-[11px] text-slate-500 inline-flex items-center gap-1.5"><i class="fa-solid fa-circle-notch fa-spin text-[#00158a]"></i>Loading...</span>` : ''}
                <button type="button" id="btn-refresh-logs" class="px-3.5 py-2 rounded-[3px] border border-slate-300 hover:border-[#00158a] bg-white text-slate-700 text-xs font-semibold transition-colors cursor-pointer">Refresh</button>
              </div>
            </div>
            <div class="bg-white border border-slate-200 rounded-[3px] overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead><tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]"><th class="py-3 px-4 w-12">#</th><th class="py-3 px-4">Timestamp</th><th class="py-3 px-4">Action</th><th class="py-3 px-4">Category</th><th class="py-3 px-4">Details</th><th class="py-3 px-4">Operator</th></tr></thead>
                  <tbody class="divide-y divide-slate-100">
                    ${
                      loadError
                        ? `<tr><td colspan="6" class="py-10 text-center text-rose-700">${escapeHtml(loadError)}</td></tr>`
                        : cachedAuditLogs === null
                        ? `<tr><td colspan="6" class="py-10 text-center text-slate-400">Loading audit records...</td></tr>`
                        : pageItems.length === 0
                        ? `<tr><td colspan="6" class="py-10 text-center text-slate-400">No audit records found.</td></tr>`
                        : pageItems
                            .map(
                              (log, idx) => `
                        <tr class="hover:bg-slate-50/60"><td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td><td class="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">${escapeHtml(log.timestamp)}</td><td class="py-3 px-4"><span class="px-2 py-0.5 rounded-[3px] text-[10px] font-semibold bg-slate-100 text-slate-700">${escapeHtml(log.action)}</span></td><td class="py-3 px-4 font-medium text-slate-700">${escapeHtml(log.category)}</td><td class="py-3 px-4 font-medium text-slate-900">${escapeHtml(log.target)}</td><td class="py-3 px-4 text-slate-500 whitespace-nowrap">${escapeHtml(log.operator)}</td></tr>`
                            )
                            .join('')
                    }
                  </tbody>
                </table>
              </div>
              <div id="log-pagination-mount"></div>
            </div>
            <p class="text-[11px] text-slate-500">Audit events are retained in the server database and are read-only from this screen.</p>
          </div>
        `;

        const mount = workspace.querySelector('#log-pagination-mount');
        if (mount) {
          mount.appendChild(
            renderPaginationControls(filtered.length, st.page, st.pageSize, (newPage) => {
              st.page = newPage;
              drawAudit();
            })
          );
        }
        workspace.querySelector('#log-search')?.addEventListener('input', (event) => {
          st.search = (event.target as HTMLInputElement).value;
          st.page = 1;
          drawAudit();
        });
        workspace.querySelector('#log-cat-filter')?.addEventListener('change', (event) => {
          st.category = (event.target as HTMLSelectElement).value;
          st.page = 1;
          drawAudit();
        });
        workspace.querySelector('#btn-refresh-logs')?.addEventListener('click', () => void renderAudit(navSeq, false));

        if (focusedId === 'log-search') {
          const nextInput = workspace.querySelector<HTMLInputElement>('#log-search');
          if (nextInput) {
            nextInput.focus();
            if (selStart !== null && selEnd !== null) {
              nextInput.setSelectionRange(selStart, selEnd);
            }
          }
        }
      };

      drawAudit();
      if (skipFetch) return;

      void api('/admin/audit-logs?limit=200')
        .then((response) => {
          cachedAuditLogs = (Array.isArray(response.items) ? response.items : []).map((row: any) => {
            const actionText = String(row.action || '');
            const method = actionText.split(' ')[0].toUpperCase();
            const action = method === 'POST' ? 'CREATE' : method === 'DELETE' ? 'DELETE' : 'UPDATE';
            const metadata = row.metadata && typeof row.metadata === 'object' ? row.metadata : {};
            const target = `${actionText}${metadata.statusCode ? ` • HTTP ${metadata.statusCode}` : ''}`;
            return {
              timestamp: row.created_at ? new Date(row.created_at).toLocaleString() : '',
              action,
              category: String(row.entity_type || 'System').replace(/[-_]/g, ' '),
              target,
              operator: String(row.operator || 'Administrator'),
            };
          });
          if (reqSeq === navSeq && activeCategory === 'audit') {
            drawAudit();
          }
        })
        .catch((error) => {
          if (reqSeq === navSeq && activeCategory === 'audit') {
            drawAudit((error as Error).message || 'Unable to load audit history.');
          }
        });
    };

    // TAB: PROFILE & SECURITY SETTINGS
    // ------------------------------------------------------------------------
    const applyAdminProfileToChrome = () => {
      const name = currentUser.fullName || 'ETEF Administrator';
      const email = currentUser.email || 'admin@etef.com';
      const role = currentUser.role || 'Administrator';
      const initials =
        name
          .split(/\s+/)
          .map((s) => s[0])
          .join('')
          .toUpperCase()
          .slice(0, 2) || 'AD';

      const setText = (sel: string, val: string) => {
        const el = root.querySelector<HTMLElement>(sel);
        if (el) el.textContent = val;
      };
      const renderAvatar = (sel: string) => {
        const el = root.querySelector<HTMLElement>(sel);
        if (!el) return;
        if (currentUser.avatarUrl) {
          el.innerHTML = `<img src="${escapeHtml(currentUser.avatarUrl)}" alt="${escapeHtml(name)}" class="w-full h-full object-cover rounded-full" />`;
        } else {
          el.textContent = initials;
        }
      };

      renderAvatar('#admin-sidebar-avatar');
      renderAvatar('#admin-topbar-avatar');
      setText('#admin-sidebar-email', email);
      setText('#admin-sidebar-role', role);
      setText('#admin-topbar-name', name);
      setText('#admin-dropdown-name', name);
      setText('#admin-dropdown-email', email);
    };

    const renderProfile = () => {
      const isAm = getCurrentLang() === 'አማ';
      topBarTitle.textContent = isAm ? 'የመገለጫ እና ደህንነት ቅንብሮች' : 'Profile & Security Settings';
      renderProfileSecurityView({
        workspace,
        currentUser,
        csrf,
        setCsrf: (next) => {
          csrf = next;
          setAdminStoreCsrfToken(next);
        },
        setCurrentUser: (u) => {
          currentUser = u;
        },
        apiFn: api,
        showToast,
        refreshChrome: applyAdminProfileToChrome,
        isAm,
      });
    };

    // Collapsible Sidebar (Desktop Icon-Rail Toggle + Mobile Expand/Collapse Hamburger)
    const adminShell = root.querySelector<HTMLElement>('#etef-admin-console');
    const collapseBtn = root.querySelector<HTMLButtonElement>('#admin-sidebar-collapse-btn');
    const mobileBackdrop = root.querySelector<HTMLElement>('#admin-mobile-backdrop');
    const mobileCloseBtn = root.querySelector<HTMLButtonElement>('#admin-mobile-close-btn');

    const closeMobileMenu = () => {
      adminShell?.classList.remove('admin-sidebar-mobile-expanded');
      mobileBackdrop?.classList.add('hidden');
    };

    if (localStorage.getItem('etef_admin_sidebar_collapsed') === 'true') {
      adminShell?.classList.add('admin-sidebar-collapsed');
    }
    collapseBtn?.addEventListener('click', () => {
      if (window.innerWidth < 768) {
        const expanded = adminShell?.classList.toggle('admin-sidebar-mobile-expanded');
        mobileBackdrop?.classList.toggle('hidden', !expanded);
      } else {
        const collapsed = adminShell?.classList.toggle('admin-sidebar-collapsed');
        try {
          localStorage.setItem('etef_admin_sidebar_collapsed', String(Boolean(collapsed)));
        } catch {
          // ignore
        }
      }
    });
    mobileCloseBtn?.addEventListener('click', closeMobileMenu);
    mobileBackdrop?.addEventListener('click', closeMobileMenu);

    const adminI18nMap: Record<Lang, Record<string, string>> = {
      ENG: {
        group_overview: 'Overview',
        group_content: 'Public Pages & Content',
        group_management: 'Operations',
        group_settings: 'Settings & Account',
        nav_dashboard: 'Dashboard',
        nav_home_manager: 'Home Page Manager',
        nav_heroes: 'Page Hero Covers',
        nav_board: 'About & Board Members',
        nav_vacancies: 'Job Vacancies',
        nav_news: 'News & Bulletins',
        nav_media: 'Documents & Gallery',
        nav_partners: 'Partners & Sponsors',
        nav_services: 'Services',
        nav_faqs: 'FAQs',
        nav_memberships: 'Memberships',
        nav_inquiries: 'Contact Inquiries',
        nav_audit: 'Activity Logs',
        nav_contact: 'Branding & Contacts',
        nav_profile: 'Profile & Security',
        view_public: 'View Public Website',
        notif_title: 'Notifications',
        sign_out: 'Sign Out',
        live_site: 'Live Site',
      },
      'አማ': {
        group_overview: 'አጠቃላይ እይታ',
        group_content: 'የህዝብ ገጾች እና ይዘት',
        group_management: 'አስተዳደር',
        group_settings: 'ቅንብሮች እና መለያ',
        nav_dashboard: 'ዳሽቦርድ',
        nav_home_manager: 'የመነሻ ገጽ አስተዳዳሪ',
        nav_heroes: 'የገጽ ሽፋኖች',
        nav_board: 'ስለ እኛ እና የቦርድ አባላት',
        nav_vacancies: 'ክፍት የሥራ ቦታዎች',
        nav_news: 'ዜናዎች እና መግለጫዎች',
        nav_media: 'ሰነዶች እና ማዕከለ-ስዕላት',
        nav_partners: 'አጋሮች እና ስፖንሰሮች',
        nav_services: 'አገልግሎቶች',
        nav_faqs: 'ተደጋጋሚ ጥያቄዎች',
        nav_memberships: 'አባልነቶች',
        nav_inquiries: 'የመገኛ መልዕክቶች',
        nav_audit: 'የእንቅስቃሴ መዝገብ',
        nav_contact: 'አድራሻ እና ብራንዲንግ',
        nav_profile: 'መገለጫ እና ደህንነት',
        view_public: 'ዋናውን ድረ-ገጽ ይመልከቱ',
        notif_title: 'ማሳወቂያዎች',
        sign_out: 'ውጣ',
        live_site: 'ድረ-ገጹን ይመልከቱ',
      },
    };

    const applyAdminLanguage = (lang: Lang) => {
      const dict = adminI18nMap[lang] || adminI18nMap.ENG;
      root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (key && dict[key]) el.textContent = dict[key];
      });
      void translateElementTree(root, lang);
    };

    const langSelect = root.querySelector<HTMLSelectElement>('#admin-lang-select');
    if (langSelect) {
      langSelect.value = getCurrentLang();
      applyAdminLanguage(getCurrentLang());
      langSelect.addEventListener('change', () => {
        const nextLang: Lang = langSelect.value === 'አማ' ? 'አማ' : 'ENG';
        setCurrentLang(nextLang);
        applyAdminLanguage(nextLang);
        switchCategory(activeCategory);
        showToast(nextLang === 'አማ' ? 'ቋንቋ ወደ አማርኛ ተቀይሯል' : 'Language switched to English');
      });
    }

    const notifBtn = root.querySelector<HTMLButtonElement>('#admin-notif-btn');
    const notifDropdown = root.querySelector<HTMLElement>('#admin-notif-dropdown');
    const notifList = root.querySelector<HTMLElement>('#admin-notif-list');
    const notifBadge = root.querySelector<HTMLElement>('#admin-notif-badge');
    const profileBtn = root.querySelector<HTMLButtonElement>('#admin-profile-btn');
    const profileDropdown = root.querySelector<HTMLElement>('#admin-profile-dropdown');

    const renderNotifications = () => {
      const logs = adminStore.getLogs().slice(0, 6);
      const readCount = Number(localStorage.getItem('etef_admin_notif_read_count') || '0');
      const unreadLogs = Math.max(0, logs.length - readCount);
      const unreadServer = cachedAdminNotifs.filter((n) => !n.is_read).length;
      const unread = unreadServer + unreadLogs;
      if (notifBadge) {
        notifBadge.textContent = String(unread);
        notifBadge.classList.toggle('hidden', unread === 0);
      }
      if (notifList) {
        const isAmUi = getCurrentLang() === 'አማ';
        const serverHtml = cachedAdminNotifs
          .slice(0, 8)
          .map(
            (n) => `
          <button type="button" data-admin-notif-id="${escapeHtml(n.id)}" data-admin-app-id="${escapeHtml(n.application_id || '')}" class="w-full text-left px-3.5 py-2.5 hover:bg-blue-50/70 transition-colors cursor-pointer bg-white border-0 block">
            <div class="flex items-center justify-between gap-2 mb-0.5">
              <span class="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase ${n.is_read ? 'text-slate-500' : 'text-[#00158a]'}">
                <span class="w-1.5 h-1.5 rounded-full ${n.is_read ? 'bg-slate-300' : 'bg-rose-600'}"></span>
                ${escapeHtml(isAmUi ? (n.title_am || n.title_en) : n.title_en)}
              </span>
              <span class="text-[10px] text-slate-400 shrink-0">${n.created_at ? escapeHtml(new Date(n.created_at).toLocaleDateString()) : ''}</span>
            </div>
            <p class="text-xs text-slate-700 leading-snug">${escapeHtml(isAmUi ? (n.message_am || n.message_en) : n.message_en)}</p>
          </button>`
          )
          .join('');

        const logsHtml = logs
          .map(
            (l) => `
          <div class="px-3.5 py-2.5 hover:bg-slate-50 transition-colors">
            <div class="flex items-center justify-between gap-2 mb-0.5">
              <span class="text-[10px] font-bold uppercase text-[#00158a]">${escapeHtml(l.category)}</span>
              <span class="text-[10px] text-slate-400">${escapeHtml(l.timestamp)}</span>
            </div>
            <p class="text-xs text-slate-700 leading-snug">${escapeHtml(l.target)}</p>
          </div>`
          )
          .join('');

        notifList.innerHTML = (serverHtml || logsHtml)
          ? `${serverHtml}${logsHtml}`
          : '<div class="px-3.5 py-4 text-center text-xs text-slate-400">No recent notifications</div>';

        notifList.querySelectorAll<HTMLButtonElement>('[data-admin-notif-id]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const nid = btn.dataset.adminNotifId || '';
            const appIdTarget = btn.dataset.adminAppId || '';
            const targetObj = cachedAdminNotifs.find((x) => String(x.id) === nid);
            if (targetObj) targetObj.is_read = true;
            void api('/admin/notifications/read', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
              body: JSON.stringify({ id: nid }),
            }).catch(() => {});
            notifDropdown?.classList.add('hidden');
            renderNotifications();
            state.membershipTab = 'applications';
            switchCategory('memberships', { appId: appIdTarget || null });
          });
        });
      }
    };

    const refreshAdminNotifications = () => {
      void api('/admin/notifications')
        .then((res) => {
          if (Array.isArray(res?.items)) {
            cachedAdminNotifs = res.items;
            renderNotifications();
          }
        })
        .catch(() => {});
    };

    notifBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      profileDropdown?.classList.add('hidden');
      renderNotifications();
      refreshAdminNotifications();
      notifDropdown?.classList.toggle('hidden');
    });

    root.querySelector('#admin-notif-mark-read')?.addEventListener('click', () => {
      const count = adminStore.getLogs().slice(0, 6).length;
      try {
        localStorage.setItem('etef_admin_notif_read_count', String(count));
      } catch {
        // ignore
      }
      cachedAdminNotifs = cachedAdminNotifs.map((n) => ({ ...n, is_read: true }));
      void api('/admin/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify({}),
      }).catch(() => {});
      renderNotifications();
      showToast('Notifications marked as read');
    });

    profileBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown?.classList.add('hidden');
      profileDropdown?.classList.toggle('hidden');
    });

    root.querySelector('#admin-open-profile-btn')?.addEventListener('click', () => {
      profileDropdown?.classList.add('hidden');
      switchCategory('profile');
    });
    root.querySelector('#admin-open-branding-btn')?.addEventListener('click', () => {
      profileDropdown?.classList.add('hidden');
      switchCategory('contact');
    });
    notifDropdown?.querySelector('[data-goto="audit"]')?.addEventListener('click', () => {
      notifDropdown?.classList.add('hidden');
      switchCategory('audit');
    });

    document.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (!t.closest('#admin-notif-btn') && !t.closest('#admin-notif-dropdown')) {
        notifDropdown?.classList.add('hidden');
      }
      if (!t.closest('#admin-profile-btn') && !t.closest('#admin-profile-dropdown')) {
        profileDropdown?.classList.add('hidden');
      }
    });

    // Category Switching Router (Instant SWR + Browser Back/Forward Sync)
    const switchCategory = (cat: string, opts?: { pushHistory?: boolean; appId?: string | null }) => {
      const reqSeq = ++navSeq;
      activeCategory = cat;
      selectedApplicationId = opts?.appId ?? null;
      closeMobileMenu();
      notifDropdown?.classList.add('hidden');
      profileDropdown?.classList.add('hidden');

      if (opts?.pushHistory !== false) {
        const params = new URLSearchParams(window.location.search);
        params.set('tab', cat);
        if (selectedApplicationId) {
          params.set('app', selectedApplicationId);
        } else {
          params.delete('app');
        }
        const nextUrl = `/admin?${params.toString()}`;
        if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
          window.history.pushState({ tab: cat, app: selectedApplicationId }, '', nextUrl);
        }
      }

      window.scrollTo({ top: 0, behavior: 'auto' });

      root.querySelectorAll<HTMLButtonElement>('.cat-nav-btn').forEach((btn) => {
        const isMatch = btn.dataset.cat === cat;
        if (isMatch) {
          btn.classList.remove('text-slate-600', 'hover:text-slate-900', 'hover:bg-slate-100', 'font-medium');
          btn.classList.add('active', 'bg-[#00158a]', 'text-white', 'font-semibold');
        } else {
          btn.classList.remove('active', 'bg-[#00158a]', 'text-white', 'font-semibold');
          btn.classList.add('text-slate-600', 'hover:text-slate-900', 'hover:bg-slate-100', 'font-medium');
        }
      });

      if (cat === 'dashboard') void renderDashboard(reqSeq);
      else if (cat === 'home-manager')
        renderHomeManagerView({
          workspace,
          topBarTitle,
          showToast,
          updateNavBadges,
          onGoToHeroes: () => switchCategory('heroes'),
          onGoToNews: () => switchCategory('news'),
        });
      else if (cat === 'heroes') renderHeroes();
      else if (cat === 'board') renderBoard();
      else if (cat === 'services') renderServices();
      else if (cat === 'news') renderNews();
      else if (cat === 'vacancies') renderVacancies();
      else if (cat === 'media')
        renderDocumentsAndGalleryView({
          workspace,
          topBarTitle,
          openModal,
          showToast,
          updateNavBadges,
        });
      else if (cat === 'partners') renderPartners();
      else if (cat === 'faqs') renderFaqs();
      else if (cat === 'memberships') void renderMemberships(reqSeq);
      else if (cat === 'inquiries')
        renderContactInquiriesView({
          workspace,
          topBarTitle,
          openModal,
          showToast,
          updateNavBadges,
          apiFn: api,
          getCsrf: () => csrf,
        });
      else if (cat === 'audit') void renderAudit(reqSeq);
      else if (cat === 'contact') renderContact();
      else if (cat === 'profile') renderProfile();
      else void renderDashboard(reqSeq);
    };

    const prevAdminPopCleanup = (window as any).__etefAdminPopStateCleanup as (() => void) | undefined;
    prevAdminPopCleanup?.();
    const onAdminPopState = () => {
      if (window.location.pathname.toLowerCase() !== '/admin') return;
      const sp = new URLSearchParams(window.location.search);
      const nextTab = sp.get('tab') || 'dashboard';
      const nextApp = sp.get('app');
      switchCategory(nextTab, { pushHistory: false, appId: nextApp });
    };
    window.addEventListener('popstate', onAdminPopState);
    const cleanupAdminPopState = () => window.removeEventListener('popstate', onAdminPopState);
    (window as any).__etefAdminPopStateCleanup = cleanupAdminPopState;

    // Nav click handlers
    root.querySelectorAll<HTMLButtonElement>('.cat-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.cat || 'dashboard';
        switchCategory(cat);
      });
    });

    // Global Topbar Search Handler
    const globalSearch = root.querySelector<HTMLInputElement>('#admin-global-search');
    globalSearch?.addEventListener('input', () => {
      const q = globalSearch.value;
      const subSearch = workspace.querySelector<HTMLInputElement>('input[type="text"][id$="-search"]');
      if (subSearch) {
        subSearch.value = q;
        subSearch.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    const prevAdminLeaveCleanup = (window as any).__etefAdminLeaveCleanup as (() => void) | undefined;
    prevAdminLeaveCleanup?.();

    const performAdminSessionClear = async () => {
      cleanupAdminPopState();
      try {
        await api('/auth/logout', { method: 'POST', headers: { 'X-CSRF-Token': csrf } });
      } finally {
        setAdminStoreCsrfToken(null);
      }
    };

    const cleanupAdminLeaveGuard = installAuthPageLeaveGuard({
      container: root,
      isAm: () => getCurrentLang() === 'አማ',
      portalLabel: getCurrentLang() === 'አማ' ? 'የአስተዳደር ኮንሶል (Admin Studio)' : 'ETEF Admin Console',
      isActiveRoute: () =>
        window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/'),
      performSignOut: async () => {
        await performAdminSessionClear();
        showToast(
          getCurrentLang() === 'አማ'
            ? 'ከአስተዳደር ኮንሶል በጥንቃቄ ወጥተዋል።'
            : 'Signed out of Admin Console safely.',
          'info'
        );
      },
      navigateTo: (url, newTab) => {
        if (newTab) {
          window.open(url, '_blank', 'noopener,noreferrer');
        } else {
          window.location.href = url;
        }
      },
    });
    (window as any).__etefAdminLeaveCleanup = cleanupAdminLeaveGuard;

    // Sign Out (Sidebar + Topbar) — Informed confirmation & agreement required before signing out
    const handleLogout = () => {
      profileDropdown?.classList.add('hidden');
      notifDropdown?.classList.add('hidden');
      openLeaveAuthConfirmModal({
        mode: 'signout',
        isAm: getCurrentLang() === 'አማ',
        portalLabel: getCurrentLang() === 'አማ' ? 'የአስተዳደር ኮንሶል (Admin Studio)' : 'ETEF Admin Console',
        onConfirmSignOut: async () => {
          cleanupAdminLeaveGuard();
          await performAdminSessionClear();
          showToast(
            getCurrentLang() === 'አማ'
              ? 'ከአስተዳደር ኮንሶል በጥንቃቄ ወጥተዋል።'
              : 'You have been signed out of the Admin Console.',
            'success'
          );
          showLogin();
        },
      });
    };
    root.querySelector('#cms-logout')?.addEventListener('click', handleLogout);
    root.querySelector('#cms-logout-top')?.addEventListener('click', handleLogout);

    // Initial render
    applyAdminProfileToChrome();
    renderNotifications();
    refreshAdminNotifications();
    updateNavBadges();
    switchCategory(activeCategory, { pushHistory: false, appId: selectedApplicationId });
  };

  const pathNow = window.location.pathname.toLowerCase();
  if (pathNow === '/admin/forgot-password') {
    renderForgotPasswordScreen(root, api, showLogin);
    return;
  }
  if (pathNow === '/admin/reset-password') {
    const token = new URLSearchParams(window.location.search).get('token') || '';
    renderResetPasswordScreen(root, token, api, showLogin);
    return;
  }

  try {
    const me = await api('/auth/me');
    csrf = me.csrfToken;
    setAdminStoreCsrfToken(csrf);
    try {
      await syncAdminStoreFromBackend(csrf);
    } catch (syncError) {
      console.error("Unable to hydrate the shared CMS store:", syncError);
    }
    if (me.user) {
      currentUser = {
        ...currentUser,
        ...me.user,
      };
    }
    await showStudio();
  } catch {
    showLogin();
  }
}
