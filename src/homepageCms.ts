// Homepage content is loaded from the public API; editing requires an authenticated server session.
// Use the same-origin Vite proxy locally; set an explicit API origin for separately hosted production deployments.
import {
  adminStore,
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

  const publishedServices = adminStore.getServices().filter((s) => s.status === 'Published');
  const serviceItems = publishedServices.length > 0
    ? publishedServices.map((s) => ({ title: s.title, description: s.description }))
    : fallback.services.items || [];

  const activePartners = adminStore.getPartners().filter((p) => p.status !== 'Draft');
  const partnerItems = activePartners.length > 0
    ? activePartners.map((p) => ({ title: p.name, logo: p.logo }))
    : fallback.partners.items || [];

  const publishedFaqs = adminStore.getFaqs().filter((f) => f.status === 'Published');
  const faqItems = publishedFaqs.length > 0
    ? publishedFaqs.map((f) => ({ title: f.question, description: f.answer }))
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
              We always provide the best statutory service
            </h2>
          </div>
          <div class="lg:col-span-6">
            <span class="text-xs font-bold text-[#0b63c5] uppercase tracking-wider block mb-1">
              Apex Federation Services
            </span>
            <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              ${escapeHtml(
                service.intro ||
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
                <div class="w-14 h-14 rounded-2xl bg-blue-50 text-[#0b63c5] flex items-center justify-center text-2xl mb-6 group-hover:bg-[#0b63c5] group-hover:text-white transition-all duration-300 shadow-2xs">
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
                <h3 class="font-bold text-slate-900 text-lg mb-3 group-hover:text-[#0b63c5] transition-colors">${escapeHtml(
                  item.title
                )}</h3>
                <p class="text-xs sm:text-sm leading-relaxed text-slate-600 font-normal">${escapeHtml(item.description)}</p>
              </div>
              <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <a href="/contact" class="text-xs font-bold text-[#0b63c5] hover:text-[#0952a5] inline-flex items-center gap-1.5 transition-colors">
                  <span>Inquire Service</span>
                  <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                </a>
                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ETEF Apex</span>
              </div>
              <div class="w-0 group-hover:w-full h-1 bg-[#0b63c5] transition-all duration-300 absolute bottom-0 left-0"></div>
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
            <span class="text-xs font-bold text-[#0b63c5] uppercase tracking-wider block mb-1">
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
                    .map(
                      (item) => `
                        <div class="etef-logo-item" ${index ? 'aria-hidden="true"' : ''} title="${escapeHtml(item.title)}">
                          <div class="etef-logo-thumb">
                            <img loading="lazy" src="${escapeHtml(
                              item.logo || '/favicon.png'
                            )}" alt="${escapeHtml(item.title)}" onerror="this.src='/favicon.png'"/>
                          </div>
                        </div>`
                    )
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
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-blue-50 text-[#0b63c5] border border-blue-100">
              <i class="fa-solid fa-circle-question text-[#0b63c5]"></i>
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
                <div class="w-10 h-10 rounded-xl bg-blue-50 text-[#0b63c5] flex items-center justify-center text-lg shrink-0">
                  <i class="fa-solid fa-headset"></i>
                </div>
                <div>
                  <h4 class="text-sm font-bold text-slate-900">Need direct answers?</h4>
                  <p class="text-xs text-slate-500">Contact our secretariat team directly</p>
                </div>
              </div>
              <div class="space-y-2 text-xs text-slate-600 pt-1">
                <div class="flex items-center gap-2">
                  <i class="fa-solid fa-phone text-[#0b63c5]"></i>
                  <a href="tel:+251114717787" class="hover:text-[#0b63c5] font-semibold">(+251) 011 4717787</a>
                </div>
                <div class="flex items-center gap-2">
                  <i class="fa-solid fa-envelope text-[#0b63c5]"></i>
                  <a href="mailto:ethtransfed@gmail.com" class="hover:text-[#0b63c5] font-semibold">ethtransfed@gmail.com</a>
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
              <span class="text-xs font-bold text-[#0b63c5] bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                7 Core Q&amp;A
              </span>
            </div>

            ${(faq.items || [])
              .slice(0, 7)
              .map(
                (item, idx) => `
                <details class="etef-faq-card group bg-white border border-slate-200/90 hover:border-[#0b63c5]/50 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-200" ${
                  idx === 0 ? 'open' : ''
                }>
                  <summary class="cursor-pointer font-bold text-slate-900 list-none flex items-center justify-between gap-4 select-none">
                    <div class="flex items-center gap-3.5">
                      <span class="w-8 h-8 rounded-xl bg-blue-50 text-[#0b63c5] font-mono text-xs font-extrabold flex items-center justify-center shrink-0 border border-blue-100/80 group-open:bg-[#0b63c5] group-open:text-white transition-colors">
                        ${String(idx + 1).padStart(2, '0')}
                      </span>
                      <span class="text-sm sm:text-base text-slate-900 group-open:text-[#0b63c5] transition-colors">
                        ${escapeHtml(item.title)}
                      </span>
                    </div>
                    <span class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-[#0b63c5] flex items-center justify-center shrink-0 transition-transform duration-300 group-open:rotate-180">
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

function initImageUploaders(container: HTMLElement) {
  container.querySelectorAll<HTMLElement>('.image-upload-component').forEach((comp) => {
    const fileInput = comp.querySelector<HTMLInputElement>('.image-file-control');
    const hiddenInput = comp.querySelector<HTMLInputElement>('.image-hidden-input');
    const previewState = comp.querySelector<HTMLElement>('.image-preview-state');
    const emptyState = comp.querySelector<HTMLElement>('.image-empty-state');
    const previewThumb = comp.querySelector<HTMLImageElement>('.image-preview-thumb');
    const fileLabel = comp.querySelector<HTMLElement>('.image-file-label');
    const clearBtn = comp.querySelector<HTMLButtonElement>('.image-clear-btn');
    const presetPicker = comp.querySelector<HTMLSelectElement>('.image-preset-picker');

    if (!fileInput || !hiddenInput || !previewState || !emptyState || !previewThumb) return;

    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (file) {
        if (file.size > 8 * 1024 * 1024) {
          alert('Image file is too large (max 8MB).');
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
      }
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
<section class="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900">
  <div class="w-full max-w-sm bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
    <form id="cms-login-form">
      <div class="text-center mb-6">
        <img src="/favicon.png" alt="ETEF Logo" class="w-14 h-14 mx-auto mb-3 object-contain" />
        <h1 class="text-xl font-bold text-slate-900 tracking-tight">ETEF Admin</h1>
        <p class="text-slate-500 text-xs mt-1">Sign in to manage website content</p>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Email</label>
          <input name="email" type="email" required autocomplete="username" value="admin@etef.com" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 transition-all font-medium" />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Password</label>
          <input name="password" type="password" required autocomplete="current-password" placeholder="Admin@12345678" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 transition-all" />
        </div>
      </div>

      <div id="cms-login-error" class="text-slate-800 text-xs font-semibold mt-3 min-h-[1.25rem] text-center" role="alert"></div>

      <button id="cms-login-btn" type="submit" class="w-full mt-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl py-2.5 font-semibold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer">
        <span class="btn-text">Sign In</span>
        <span class="btn-spinner hidden"><i class="fa-solid fa-circle-notch fa-spin"></i> Signing in...</span>
      </button>

      <div class="mt-6 pt-4 border-t border-slate-200 text-center">
        <a href="/" class="text-xs text-slate-500 hover:text-primary-600 transition-colors">
          Return to website
        </a>
      </div>
    </form>
  </div>
</section>
`;

// ============================================================================
// MODERN ADMIN PANEL LAYOUT (Sidebar + Content Workspace)
// ============================================================================

export const adminCmsMarkup = `
<div id="etef-admin-console" class="flex h-screen w-full bg-slate-50 overflow-hidden font-sans text-slate-800">
  
  <!-- Mobile Sidebar Backdrop (Responsive Overlay) -->
  <div id="admin-mobile-backdrop" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 hidden md:hidden transition-opacity"></div>

  <!-- Left Sidebar Navigation (Unified, Grouped, Clean Corporate White & Royal Blue) -->
  <aside id="admin-sidebar" class="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 h-screen z-50 fixed md:static inset-y-0 left-0 -translate-x-full md:translate-x-0 transition-transform duration-200 ease-in-out shadow-xl md:shadow-none select-none">
    
    <!-- Sidebar Brand Header -->
    <div class="admin-brand-header h-16 flex items-center justify-between px-5 border-b border-slate-200 shrink-0">
      <a href="/admin" class="flex items-center gap-3 min-w-0">
        <img id="admin-header-logo" src="/favicon.png" alt="ETEF Logo" class="h-9 w-9 object-contain rounded-[3px] border border-slate-200 p-0.5 shrink-0" />
        <div class="admin-brand-text min-w-0">
          <div class="font-bold text-slate-900 text-sm tracking-tight leading-none truncate">ETEF Admin</div>
          <span class="text-[11px] text-slate-500 font-medium block mt-1 truncate">Management Studio</span>
        </div>
      </a>
      <button id="admin-mobile-close-btn" class="md:hidden text-slate-400 hover:text-slate-700 p-1.5 rounded-[3px] hover:bg-slate-100 transition-colors" aria-label="Close menu">
        <i class="fa-solid fa-xmark text-base"></i>
      </button>
    </div>

    <!-- Grouped Sidebar Navigation Menu -->
    <div class="flex-grow overflow-y-auto px-3 py-4 space-y-5" id="admin-category-nav">
      
      <!-- Group 1: OVERVIEW -->
      <div>
        <span class="admin-nav-group-title px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5" data-i18n="group_overview">Overview</span>
        <nav class="space-y-0.5 text-xs font-semibold">
          <button data-cat="dashboard" title="Dashboard" class="cat-nav-btn active w-full flex items-center justify-between px-3.5 py-2.5 rounded-[3px] bg-[#0b63c5] text-white shadow-xs transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-chart-pie w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_dashboard">Dashboard</span>
            </span>
          </button>
        </nav>
      </div>

      <!-- Group 2: CONTENT & MEDIA -->
      <div>
        <span class="admin-nav-group-title px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5" data-i18n="group_content">Content &amp; Media</span>
        <nav class="space-y-0.5 text-xs font-medium">
          <button data-cat="heroes" title="Page Heroes" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-image w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_heroes">Page Heroes</span>
            </span>
            <span id="nav-count-heroes" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-600">10</span>
          </button>

          <button data-cat="board" title="Board Members" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-users w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_board">Board Members</span>
            </span>
            <span id="nav-count-board" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-600">13</span>
          </button>

          <button data-cat="vacancies" title="Job Vacancies" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-briefcase w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_vacancies">Job Vacancies</span>
            </span>
            <span id="nav-count-vacancies" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-600">4</span>
          </button>

          <button data-cat="news" title="News & Bulletins" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-newspaper w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_news">News &amp; Bulletins</span>
            </span>
            <span id="nav-count-news" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-600">4</span>
          </button>

          <button data-cat="partners" title="Partners & Sponsors" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-handshake w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_partners">Partners &amp; Sponsors</span>
            </span>
            <span id="nav-count-partners" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-600">4</span>
          </button>

          <button data-cat="services" title="Services" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-layer-group w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_services">Services</span>
            </span>
          </button>

          <button data-cat="faqs" title="FAQs" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-circle-question w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_faqs">FAQs</span>
            </span>
          </button>
        </nav>
      </div>

      <!-- Group 3: MANAGEMENT -->
      <div>
        <span class="admin-nav-group-title px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5" data-i18n="group_management">Management</span>
        <nav class="space-y-0.5 text-xs font-medium">
          <button data-cat="memberships" title="Memberships" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-id-card w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_memberships">Memberships</span>
            </span>
            <span id="nav-count-members" class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-600">342</span>
          </button>

          <button data-cat="audit" title="Activity Logs" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-clock-rotate-left w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_audit">Activity Logs</span>
            </span>
            <span class="admin-nav-badge px-1.5 py-0.5 text-[10px] font-bold rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Live</span>
          </button>
        </nav>
      </div>

      <!-- Group 4: SETTINGS -->
      <div>
        <span class="admin-nav-group-title px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5" data-i18n="group_settings">Settings</span>
        <nav class="space-y-0.5 text-xs font-medium">
          <button data-cat="contact" title="Branding & Contacts" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-sliders w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_contact">Branding &amp; Contacts</span>
            </span>
          </button>

          <button data-cat="profile" title="Profile Settings" class="cat-nav-btn w-full flex items-center justify-between px-3 py-2 rounded-[3px] text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left">
            <span class="flex items-center gap-2.5">
              <i class="fa-solid fa-user-gear w-4 text-center text-xs shrink-0"></i>
              <span class="admin-nav-label" data-i18n="nav_profile">Profile Settings</span>
            </span>
          </button>
        </nav>
      </div>

    </div>

    <!-- User / Session Footer -->
    <div class="p-3.5 border-t border-slate-200 bg-slate-50/80 shrink-0 space-y-2">
      <div class="admin-footer-row flex items-center justify-between px-1">
        <div class="flex items-center gap-2.5 min-w-0">
          <div id="admin-sidebar-avatar" class="w-8 h-8 rounded-full bg-[#0b63c5] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
            AD
          </div>
          <div class="admin-footer-meta min-w-0">
            <div id="admin-sidebar-email" class="font-bold text-xs text-slate-900 truncate">admin@etef.com</div>
            <div id="admin-sidebar-role" class="text-[10px] text-slate-500 truncate">Administrator</div>
          </div>
        </div>
        <button id="cms-logout" class="admin-footer-meta text-xs text-slate-400 hover:text-slate-700 p-1.5 rounded-[3px] hover:bg-slate-200 transition-colors cursor-pointer" title="Sign Out">
          <i class="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>
      <a href="/" target="_blank" rel="noopener noreferrer" title="View Public Website" class="admin-footer-row flex items-center justify-between w-full px-3 py-1.5 rounded-[3px] text-slate-600 hover:text-[#0b63c5] hover:bg-white text-[11px] font-semibold transition-colors border border-transparent hover:border-slate-200">
        <span class="flex items-center gap-1.5">
          <i class="fa-solid fa-globe text-[11px] shrink-0"></i>
          <span class="admin-footer-meta" data-i18n="view_public">View Public Website</span>
        </span>
        <i class="admin-footer-meta fa-solid fa-chevron-right text-[9px] text-slate-400"></i>
      </a>
    </div>
  </aside>

  <!-- Right Main Workspace -->
  <div class="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
    
    <!-- Top Bar (Collapsible Sidebar Toggle, Search, Language, Notifications, Profile, Live Site) -->
    <header class="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 sticky top-0 z-30">
      <div class="flex items-center gap-2.5 min-w-0">
        <button id="admin-mobile-toggle-btn" class="md:hidden text-slate-600 hover:text-slate-900 p-2 rounded-[3px] hover:bg-slate-100 transition-colors cursor-pointer" aria-label="Open navigation">
          <i class="fa-solid fa-bars text-lg"></i>
        </button>
        <button id="admin-sidebar-collapse-btn" type="button" class="hidden md:inline-flex items-center justify-center w-8 h-8 rounded-[3px] border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-[#0b63c5] transition-colors cursor-pointer" title="Collapse / Expand Sidebar" aria-label="Collapse / Expand Sidebar">
          <i class="fa-solid fa-bars-staggered text-xs"></i>
        </button>
        <h2 id="top-bar-title" class="font-bold text-slate-900 text-sm sm:text-base truncate">Admin Overview</h2>
      </div>

      <div class="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <!-- Search -->
        <div class="relative hidden lg:block w-56 xl:w-64">
          <input type="text" id="admin-global-search" placeholder="Search pages, vacancies, news..." class="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-[3px] focus:ring-2 focus:ring-[#0b63c5] outline-none bg-slate-50 text-slate-900" />
          <i class="fa-solid fa-magnifying-glass absolute left-2.5 top-2 text-slate-400 text-xs"></i>
        </div>

        <!-- Language Selection -->
        <div class="relative">
          <select id="admin-lang-select" aria-label="Admin Language" class="pl-2.5 pr-6 py-1.5 text-xs font-bold border border-slate-200 rounded-[3px] bg-white hover:border-[#0b63c5] text-slate-700 cursor-pointer outline-none">
            <option value="ENG">ENG</option>
            <option value="አማ">አማ</option>
          </select>
        </div>

        <!-- Notifications Bell & Dropdown -->
        <div class="relative">
          <button id="admin-notif-btn" type="button" class="relative w-8 h-8 rounded-[3px] border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#0b63c5] flex items-center justify-center transition-colors cursor-pointer" aria-label="Notifications" title="Notifications">
            <i class="fa-regular fa-bell text-xs"></i>
            <span id="admin-notif-badge" class="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">0</span>
          </button>
          <div id="admin-notif-dropdown" class="hidden absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-slate-200 rounded-[3px] shadow-xl z-50 overflow-hidden">
            <div class="px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span class="text-xs font-bold text-slate-900" data-i18n="notif_title">Notifications</span>
              <button id="admin-notif-mark-read" type="button" class="text-[10px] font-bold text-[#0b63c5] hover:underline cursor-pointer bg-transparent border-0 p-0">Mark all read</button>
            </div>
            <div id="admin-notif-list" class="max-h-64 overflow-y-auto divide-y divide-slate-100"></div>
            <div class="px-3.5 py-2 border-t border-slate-100 bg-slate-50 text-center">
              <button type="button" data-goto="audit" class="text-[11px] font-bold text-[#0b63c5] hover:underline cursor-pointer bg-transparent border-0 p-0">View All Activity Logs</button>
            </div>
          </div>
        </div>

        <!-- Profile Settings Dropdown -->
        <div class="relative">
          <button id="admin-profile-btn" type="button" class="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-[3px] border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer" title="Profile & Settings">
            <span id="admin-topbar-avatar" class="w-6 h-6 rounded-full bg-[#0b63c5] text-white text-[10px] font-bold flex items-center justify-center shrink-0">AD</span>
            <span id="admin-topbar-name" class="hidden sm:inline text-xs font-bold text-slate-800 max-w-[100px] truncate">Admin</span>
            <i class="fa-solid fa-chevron-down text-[9px] text-slate-400"></i>
          </button>
          <div id="admin-profile-dropdown" class="hidden absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-[3px] shadow-xl z-50 overflow-hidden">
            <div class="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50">
              <div id="admin-dropdown-name" class="text-xs font-bold text-slate-900 truncate">ETEF Administrator</div>
              <div id="admin-dropdown-email" class="text-[10px] text-slate-500 truncate">admin@etef.com</div>
            </div>
            <div class="p-1.5 space-y-0.5">
              <button type="button" id="admin-open-profile-btn" class="w-full flex items-center gap-2 px-2.5 py-2 rounded-[3px] text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#0b63c5] transition-colors cursor-pointer text-left">
                <i class="fa-solid fa-user-gear w-4 text-center text-[11px]"></i>
                <span data-i18n="nav_profile">Profile Settings</span>
              </button>
              <button type="button" id="admin-open-branding-btn" class="w-full flex items-center gap-2 px-2.5 py-2 rounded-[3px] text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#0b63c5] transition-colors cursor-pointer text-left">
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

        <a href="/" target="_blank" rel="noopener noreferrer" class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] border border-slate-300 hover:border-[#0b63c5] text-slate-700 hover:text-[#0b63c5] text-xs font-bold transition-colors bg-white shadow-2xs">
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
          <span data-i18n="live_site">Live Site</span>
        </a>
      </div>
    </header>

    <!-- Workspace Content (Smooth Scrollable) -->
    <main id="admin-main-scroll" class="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto overflow-y-auto scroll-smooth">
      <div id="admin-workspace-content">
        <div class="space-y-6">
          
          <!-- Welcome Banner (Matching Screenshot 1) -->
          <div class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
            <div class="max-w-2xl relative z-10">
              <div class="flex items-center gap-2 mb-1.5">
                <span class="w-2 h-2 rounded-full bg-[#0b63c5] animate-pulse"></span>
                <span class="text-xs font-bold uppercase tracking-wider text-[#0b63c5]">ETEF Secretariat</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Welcome to the Administration Console
              </h1>
              <p class="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Easily manage website cover photos, board leadership, job postings, bulletins, and registered members.
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
              <button id="quick-edit-covers-btn" class="px-5 py-2.5 rounded-xl bg-[#0b63c5] hover:bg-[#0952a5] text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5">
                <i class="fa-solid fa-image text-xs"></i>
                <span>Edit Covers</span>
              </button>
              <button id="quick-add-news-btn" class="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs">
                <i class="fa-solid fa-plus text-xs"></i>
                <span>+ New Article</span>
              </button>
            </div>
          </div>

          <!-- KPI Metric Cards (Matching Screenshot 1) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#0b63c5] transition-all cursor-pointer group" data-goto="memberships">
              <div class="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span>Total Members</span>
                <span class="text-[10px] font-semibold text-slate-400">17 Associations</span>
              </div>
              <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight" id="kpi-total-members">342</div>
              <div class="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#0b63c5]">
                <span>Review Applications</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>

            <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#0b63c5] transition-all cursor-pointer group" data-goto="heroes">
              <div class="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span>Page Heroes</span>
                <span class="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">All Active</span>
              </div>
              <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight" id="kpi-page-heroes">7</div>
              <div class="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#0b63c5]">
                <span>Edit Covers</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>

            <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#0b63c5] transition-all cursor-pointer group" data-goto="board">
              <div class="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span>Board Members</span>
                <span class="text-[10px] font-semibold text-slate-400">Directory</span>
              </div>
              <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight" id="kpi-board-members">13</div>
              <div class="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#0b63c5]">
                <span>Manage Board</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>

            <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#0b63c5] transition-all cursor-pointer group" data-goto="vacancies">
              <div class="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span>Active Vacancies</span>
                <span class="text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">Recruiting</span>
              </div>
              <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight" id="kpi-active-vacancies">4</div>
              <div class="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#0b63c5]">
                <span>Manage Jobs</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>
          </div>

          <!-- Quick Actions Strip (Matching Screenshot 1) -->
          <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
            <div class="flex items-center justify-between mb-3.5">
              <div class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Manage Public Pages</div>
              <span class="text-[11px] text-slate-500">Click any page to edit its content or cover</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="heroes" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-house text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Home Page</strong><span class="text-[10px] text-slate-500">10s Hero, Promotions &amp; Video</span></span>
                </button>
                <a href="/" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="board" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-users text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">About &amp; Directors</strong><span class="text-[10px] text-slate-500">Board Members &amp; Bios</span></span>
                </button>
                <a href="/about" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="services" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-layer-group text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Services Page</strong><span class="text-[10px] text-slate-500">Core Services &amp; Pillars</span></span>
                </button>
                <a href="/services" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="news" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-newspaper text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">News &amp; Media</strong><span class="text-[10px] text-slate-500">Articles &amp; Bulletins</span></span>
                </button>
                <a href="/news" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="vacancies" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-briefcase text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Job Vacancies</strong><span class="text-[10px] text-slate-500">Open Positions &amp; Careers</span></span>
                </button>
                <a href="/vacancies" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="partners" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-handshake text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Partners &amp; Sponsors</strong><span class="text-[10px] text-slate-500">Institutional Alliances</span></span>
                </button>
                <a href="/partners" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="faqs" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-circle-question text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">FAQ Page</strong><span class="text-[10px] text-slate-500">Questions &amp; Answers</span></span>
                </button>
                <a href="/faq" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="heroes" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-images text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Documents &amp; Gallery</strong><span class="text-[10px] text-slate-500">All Page Hero Covers</span></span>
                </button>
                <a href="/documents" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="contact" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-address-book text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Contact &amp; Branding</strong><span class="text-[10px] text-slate-500">Phone, Email, Address, Logo</span></span>
                </button>
                <a href="/contact" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
            </div>
          </div>

          <!-- Recent Actions (Matching Screenshot 1) -->
          <div class="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-clock-rotate-left text-slate-400 text-xs"></i>
                <h3 class="font-bold text-slate-900 text-sm">Recent Actions</h3>
              </div>
              <button data-goto="audit" class="text-xs font-bold text-[#0b63c5] hover:underline cursor-pointer">
                View All
              </button>
            </div>
            <div class="divide-y divide-slate-100" id="admin-recent-actions-list">
              <div class="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-50/60 transition-colors">
                <div class="flex items-center gap-2.5">
                  <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700 border border-slate-200 font-mono">STATUS_CHANGE</span>
                  <span class="font-bold text-slate-900">FAQs:</span>
                  <span class="text-slate-600 line-clamp-1">FAQ 'qsa' set to Published</span>
                </div>
                <span class="text-slate-400 font-mono text-[11px] shrink-0">Live</span>
              </div>
              <div class="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-50/60 transition-colors">
                <div class="flex items-center gap-2.5">
                  <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700 border border-slate-200 font-mono">UPDATE</span>
                  <span class="font-bold text-slate-900">Board:</span>
                  <span class="text-slate-600 line-clamp-1">11 Board Photos Standardized (4:5 Uniform Executive Cover)</span>
                </div>
                <span class="text-slate-400 font-mono text-[11px] shrink-0">Live</span>
              </div>
              <div class="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-50/60 transition-colors">
                <div class="flex items-center gap-2.5">
                  <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700 border border-slate-200 font-mono">CREATE</span>
                  <span class="font-bold text-slate-900">Board:</span>
                  <span class="text-slate-600 line-clamp-1">Ato Tadesse Ejegu & Ato Abeba Kassa State Placeholders Added</span>
                </div>
                <span class="text-slate-400 font-mono text-[11px] shrink-0">Live</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>

  </div>

  <!-- Universal Modal Container -->
  <div id="admin-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
    <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden my-6">
      
      <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
        <h3 id="admin-modal-title" class="font-bold text-slate-900 text-base">Edit Item</h3>
        <button id="admin-modal-close" class="text-slate-400 hover:text-slate-700 w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors">
          <i class="fa-solid fa-xmark text-sm"></i>
        </button>
      </div>

      <form id="admin-modal-form" class="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
        <div id="admin-modal-fields" class="space-y-4"></div>

        <div id="admin-modal-error" class="text-slate-900 text-xs font-semibold min-h-[1rem]"></div>

        <div class="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button type="button" id="admin-modal-cancel" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-xs cursor-pointer transition-colors">
            Cancel
          </button>
          <button type="submit" id="admin-modal-submit" class="px-5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs cursor-pointer shadow-xs transition-colors flex items-center gap-1.5">
            <span>Save Changes</span>
          </button>
        </div>
      </form>

    </div>
  </div>

  <!-- Dedicated Full Document Viewer Modal (ቅጽ.doc) -->
  <div id="admin-doc-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
    <div class="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden my-6">
      <div class="px-6 py-4 bg-[#0b63c5] text-white flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <i class="fa-solid fa-file-shield text-lg text-blue-200"></i>
          <div>
            <h3 id="admin-doc-modal-title" class="font-extrabold text-sm sm:text-base text-white">Membership Registration Document (ቅጽ.doc)</h3>
            <span id="admin-doc-modal-sub" class="text-[11px] text-blue-100 font-mono">Reference: ETEF-2026</span>
          </div>
        </div>
        <button id="admin-doc-modal-close" class="text-white/80 hover:text-white w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors">
          <i class="fa-solid fa-xmark text-base"></i>
        </button>
      </div>
      <div id="admin-doc-modal-body" class="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto text-slate-800 text-xs"></div>
      <div id="admin-doc-modal-actions" class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3"></div>
    </div>
  </div>

  <!-- Toast Floating Notification -->
  <div id="admin-toast" class="fixed bottom-5 right-5 z-50 hidden items-center gap-2 px-4 py-3 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-lg border border-slate-800 transition-all">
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

  const showToast = (msg: string) => {
    const toast = root.querySelector<HTMLElement>('#admin-toast');
    const toastMsg = root.querySelector<HTMLElement>('#admin-toast-msg');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = msg;
    toast.classList.remove('hidden');
    toast.classList.add('flex');

    setTimeout(() => {
      toast.classList.add('hidden');
      toast.classList.remove('flex');
    }, 2800);
  };

  const showLogin = () => {
    root.innerHTML = loginMarkup;
    root.querySelector<HTMLFormElement>('#cms-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.currentTarget as HTMLFormElement;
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
        onAuth();
        await showStudio();
      } catch (err) {
        if (error) error.textContent = (err as Error).message;
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnText) btnText.classList.remove('hidden');
        if (btnSpinner) btnSpinner.classList.add('hidden');
      }
    });
  };

  const showStudio = async () => {
    root.innerHTML = adminCmsMarkup;

    let activeCategory = 'dashboard';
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

    const closeDocModal = () => {
      if (docModal) {
        docModal.classList.add('hidden');
        docModal.classList.remove('flex');
      }
    };

    root.querySelector('#admin-doc-modal-close')?.addEventListener('click', closeDocModal);
    docModal?.addEventListener('click', (e) => {
      if (e.target === docModal) closeDocModal();
    });

    let onModalSubmit: ((fd: FormData) => Promise<void>) | null = null;

    const closeModal = () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      if (modalError) modalError.textContent = '';
      onModalSubmit = null;
    };

    const openModal = (title: string, fieldsHtml: string, onSubmit: (fd: FormData) => Promise<void>) => {
      modalTitle.textContent = title;
      modalFields.innerHTML = fieldsHtml;
      modalForm.reset();
      initImageUploaders(modalFields);
      if (modalError) modalError.textContent = '';
      onModalSubmit = onSubmit;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    };

    root.querySelector('#admin-modal-close')?.addEventListener('click', closeModal);
    root.querySelector('#admin-modal-cancel')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    modalForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!onModalSubmit) return;
      const submitBtn = root.querySelector<HTMLButtonElement>('#admin-modal-submit')!;
      const origText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin text-xs"></i> Saving...';
      try {
        await onModalSubmit(new FormData(modalForm));
        closeModal();
      } catch (err) {
        if (modalError) modalError.textContent = (err as Error).message;
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origText;
      }
    });

    const updateNavBadges = () => {
      const hrCount = root.querySelector('#nav-count-heroes');
      if (hrCount) hrCount.textContent = String(adminStore.getHeroes().length || 7);

      const svCount = root.querySelector('#nav-count-services');
      if (svCount) svCount.textContent = String(adminStore.getServices().length);

      const nwCount = root.querySelector('#nav-count-news');
      if (nwCount) nwCount.textContent = String(adminStore.getNews().length);

      const vcCount = root.querySelector('#nav-count-vacancies');
      if (vcCount) vcCount.textContent = String(adminStore.getVacancies().length);

      const ptCount = root.querySelector('#nav-count-partners');
      if (ptCount) ptCount.textContent = String(adminStore.getPartners().length);

      const fqCount = root.querySelector('#nav-count-faqs');
      if (fqCount) fqCount.textContent = String(adminStore.getFaqs().length);

      const mbCount = root.querySelector('#nav-count-members');
      if (mbCount) mbCount.textContent = String(adminStore.getMembers().length);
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
    // TAB: DASHBOARD (Unified, Human-Centered, Matching Screenshot 1)
    // ------------------------------------------------------------------------
    const renderDashboard = async () => {
      topBarTitle.textContent = 'Admin Overview';
      const services = adminStore.getServices();
      const news = adminStore.getNews();
      const vacancies = adminStore.getVacancies();
      const partners = adminStore.getPartners();
      const heroes = adminStore.getHeroes();
      const logs = adminStore.getLogs();

      let appCount = 0;
      try {
        const appRes = await api('/admin/applications');
        appCount = (appRes.items || []).length;
      } catch (e) {}

      const publishedServices = services.filter((s) => s.status === 'Published').length;
      const activeVacancies = vacancies.filter((v) => v.status === 'Active').length;

      workspace.innerHTML = `
        <div class="space-y-6">
          
          <!-- Welcome Banner (Matching Screenshot 1) -->
          <div class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
            <div class="max-w-2xl relative z-10">
              <div class="flex items-center gap-2 mb-1.5">
                <span class="w-2 h-2 rounded-full bg-[#0b63c5] animate-pulse"></span>
                <span class="text-xs font-bold uppercase tracking-wider text-[#0b63c5]">ETEF Secretariat</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Welcome to the Administration Console
              </h1>
              <p class="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Easily manage website cover photos, board leadership, job postings, bulletins, and registered members.
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
              <button id="quick-edit-covers-btn" class="px-5 py-2.5 rounded-xl bg-[#0b63c5] hover:bg-[#0952a5] text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5">
                <i class="fa-solid fa-image text-xs"></i>
                <span>Edit Covers</span>
              </button>
              <button id="quick-add-news-btn" class="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs">
                <i class="fa-solid fa-plus text-xs"></i>
                <span>+ New Article</span>
              </button>
            </div>
          </div>

          <!-- KPI Metric Cards (Matching Screenshot 1) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#0b63c5] transition-all cursor-pointer group" data-goto="memberships">
              <div class="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span>Total Members</span>
                <span class="text-[10px] font-semibold text-slate-400">17 Associations</span>
              </div>
              <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${342 + appCount}</div>
              <div class="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#0b63c5]">
                <span>Manage Directory</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>

            <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#0b63c5] transition-all cursor-pointer group" data-goto="heroes">
              <div class="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span>Page Heroes</span>
                <span class="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">All Active</span>
              </div>
              <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${heroes.length || 7}</div>
              <div class="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#0b63c5]">
                <span>Edit Covers</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>

            <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#0b63c5] transition-all cursor-pointer group" data-goto="board">
              <div class="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span>Board Members</span>
                <span class="text-[10px] font-semibold text-slate-400">Directory</span>
              </div>
              <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${adminStore.getBoard().length || 13}</div>
              <div class="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#0b63c5]">
                <span>Manage Board</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>

            <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#0b63c5] transition-all cursor-pointer group" data-goto="vacancies">
              <div class="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span>Active Vacancies</span>
                <span class="text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">Recruiting</span>
              </div>
              <div class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${activeVacancies}</div>
              <div class="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#0b63c5]">
                <span>Manage Jobs</span>
                <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
              </div>
            </div>
          </div>

          <!-- Quick Actions Strip (Matching Screenshot 1) -->
          <div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
            <div class="flex items-center justify-between mb-3.5">
              <div class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Manage Public Pages</div>
              <span class="text-[11px] text-slate-500">Click any page to edit its content or cover</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="heroes" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-house text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Home Page</strong><span class="text-[10px] text-slate-500">10s Hero, Promotions &amp; Video</span></span>
                </button>
                <a href="/" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="board" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-users text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">About &amp; Directors</strong><span class="text-[10px] text-slate-500">Board Members &amp; Bios</span></span>
                </button>
                <a href="/about" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="services" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-layer-group text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Services Page</strong><span class="text-[10px] text-slate-500">Core Services &amp; Pillars</span></span>
                </button>
                <a href="/services" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="news" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-newspaper text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">News &amp; Media</strong><span class="text-[10px] text-slate-500">Articles &amp; Bulletins</span></span>
                </button>
                <a href="/news" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="vacancies" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-briefcase text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Job Vacancies</strong><span class="text-[10px] text-slate-500">Open Positions &amp; Careers</span></span>
                </button>
                <a href="/vacancies" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="partners" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-handshake text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Partners &amp; Sponsors</strong><span class="text-[10px] text-slate-500">Institutional Alliances</span></span>
                </button>
                <a href="/partners" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="faqs" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-circle-question text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">FAQ Page</strong><span class="text-[10px] text-slate-500">Questions &amp; Answers</span></span>
                </button>
                <a href="/faq" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="heroes" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-images text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Documents &amp; Gallery</strong><span class="text-[10px] text-slate-500">All Page Hero Covers</span></span>
                </button>
                <a href="/documents" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
              <div class="p-3.5 rounded-xl border border-slate-200 hover:border-[#0b63c5] bg-slate-50/50 flex items-center justify-between gap-2 transition-all">
                <button data-goto="contact" class="flex items-center gap-2.5 text-left cursor-pointer bg-transparent border-none p-0 min-w-0">
                  <i class="fa-solid fa-address-book text-xs text-[#0b63c5] shrink-0"></i>
                  <span class="truncate"><strong class="block text-xs font-bold text-slate-900">Contact &amp; Branding</strong><span class="text-[10px] text-slate-500">Phone, Email, Address, Logo</span></span>
                </button>
                <a href="/contact" target="_blank" class="text-[10px] font-bold text-[#0b63c5] hover:underline shrink-0">View ↗</a>
              </div>
            </div>
          </div>

          <!-- Recent Activity (Matching Screenshot 1) -->
          <div class="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-clock-rotate-left text-slate-400 text-xs"></i>
                <h3 class="font-bold text-slate-900 text-sm">Recent Actions</h3>
              </div>
              <button data-goto="audit" class="text-xs font-bold text-[#0b63c5] hover:underline cursor-pointer">
                View All
              </button>
            </div>
            <div class="divide-y divide-slate-100">
              ${logs.slice(0, 6).map(l => `
                <div class="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-50/60 transition-colors">
                  <div class="flex items-center gap-2.5">
                    <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700 border border-slate-200 font-mono">${l.action}</span>
                    <span class="font-bold text-slate-900">${l.category}:</span>
                    <span class="text-slate-600 line-clamp-1">${escapeHtml(l.target)}</span>
                  </div>
                  <span class="text-slate-400 font-mono text-[11px] shrink-0">${l.timestamp}</span>
                </div>
              `).join('')}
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

      workspace.querySelector('#quick-edit-covers-btn')?.addEventListener('click', () => {
        switchCategory('heroes');
      });
      workspace.querySelector('#quick-add-news-btn')?.addEventListener('click', () => {
        switchCategory('news');
        setTimeout(() => (workspace.querySelector('#btn-add-news') as HTMLElement)?.click(), 60);
      });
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
          if (!confirm(`Delete "${item?.title || 'this service'}"?`)) return;
          adminStore.deleteService(id);
          showToast('Service deleted');
          renderServices();
          updateNavBadges();
        });
      });

      const openServiceForm = (existing?: ServiceItem) => {
        const isEdit = Boolean(existing);
        const fields = `
          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Service Title</label>
            <input name="title" required value="${escapeHtml(existing?.title || '')}" placeholder="Title..." class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600" />
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Category</label>
              <input name="category" required value="${escapeHtml(existing?.category || 'Legal & Advocacy')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
              <select name="status" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
                <option value="Published" ${existing?.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${existing?.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Icon Class</label>
            <input name="icon" value="${escapeHtml(existing?.icon || 'fa-scale-balanced')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Description</label>
            <textarea name="description" rows="3" required class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 leading-relaxed">${escapeHtml(existing?.description || '')}</textarea>
          </div>
        `;

        openModal(isEdit ? 'Edit Service' : 'New Service', fields, async (fd) => {
          const item: ServiceItem = {
            id: existing ? existing.id : 'srv-' + Date.now(),
            title: String(fd.get('title')).trim(),
            description: String(fd.get('description')).trim(),
            category: String(fd.get('category')).trim(),
            icon: String(fd.get('icon')).trim() || 'fa-scale-balanced',
            status: (fd.get('status') as any) || 'Published',
          };

          if (isEdit) {
            adminStore.updateService(existing!.id, item);
            showToast('Service updated');
          } else {
            adminStore.addService(item);
            showToast('Service created');
          }
          renderServices();
          updateNavBadges();
        });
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
          if (!confirm(`Delete "${item?.title || 'this article'}"?`)) return;
          adminStore.deleteNews(id);
          showToast('Article deleted');
          renderNews();
          updateNavBadges();
        });
      });

      const openNewsForm = (existing?: NewsItem) => {
        const isEdit = Boolean(existing);
        const fields = `
          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Headline</label>
            <input name="title" required value="${escapeHtml(existing?.title || '')}" placeholder="Article title..." class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600" />
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Category</label>
              <input name="category" required value="${escapeHtml(existing?.category || 'Transport Policy')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
              <select name="status" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
                <option value="Published" ${existing?.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${existing?.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Author</label>
            <input name="author" value="${escapeHtml(existing?.author || 'Secretariat Directorate')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
          </div>

          <!-- File Upload for News Image -->
          ${renderImageUploadInput('image', 'Cover Image File', existing?.image || '', [
            { label: 'Transport Hub', value: '/images/hero_transport_hub.jpg' },
            { label: 'Media & Press', value: '/images/news_hero_press.jpg' },
            { label: 'Fleet Terminal', value: '/images/about_hero_fleet.jpg' },
          ])}

          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Content</label>
            <textarea name="content" rows="4" required class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 leading-relaxed">${escapeHtml(existing?.content || '')}</textarea>
          </div>
        `;

        openModal(isEdit ? 'Edit Article' : 'New Article', fields, async (fd) => {
          const item: NewsItem = {
            id: existing ? existing.id : 'news-' + Date.now(),
            title: String(fd.get('title')).trim(),
            category: String(fd.get('category')).trim(),
            status: (fd.get('status') as any) || 'Published',
            author: String(fd.get('author')).trim(),
            image: String(fd.get('image')).trim() || '/images/hero_transport_hub.jpg',
            content: String(fd.get('content')).trim(),
            publishDate: existing
              ? existing.publishDate
              : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            views: existing ? existing.views : 120,
            readTime: '3 min read',
          };

          if (isEdit) {
            adminStore.updateNews(existing!.id, item);
            showToast('Article updated');
          } else {
            adminStore.addNews(item);
            showToast('Article published');
          }
          renderNews();
          updateNavBadges();
        });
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
      const allVacancies = adminStore.getVacancies();
      const st = state.vacancies;

      let filtered = allVacancies.filter((v) => {
        const matchesQuery =
          !st.search ||
          v.title.toLowerCase().includes(st.search.toLowerCase()) ||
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
          
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <input id="vac-search" type="text" placeholder="Search vacancies..." value="${escapeHtml(
                st.search
              )}" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 w-48 sm:w-64" />

              <select id="vac-type-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Types</option>
                <option value="Full-Time" ${st.type === 'Full-Time' ? 'selected' : ''}>Full-Time</option>
                <option value="Contract" ${st.type === 'Contract' ? 'selected' : ''}>Contract</option>
              </select>

              <select id="vac-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Status</option>
                <option value="Active" ${st.status === 'Active' ? 'selected' : ''}>Active</option>
                <option value="Closed" ${st.status === 'Closed' ? 'selected' : ''}>Closed</option>
              </select>
            </div>

            <button id="btn-add-vacancy" class="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer">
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
                    <th class="py-3 px-4">Position</th>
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
                      ? `<tr><td colspan="7" class="py-10 text-center text-slate-400">No vacancies found.</td></tr>`
                      : pageItems
                          .map(
                            (v, idx) => `
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                      <td class="py-3 px-4">
                        <div class="font-semibold text-slate-900">${escapeHtml(v.title)}</div>
                      </td>
                      <td class="py-3 px-4 text-slate-600">${escapeHtml(v.station)}</td>
                      <td class="py-3 px-4 text-slate-600">${escapeHtml(v.type)}</td>
                      <td class="py-3 px-4 text-slate-500 whitespace-nowrap">${escapeHtml(v.deadline)}</td>
                      <td class="py-3 px-4 text-center">
                        <button data-action="toggle-vacancy" data-id="${v.id}" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                              v.status === 'Active'
                                ? 'bg-primary-50 text-primary-700 border border-primary-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }">
                          <i class="fa-solid ${v.status === 'Active' ? 'fa-check text-[10px]' : 'fa-minus text-[10px]'}"></i>
                          <span>${v.status}</span>
                        </button>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button data-action="edit-vacancy" data-id="${v.id}" class="px-2.5 py-1 text-slate-700 hover:text-primary-600 font-semibold cursor-pointer">
                            Edit
                          </button>
                          <button data-action="delete-vacancy" data-id="${v.id}" class="px-2.5 py-1 text-slate-500 hover:text-slate-900 font-semibold cursor-pointer">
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
          showToast(`Status: ${newStatus}`);
          renderVacancies();
          updateNavBadges();
        });
      });

      workspace.querySelectorAll('[data-action="delete-vacancy"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allVacancies.find((v) => v.id === id);
          if (!confirm(`Delete "${item?.title || 'this vacancy'}"?`)) return;
          adminStore.deleteVacancy(id);
          showToast('Vacancy deleted');
          renderVacancies();
          updateNavBadges();
        });
      });

      const openVacancyForm = (existing?: VacancyItem) => {
        const isEdit = Boolean(existing);
        const fields = `
          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Position Title</label>
            <input name="title" required value="${escapeHtml(existing?.title || '')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600" />
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Duty Station</label>
              <input name="station" required value="${escapeHtml(existing?.station || 'Addis Ababa HQ')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Contract Type</label>
              <select name="type" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
                <option value="Full-Time" ${existing?.type === 'Full-Time' ? 'selected' : ''}>Full-Time</option>
                <option value="Contract" ${existing?.type === 'Contract' ? 'selected' : ''}>Contract</option>
              </select>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Deadline</label>
              <input name="deadline" required value="${escapeHtml(existing?.deadline || 'Nov 30, 2026')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
              <select name="status" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
                <option value="Active" ${existing?.status === 'Active' ? 'selected' : ''}>Active</option>
                <option value="Closed" ${existing?.status === 'Closed' ? 'selected' : ''}>Closed</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Overview / Requirements</label>
            <textarea name="overview" rows="3" required class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 leading-relaxed">${escapeHtml(existing?.overview || '')}</textarea>
          </div>
        `;

        openModal(isEdit ? 'Edit Vacancy' : 'New Vacancy', fields, async (fd) => {
          const item: VacancyItem = {
            id: existing ? existing.id : 'vac-' + Date.now(),
            title: String(fd.get('title')).trim(),
            station: String(fd.get('station')).trim(),
            type: String(fd.get('type')).trim(),
            deadline: String(fd.get('deadline')).trim(),
            status: (fd.get('status') as any) || 'Active',
            overview: String(fd.get('overview')).trim(),
            category: 'Operations',
            salary: 'Standard Scale',
            candidates: existing ? existing.candidates : 0,
          };

          if (isEdit) {
            adminStore.updateVacancy(existing!.id, item);
            showToast('Vacancy updated');
          } else {
            adminStore.addVacancy(item);
            showToast('Vacancy posted');
          }
          renderVacancies();
          updateNavBadges();
        });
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

      const tiers = Array.from(new Set(allPartners.map((p) => p.tier)));

      workspace.innerHTML = `
        <div class="space-y-4">
          
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <input id="pt-search" type="text" placeholder="Search partners..." value="${escapeHtml(
                st.search
              )}" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 w-48 sm:w-64" />

              <select id="pt-tier-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Tiers</option>
                ${tiers.map((t) => `<option value="${escapeHtml(t)}" ${st.tier === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
              </select>

              <select id="pt-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Status</option>
                <option value="Published" ${st.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${st.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>

            <button id="btn-add-partner" class="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-plus text-[10px]"></i>
              <span>New Partner</span>
            </button>
          </div>

          <div class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                    <th class="py-3 px-4 w-12">#</th>
                    <th class="py-3 px-4 w-14">Logo</th>
                    <th class="py-3 px-4">Partner Name</th>
                    <th class="py-3 px-4">Tier / Accord</th>
                    <th class="py-3 px-4 text-center">Status</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${
                    pageItems.length === 0
                      ? `<tr><td colspan="6" class="py-10 text-center text-slate-400">No partners found.</td></tr>`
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
                      <td class="py-3 px-4 text-slate-600">${escapeHtml(p.tier)}</td>
                      <td class="py-3 px-4 text-center">
                        <button data-action="toggle-partner" data-id="${p.id}" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                              pStatus === 'Published'
                                ? 'bg-primary-50 text-primary-700 border border-primary-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }">
                          <i class="fa-solid ${pStatus === 'Published' ? 'fa-check text-[10px]' : 'fa-minus text-[10px]'}"></i>
                          <span>${pStatus}</span>
                        </button>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button data-action="edit-partner" data-id="${p.id}" class="px-2.5 py-1 text-slate-700 hover:text-primary-600 font-semibold cursor-pointer">
                            Edit
                          </button>
                          <button data-action="delete-partner" data-id="${p.id}" class="px-2.5 py-1 text-slate-500 hover:text-slate-900 font-semibold cursor-pointer">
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
          if (!confirm(`Delete "${item?.name || 'this partner'}"?`)) return;
          adminStore.deletePartner(id);
          showToast('Partner deleted');
          renderPartners();
          updateNavBadges();
        });
      });

      const openPartnerForm = (existing?: PartnerItem) => {
        const isEdit = Boolean(existing);
        const fields = `
          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Partner Organization Name</label>
            <input name="name" required value="${escapeHtml(existing?.name || '')}" placeholder="Name..." class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600" />
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Sector</label>
              <input name="sector" required value="${escapeHtml(existing?.sector || 'Financial & Fleet Credit')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Partnership Tier</label>
              <select name="tier" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
                <option value="Institutional Accord" ${existing?.tier === 'Institutional Accord' ? 'selected' : ''}>Institutional Accord</option>
                <option value="Tier 1 Partner" ${existing?.tier === 'Tier 1 Partner' ? 'selected' : ''}>Tier 1 Partner</option>
                <option value="Strategic Financial Partner" ${existing?.tier === 'Strategic Financial Partner' ? 'selected' : ''}>Strategic Financial Partner</option>
                <option value="Tripartite Social Partner" ${existing?.tier === 'Tripartite Social Partner' ? 'selected' : ''}>Tripartite Social Partner</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
            <select name="status" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
              <option value="Published" ${(existing?.status || 'Published') === 'Published' ? 'selected' : ''}>Published</option>
              <option value="Draft" ${(existing?.status || 'Published') === 'Draft' ? 'selected' : ''}>Draft</option>
            </select>
          </div>

          <!-- File Upload for Partner Logo -->
          ${renderImageUploadInput('logo', 'Partner Logo Image File', existing?.logo || '', [
            { label: 'CBE Bank Logo', value: '/images/sponsors/partner_cbe.png' },
            { label: 'Roads Admin Logo', value: '/images/partner_era.png' },
            { label: 'Ministry Transport Logo', value: '/images/partner_mot.png' },
            { label: 'ETEF Emblem', value: '/images/etef_logo.png' },
          ])}

          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Description</label>
            <textarea name="description" rows="3" required class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 leading-relaxed">${escapeHtml(existing?.description || '')}</textarea>
          </div>
        `;

        openModal(isEdit ? 'Edit Partner' : 'New Partner', fields, async (fd) => {
          const item: PartnerItem = {
            id: existing ? existing.id : 'partner-' + Date.now(),
            name: String(fd.get('name')).trim(),
            sector: String(fd.get('sector')).trim(),
            tier: String(fd.get('tier')).trim(),
            logo: String(fd.get('logo')).trim() || '/images/etef_logo.png',
            status: (fd.get('status') as any) || 'Published',
            description: String(fd.get('description')).trim(),
            since: existing ? existing.since : '2026',
            accordType: String(fd.get('tier')).trim(),
          };

          if (isEdit) {
            adminStore.updatePartner(existing!.id, item);
            showToast('Partner updated');
          } else {
            adminStore.addPartner(item);
            showToast('Partner added');
          }
          renderPartners();
          updateNavBadges();
        });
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
          if (!confirm(`Delete "${item?.question || 'this question'}"?`)) return;
          adminStore.deleteFaq(id);
          showToast('FAQ deleted');
          renderFaqs();
          updateNavBadges();
        });
      });

      const openFaqForm = (existing?: FaqItem) => {
        const isEdit = Boolean(existing);
        const fields = `
          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Question</label>
            <input name="question" required value="${escapeHtml(existing?.question || '')}" placeholder="Question..." class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600" />
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Category</label>
              <input name="category" required value="${escapeHtml(existing?.category || 'Institutional')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
              <select name="status" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
                <option value="Published" ${existing?.status === 'Published' ? 'selected' : ''}>Published</option>
                <option value="Draft" ${existing?.status === 'Draft' ? 'selected' : ''}>Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Answer</label>
            <textarea name="answer" rows="4" required class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 leading-relaxed">${escapeHtml(existing?.answer || '')}</textarea>
          </div>
        `;

        openModal(isEdit ? 'Edit FAQ' : 'New FAQ', fields, async (fd) => {
          const item: FaqItem = {
            id: existing ? existing.id : 'faq-' + Date.now(),
            question: String(fd.get('question')).trim(),
            answer: String(fd.get('answer')).trim(),
            category: String(fd.get('category')).trim(),
            status: (fd.get('status') as any) || 'Published',
          };

          if (isEdit) {
            adminStore.updateFaq(existing!.id, item);
            showToast('FAQ updated');
          } else {
            adminStore.addFaq(item);
            showToast('FAQ added');
          }
          renderFaqs();
          updateNavBadges();
        });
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
            
            <!-- Page Selector Tabs -->
            <div class="flex items-center gap-1.5 overflow-x-auto pb-1" id="hero-page-selector">
              ${heroes
                .map(
                  (hero) => `
                <button data-heroid="${hero.id}" class="px-3.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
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
              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">Headline (English)</label>
                  <input name="title" required value="${escapeHtml(
                    h.title
                  )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
                </div>
                ${
                  h.id === 'home'
                    ? `<div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">Headline (Amharic / አማርኛ)</label>
                  <input name="titleAm" value="${escapeHtml(
                    h.titleAm || ''
                  )}" placeholder="የኢትዮጵያ ትራንስፖርት አሠሪዎች የጋራ ድምፅ።" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
                </div>`
                    : ''
                }
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Subtitle</label>
                <textarea name="subtitle" rows="2" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 leading-relaxed">${escapeHtml(
                  h.subtitle
                )}</textarea>
              </div>

              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">Badge Text (English)</label>
                  <input name="badge" value="${escapeHtml(
                    h.badge
                  )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
                </div>
                ${
                  h.id === 'home'
                    ? `<div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">Badge Text (Amharic / አማርኛ)</label>
                  <input name="badgeAm" value="${escapeHtml(
                    h.badgeAm || ''
                  )}" placeholder="አዲስ መረጃ" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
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
                  ? `<div class="grid sm:grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">Media Type</label>
                  <select name="mediaType" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600">
                    <option value="image" ${h.mediaType !== 'video' ? 'selected' : ''}>Image (Slow-Motion Pan)</option>
                    <option value="video" ${h.mediaType === 'video' ? 'selected' : ''}>Slow-Motion Video (.mp4/.webm)</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-800 mb-1">Slow-Motion Video URL</label>
                  <input name="videoUrl" value="${escapeHtml(
                    h.videoUrl || ''
                  )}" placeholder="https://.../video.mp4" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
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
              }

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
                    return `
            <!-- Home Hero 10s Auto-Rotation & Promotions Manager -->
            <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 class="text-sm font-bold text-slate-900">Home Hero 10s Auto-Rotation &amp; Promotions</h3>
                  <p class="text-[11px] text-slate-500 mt-0.5">Automatically rotates every 10s across your Home Hero, most recently updated News, Job Vacancy, and active Promotions / Slow-Motion Video slides.</p>
                </div>
                <span class="px-2.5 py-1 rounded bg-blue-50 text-[#0b63c5] border border-blue-200 text-[11px] font-bold shrink-0">
                  ${rotSlides.length} Active Slides Rotating
                </span>
              </div>

              <!-- Post New Hero Promotion / Video Slide Form -->
              <form id="hero-promo-add-form" class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider">+ Post New Home Hero Promotion / Video Slide</h4>
                <div class="grid sm:grid-cols-2 gap-3">
                  <input name="titleEng" required placeholder="Headline (English)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                  <input name="titleAm" required placeholder="ርዕስ (Amharic / አማርኛ)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                </div>
                <div class="grid sm:grid-cols-2 gap-3">
                  <input name="badgeEng" required value="Promotion" placeholder="Badge (English)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                  <input name="badgeAm" required value="ልዩ ማስተዋወቂያ" placeholder="ባጅ (Amharic)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                </div>
                <div class="grid sm:grid-cols-2 gap-3">
                  <input name="subtitleEng" placeholder="Short description (English, optional)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                  <input name="subtitleAm" placeholder="አጭር መግለጫ (Amharic, optional)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                </div>
                <div class="grid sm:grid-cols-3 gap-3">
                  <select name="mediaType" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900">
                    <option value="image">Image (Slow-Motion)</option>
                    <option value="video">Slow-Motion Video (.mp4/.webm)</option>
                  </select>
                  <input name="image" value="/images/about_hero_fleet.jpg" placeholder="Poster / Image URL" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                  <input name="videoUrl" placeholder="Video URL (.mp4 / .webm, optional)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                </div>
                <div class="grid sm:grid-cols-3 gap-3">
                  <input name="ctaLabelEng" value="Learn More" placeholder="Button Label (English)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
                  <input name="ctaLabelAm" value="ተጨማሪ ይመልከቱ" placeholder="የቁልፍ ጽሑፍ (Amharic)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900" />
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
                  <button type="submit" class="px-4 py-2 rounded-lg bg-[#0b63c5] hover:bg-[#0952a3] text-white font-bold text-xs cursor-pointer">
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
                    <p class="text-xs font-bold text-slate-900 truncate">${escapeHtml(p.titleEng)}</p>
                    <p class="text-[11px] text-slate-500 truncate">${escapeHtml(p.titleAm)}</p>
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

        initImageUploaders(workspace);

        workspace.querySelectorAll('#hero-page-selector button').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedHeroId = (btn as HTMLElement).dataset.heroid || 'home';
            draw();
          });
        });

        const titleInput = workspace.querySelector<HTMLInputElement>('input[name="title"]');
        const subInput = workspace.querySelector<HTMLTextAreaElement>('textarea[name="subtitle"]');
        const badgeInput = workspace.querySelector<HTMLInputElement>('input[name="badge"]');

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
          const fd = new FormData(e.currentTarget as HTMLFormElement);
          const updates: Partial<HeroItem> = {
            title: String(fd.get('title')).trim(),
            titleAm: fd.get('titleAm') !== null ? String(fd.get('titleAm')).trim() : h.titleAm,
            subtitle: String(fd.get('subtitle')).trim(),
            badge: String(fd.get('badge')).trim(),
            badgeAm: fd.get('badgeAm') !== null ? String(fd.get('badgeAm')).trim() : h.badgeAm,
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

          showToast('Hero banner saved');
          draw();
        });

        workspace.querySelector('#hero-promo-add-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget as HTMLFormElement);
          adminStore.addHeroPromotion({
            id: `promo-${Date.now()}`,
            titleEng: String(fd.get('titleEng') || '').trim(),
            titleAm: String(fd.get('titleAm') || '').trim(),
            badgeEng: String(fd.get('badgeEng') || 'Promotion').trim(),
            badgeAm: String(fd.get('badgeAm') || 'ልዩ ማስተዋወቂያ').trim(),
            subtitleEng: String(fd.get('subtitleEng') || '').trim(),
            subtitleAm: String(fd.get('subtitleAm') || '').trim(),
            mediaType: fd.get('mediaType') === 'video' ? 'video' : 'image',
            image: String(fd.get('image') || '/images/about_hero_fleet.jpg').trim(),
            videoUrl: String(fd.get('videoUrl') || '').trim(),
            ctaLabelEng: String(fd.get('ctaLabelEng') || 'Learn More').trim(),
            ctaLabelAm: String(fd.get('ctaLabelAm') || 'ተጨማሪ ይመልከቱ').trim(),
            ctaHref: String(fd.get('ctaHref') || '/membership').trim(),
            active: true,
          });
          showToast('Home hero promotion posted');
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
        workspace.innerHTML = `
          <div class="space-y-6">
            <!-- Header Strip -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">Board of Directors &amp; Leadership</h1>
                <p class="text-xs sm:text-sm text-slate-500 mt-1">Manage executive board members, executive designations, photos, and biographies published on the public About page.</p>
              </div>
              <div class="flex items-center gap-3 shrink-0">
                <span class="px-3 py-1.5 rounded-xl bg-blue-50 text-[#0b63c5] border border-blue-200 text-xs font-bold font-mono">
                  ${board.length} Members Active
                </span>
                <button id="btn-add-board-member" class="px-4 py-2 bg-[#0b63c5] hover:bg-[#0952a5] text-white rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center gap-1.5">
                  <i class="fa-solid fa-plus text-xs"></i>
                  <span>Add Board Member</span>
                </button>
              </div>
            </div>

            <!-- Board Members Cards Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              ${board.map((m, idx) => `
                <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-[#0b63c5] transition-all flex flex-col justify-between group">
                  <div>
                    <div class="flex items-start gap-4 mb-4">
                      <div class="w-16 h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 shadow-2xs">
                        <img src="${escapeHtml(m.image || '/images/board/board_placeholder.jpg')}" alt="${escapeHtml(m.nameEng)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onerror="this.src='/images/board/board_placeholder.jpg'"/>
                      </div>
                      <div class="min-w-0 flex-1">
                        <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#0b63c5] border border-blue-100 mb-1">
                          ${escapeHtml(m.roleBadgeEng || m.roleEng || 'Board Member')}
                        </span>
                        <h3 class="font-bold text-slate-900 text-sm truncate">${escapeHtml(m.nameEng)}</h3>
                        <p class="text-xs text-slate-500 font-medium truncate">${escapeHtml(m.nameAm || '')}</p>
                        <p class="text-[11px] text-[#0b63c5] font-semibold mt-0.5 truncate">${escapeHtml(m.roleEng)}</p>
                      </div>
                    </div>
                    <p class="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4 font-normal">
                      ${escapeHtml(m.descEng || m.descAm || 'Official executive representation before regulatory authorities.')}
                    </p>
                  </div>

                  <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span class="text-[11px] font-mono text-slate-400">#${idx + 1}</span>
                    <div class="flex items-center gap-1.5">
                      <button class="btn-edit-board px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0b63c5] text-slate-700 hover:text-[#0b63c5] text-xs font-bold transition-colors cursor-pointer" data-key="${escapeHtml(m.bioKey)}">
                        <i class="fa-solid fa-pen-to-square text-[11px] mr-1"></i> Edit
                      </button>
                      <button class="btn-delete-board p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer" data-key="${escapeHtml(m.bioKey)}" title="Delete member">
                        <i class="fa-solid fa-trash-can text-xs"></i>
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
          openModal(
            'Add Board Member',
            `
              ${renderImageUploadInput('image', 'Executive Photo', '', [
                { label: 'Placeholder Silhouette', value: '/images/board/board_placeholder.jpg' },
                { label: 'Board 1 (President)', value: '/images/board/board_1.jpg' },
                { label: 'Board 2 (VP)', value: '/images/board/board_2.jpg' },
              ])}
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Full Name (ENG) *</label>
                  <input name="nameEng" required placeholder="e.g. Ato Abebe Bikila" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">ሙሉ ስም (አማርኛ) *</label>
                  <input name="nameAm" required placeholder="e.g. አቶ አበበ ቢቂላ" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Role Title (ENG) *</label>
                  <input name="roleEng" required placeholder="e.g. Executive Board Member" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">የሥራ ድርሻ (አማርኛ) *</label>
                  <input name="roleAm" required placeholder="e.g. የሥራ አመራር ቦርድ አባል" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Badge (ENG)</label>
                  <input name="roleBadgeEng" placeholder="e.g. Board Member" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">ባጅ (አማርኛ)</label>
                  <input name="roleBadgeAm" placeholder="e.g. የቦርድ አባል" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Biography / Summary (ENG)</label>
                <textarea name="descEng" rows="3" placeholder="Executive responsibilities, carrier background..." class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"></textarea>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">የግለሰቡ መግለጫ (አማርኛ)</label>
                <textarea name="descAm" rows="3" placeholder="የትራንስፖርት ዘርፍ የሥራ ልምድ..." class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"></textarea>
              </div>
            `,
            async (fd) => {
              const nameEng = String(fd.get('nameEng') || '').trim();
              const bioKey = 'board_' + Date.now();
              adminStore.addBoardMember({
                bioKey,
                nameEng,
                nameAm: String(fd.get('nameAm') || '').trim(),
                roleEng: String(fd.get('roleEng') || '').trim(),
                roleAm: String(fd.get('roleAm') || '').trim(),
                roleBadgeEng: String(fd.get('roleBadgeEng') || 'Board Member').trim(),
                roleBadgeAm: String(fd.get('roleBadgeAm') || 'የቦርድ አባል').trim(),
                descEng: String(fd.get('descEng') || '').trim(),
                descAm: String(fd.get('descAm') || '').trim(),
                image: String(fd.get('image') || '/images/board/board_placeholder.jpg'),
                isPlaceholder: false,
              });
              showToast('Board Member added successfully');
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
            openModal(
              'Edit Board Member: ' + m.nameEng,
              `
                ${renderImageUploadInput('image', 'Executive Photo', m.image, [
                  { label: 'Placeholder Silhouette', value: '/images/board/board_placeholder.jpg' },
                  { label: 'Current Photo', value: m.image },
                ])}
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Full Name (ENG) *</label>
                    <input name="nameEng" required value="${escapeHtml(m.nameEng)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">ሙሉ ስም (አማርኛ) *</label>
                    <input name="nameAm" required value="${escapeHtml(m.nameAm)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Role Title (ENG) *</label>
                    <input name="roleEng" required value="${escapeHtml(m.roleEng)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">የሥራ ድርሻ (አማርኛ) *</label>
                    <input name="roleAm" required value="${escapeHtml(m.roleAm)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Badge (ENG)</label>
                    <input name="roleBadgeEng" value="${escapeHtml(m.roleBadgeEng)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">ባጅ (አማርኛ)</label>
                    <input name="roleBadgeAm" value="${escapeHtml(m.roleBadgeAm)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
                  </div>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Biography (ENG)</label>
                  <textarea name="descEng" rows="3" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs">${escapeHtml(m.descEng)}</textarea>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">የግለሰቡ መግለጫ (አማርኛ)</label>
                  <textarea name="descAm" rows="3" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs">${escapeHtml(m.descAm)}</textarea>
                </div>
              `,
              async (fd) => {
                adminStore.updateBoardMember(m.bioKey, {
                  nameEng: String(fd.get('nameEng') || '').trim(),
                  nameAm: String(fd.get('nameAm') || '').trim(),
                  roleEng: String(fd.get('roleEng') || '').trim(),
                  roleAm: String(fd.get('roleAm') || '').trim(),
                  roleBadgeEng: String(fd.get('roleBadgeEng') || '').trim(),
                  roleBadgeAm: String(fd.get('roleBadgeAm') || '').trim(),
                  descEng: String(fd.get('descEng') || '').trim(),
                  descAm: String(fd.get('descAm') || '').trim(),
                  image: String(fd.get('image') || m.image),
                });
                showToast('Board Member updated successfully');
                draw();
              }
            );
          });
        });

        // Delete Member Buttons
        workspace.querySelectorAll('.btn-delete-board').forEach((btn) => {
          btn.addEventListener('click', () => {
            const key = (btn as HTMLElement).dataset.key;
            if (!key) return;
            const m = board.find((b) => b.bioKey === key);
            if (!m) return;
            if (confirm('Are you sure you want to delete board member "' + m.nameEng + '"?')) {
              adminStore.deleteBoardMember(key);
              showToast('Board Member removed');
              draw();
            }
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

            <div class="grid sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Name (English)</label>
                <input name="federationNameEng" value="${escapeHtml(
                  content.federationNameEng
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">Name (Amharic)</label>
                <input name="federationNameAm" value="${escapeHtml(
                  content.federationNameAm
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
              </div>

              <div class="sm:col-span-2">
                <label class="block text-xs font-semibold text-slate-800 mb-1">Proclamation Reference (English)</label>
                <input name="proclamationTextEng" value="${escapeHtml(
                  content.proclamationTextEng
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
              </div>

              <div class="sm:col-span-2">
                <label class="block text-xs font-semibold text-slate-800 mb-1">Proclamation Reference (Amharic)</label>
                <input name="proclamationTextAm" value="${escapeHtml(
                  content.proclamationTextAm
                )}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600" />
              </div>
            </div>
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
      `;

      initImageUploaders(workspace);

      workspace.querySelector('#contact-edit-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget as HTMLFormElement);
        const settings: ContentSettings = {
          federationNameEng: String(fd.get('federationNameEng')).trim(),
          federationNameAm: String(fd.get('federationNameAm')).trim(),
          proclamationTextEng: String(fd.get('proclamationTextEng')).trim(),
          proclamationTextAm: String(fd.get('proclamationTextAm')).trim(),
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
    };

    // ------------------------------------------------------------------------
    // TAB: MEMBERSHIPS & SUBMITTED APPLICATIONS (ቅጽ.doc)
    // ------------------------------------------------------------------------
    const openApplicationDocModal = (app: any) => {
      if (!docModal || !docModalBody || !docModalActions) return;

      const fd = app.form_data || {};
      const gm = fd.generalManager || { name: app.general_manager_name, phone: app.general_manager_phone, altPhone: '', email: app.general_manager_email };
      const rep = fd.representative || { name: app.federation_representative_name, phone: app.federation_representative_phone, altPhone: '', email: '' };
      const board: Array<{ index: string; name: string; role: string; phone: string }> = fd.boardMembers || [];
      const sectors = fd.sectors || [app.transport_sector || 'Commercial Transport'];

      docModalTitle.textContent = `Official Registration Document • ${app.organization_name}`;
      docModalSub.textContent = `Reference: ${app.reference || 'ETEF-2026'} | Submitted: ${new Date(app.submitted_at).toLocaleDateString()}`;

      // Status indicator badge
      const statusBadge = app.status === 'APPROVED'
        ? '<span class="px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-emerald-600 text-white">APPROVED • Official Member</span>'
        : app.status === 'REVIEW'
        ? '<span class="px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-blue-600 text-white">UNDER REVIEW</span>'
        : app.status === 'REJECTED'
        ? '<span class="px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-rose-600 text-white">REJECTED</span>'
        : '<span class="px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-amber-500 text-white">PENDING SECRETARIAT REVIEW</span>';

      docModalBody.innerHTML = `
        <!-- Document Header Branding -->
        <div class="p-6 rounded-2xl bg-blue-50/70 border border-blue-200 text-center relative">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[10px] font-mono font-bold text-slate-500">FDRE LABOUR PROC. NO. 1156/2012</span>
            <div>${statusBadge}</div>
          </div>
          <h2 class="text-xl font-extrabold text-slate-900 tracking-tight">የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን</h2>
          <h3 class="text-sm font-bold text-[#0b63c5] uppercase tracking-wide">Ethiopian Transport Employers Federation</h3>
          <p class="text-xs font-semibold text-slate-600 mt-1">የትራንስፖርት ድርጅቶች የአባልነት መሙያ ቅጽ (ቅጽ.doc Record)</p>
          <div class="mt-2 text-[11px] font-mono text-slate-500">Official Tracking Reference: <strong>${app.reference || 'ETEF-2026'}</strong></div>
        </div>

        <!-- Section 1: Sector Identification -->
        <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
          <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider text-[#0b63c5] border-b border-slate-100 pb-1.5 flex items-center justify-between">
            <span>1. የአክሲዮን ማኅበሩ / ትራንስፖርት ድርጅቱ ስም (Sector Name)</span>
            <span class="text-[10px] font-normal text-slate-500">Section 1</span>
          </h4>
          <div class="grid sm:grid-cols-2 gap-4 pt-1">
            <div>
              <span class="text-slate-500 block text-[11px]">Organization Legal Name:</span>
              <span class="text-slate-900 font-bold text-sm">${escapeHtml(app.organization_name)}</span>
            </div>
            <div>
              <span class="text-slate-500 block text-[11px]">Sector Legal Form:</span>
              <span class="text-slate-800 font-medium">${escapeHtml(app.organization_type || 'Share Company')}</span>
            </div>
          </div>
        </div>

        <!-- Section 2: Registered Headquarters & Physical Location -->
        <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
          <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider text-[#0b63c5] border-b border-slate-100 pb-1.5 flex items-center justify-between">
            <span>2. አድራሻና የመገኛ ቦታ ዝርዝር (Headquarters &amp; Physical Address)</span>
            <span class="text-[10px] font-normal text-slate-500">Section 2</span>
          </h4>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span class="text-slate-500 block text-[11px]">ክልል (Region):</span>
              <span class="text-slate-900 font-semibold">${escapeHtml(app.region || '-')}</span>
            </div>
            <div>
              <span class="text-slate-500 block text-[11px]">ከተማ (City):</span>
              <span class="text-slate-900 font-semibold">${escapeHtml(app.city || '-')}</span>
            </div>
            <div>
              <span class="text-slate-500 block text-[11px]">ክ/ከተማ (Sub-City):</span>
              <span class="text-slate-900 font-semibold">${escapeHtml(app.sub_city || fd.subCity || '-')}</span>
            </div>
            <div>
              <span class="text-slate-500 block text-[11px]">ወረዳ (Woreda):</span>
              <span class="text-slate-900 font-semibold">${escapeHtml(app.woreda || '-')}</span>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-100">
            <div>
              <span class="text-slate-500 block text-[11px]">ስልክ ቁጥር (Official Phone):</span>
              <span class="text-slate-900 font-bold font-mono">${escapeHtml(app.phone || '-')}</span>
            </div>
            <div>
              <span class="text-slate-500 block text-[11px]">ኢ-ሜይል (Corporate Email):</span>
              <span class="text-slate-900 font-medium">${escapeHtml(app.email || '-')}</span>
            </div>
            <div>
              <span class="text-slate-500 block text-[11px]">ልዩ ቦታ (Landmark):</span>
              <span class="text-slate-900 font-medium">${escapeHtml(fd.landmark || app.office_address || '-')}</span>
            </div>
          </div>
        </div>

        <!-- Section 3 & 4: Transport Sector & Scale -->
        <div class="grid sm:grid-cols-2 gap-4">
          <!-- Section 3 -->
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
            <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider text-[#0b63c5] border-b border-slate-100 pb-1.5 flex items-center justify-between">
              <span>3. የተሰማራበት ዘርፍ (Sectors)</span>
              <span class="text-[10px] font-normal text-slate-500">Section 3</span>
            </h4>
            <div class="flex flex-wrap gap-1.5 pt-1">
              ${sectors.map((s: string) => `<span class="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0b63c5] font-bold text-xs border border-blue-200">${escapeHtml(s)}</span>`).join('')}
            </div>
          </div>

          <!-- Section 4 -->
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
            <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider text-[#0b63c5] border-b border-slate-100 pb-1.5 flex items-center justify-between">
              <span>4. የአባላትና ተሽከርካሪ ብዛት (Scale)</span>
              <span class="text-[10px] font-normal text-slate-500">Section 4</span>
            </h4>
            <div class="grid grid-cols-2 gap-3 pt-1">
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span class="text-[11px] text-slate-500 block">የአባላት ብዛት</span>
                <span class="text-base font-extrabold text-slate-900 font-mono">${app.member_count || 1} አባላት</span>
              </div>
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <span class="text-[11px] text-slate-500 block">የተሸከርካሪ ብዛት</span>
                <span class="text-base font-extrabold text-[#0b63c5] font-mono">${app.vehicle_count || 1} ተሽከርካሪዎች</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Section 5: Official 7-Row Board of Directors Table (No 4.1 to 4.7 from ቅጽ.doc) -->
        <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
          <div class="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider text-[#0b63c5]">
              5. የዳይሬክተሮች ቦርድ አባላት ስም፣ የሥራ ድርሻና ስልክ (Board of Directors)
            </h4>
            <span class="text-[10px] font-mono text-slate-400">4.1 - 4.7 in ቅጽ.doc</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead class="bg-blue-50/80 text-[#0b63c5] uppercase tracking-wider font-extrabold text-[11px] border-b border-slate-200">
                <tr>
                  <th class="py-2.5 px-3 w-12 text-center">ተ.ቁ</th>
                  <th class="py-2.5 px-3">የቦርድ አባሉ ሙሉ ስም (Full Name)</th>
                  <th class="py-2.5 px-3">የሥራ ድርሻ (Role)</th>
                  <th class="py-2.5 px-3">ስልክ ቁጥር (Phone Number)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${
                  board.length === 0
                    ? `<tr><td colspan="4" class="py-4 text-center text-slate-400">Board directory details recorded in offline document archives.</td></tr>`
                    : board.map((b) => `
                      <tr class="hover:bg-slate-50/60">
                        <td class="py-2 px-3 text-center font-mono font-bold text-slate-400">${escapeHtml(b.index || '-')}</td>
                        <td class="py-2 px-3 font-bold text-slate-900">${escapeHtml(b.name || '-')}</td>
                        <td class="py-2 px-3 text-slate-700">${escapeHtml(b.role || '-')}</td>
                        <td class="py-2 px-3 font-mono text-slate-600">${escapeHtml(b.phone || '-')}</td>
                      </tr>
                    `).join('')
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Section 6 & 7: General Manager & Federation Representative -->
        <div class="grid sm:grid-cols-2 gap-4">
          <!-- GM -->
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
            <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider text-[#0b63c5] border-b border-slate-100 pb-1.5 flex items-center justify-between">
              <span>6. የዋና ሥራ አስኪያጅ ስም (General Manager)</span>
              <span class="text-[10px] font-normal text-slate-500">Section 6</span>
            </h4>
            <div class="space-y-1 pt-1">
              <div class="font-bold text-slate-900 text-sm">${escapeHtml(gm.name || app.general_manager_name || '-')}</div>
              <div class="text-xs text-slate-600 flex items-center gap-2">
                <i class="fa-solid fa-phone text-slate-400"></i>
                <span class="font-mono">${escapeHtml(gm.phone || app.general_manager_phone || '-')}</span>
              </div>
              ${gm.email ? `<div class="text-xs text-slate-600 flex items-center gap-2"><i class="fa-solid fa-envelope text-slate-400"></i><span>${escapeHtml(gm.email)}</span></div>` : ''}
            </div>
          </div>

          <!-- Representative -->
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
            <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider text-[#0b63c5] border-b border-slate-100 pb-1.5 flex items-center justify-between">
              <span>7. በፌዴሬሽኑ የሚወክል ኃላፊ (Designated Representative)</span>
              <span class="text-[10px] font-normal text-slate-500">Section 7</span>
            </h4>
            <div class="space-y-1 pt-1">
              <div class="font-bold text-slate-900 text-sm">${escapeHtml(rep.name || app.federation_representative_name || '-')}</div>
              <div class="text-xs text-slate-600 flex items-center gap-2">
                <i class="fa-solid fa-phone text-slate-400"></i>
                <span class="font-mono">${escapeHtml(rep.phone || app.federation_representative_phone || '-')}</span>
              </div>
              ${rep.email ? `<div class="text-xs text-slate-600 flex items-center gap-2"><i class="fa-solid fa-envelope text-slate-400"></i><span>${escapeHtml(rep.email)}</span></div>` : ''}
            </div>
          </div>
        </div>

        <!-- Section 8: Authorized Signatory & Legal Declaration -->
        <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
          <h4 class="font-extrabold text-slate-900 text-xs uppercase tracking-wider text-[#0b63c5] border-b border-slate-100 pb-1.5 flex items-center justify-between">
            <span>8. ማረጋገጫና ይፋዊ ፊርማ (Signatory &amp; Verification)</span>
            <span class="text-[10px] font-normal text-slate-500">Section 8</span>
          </h4>
          <div class="grid sm:grid-cols-2 gap-4 pt-1">
            <div>
              <span class="text-slate-500 block text-[11px]">Authorized Signatory:</span>
              <span class="text-slate-900 font-bold">${escapeHtml(fd.signatoryName || gm.name || 'Executive Signatory')}</span>
            </div>
            <div>
              <span class="text-slate-500 block text-[11px]">Date of Application:</span>
              <span class="text-slate-900 font-bold font-mono">${escapeHtml(fd.applicationDate || new Date(app.submitted_at).toLocaleDateString())}</span>
            </div>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 text-[11px] text-slate-600 italic border border-slate-200 mt-2">
            "እኛ ከላይ ስማችን የተጠቀሰው ትራንስፖርት ድርጅት የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን መተዳደሪያ ደንብ እና የሀገሪቱን ሕጎች አክብረን በአባልነት ለመመዝገብ የቀረበውን መረጃ በሙሉ እውነተኛ መሆኑን እናረጋግጣለን።"
          </div>
        </div>
      `;

      // Modal Actions Toolbar
      docModalActions.innerHTML = `
        <div class="flex items-center gap-2">
          <button type="button" id="doc-action-approve" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5">
            <i class="fa-solid fa-circle-check text-xs"></i>
            <span>APPROVE APPLICATION</span>
          </button>
          <button type="button" id="doc-action-review" class="px-4 py-2.5 rounded-xl bg-[#0b63c5] hover:bg-[#0952a5] text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5">
            <i class="fa-solid fa-magnifying-glass text-xs"></i>
            <span>Set Under Review</span>
          </button>
          <button type="button" id="doc-action-reject" class="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5">
            <i class="fa-solid fa-ban text-xs"></i>
            <span>Reject</span>
          </button>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="window.print()" class="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs cursor-pointer inline-flex items-center gap-1.5">
            <i class="fa-solid fa-print"></i>
            <span>Print / PDF</span>
          </button>
          <button type="button" id="doc-action-close" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer">
            Close
          </button>
        </div>
      `;

      const setStatus = async (newStatus: string) => {
        try {
          await api('/admin/applications/' + app.id, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
            body: JSON.stringify({ status: newStatus }),
          });
          showToast(`Application marked as ${newStatus}`);
          closeDocModal();
          renderMemberships();
        } catch (e: any) {
          alert('Failed to update status: ' + e.message);
        }
      };

      docModalActions.querySelector('#doc-action-approve')?.addEventListener('click', () => setStatus('APPROVED'));
      docModalActions.querySelector('#doc-action-review')?.addEventListener('click', () => setStatus('REVIEW'));
      docModalActions.querySelector('#doc-action-reject')?.addEventListener('click', () => setStatus('REJECTED'));
      docModalActions.querySelector('#doc-action-close')?.addEventListener('click', closeDocModal);

      docModal.classList.remove('hidden');
      docModal.classList.add('flex');
    };

    const renderMemberships = async () => {
      topBarTitle.textContent = 'Memberships & Applications';
      const allMembers = adminStore.getMembers();
      const currentTab = state.membershipTab || 'applications';

      // Load applications from backend API
      let applications: any[] = [];
      try {
        const res = await api('/admin/applications');
        applications = res.items || [];
      } catch (err) {
        console.warn('Could not fetch server applications:', err);
      }

      const pendingCount = applications.filter((a) => a.status === 'PENDING' || a.status === 'REVIEW').length;

      workspace.innerHTML = `
        <div class="space-y-5">
          <!-- Sub-Tab Navigation Strip (Commercial Nominees Style: White and Blue) -->
          <div class="flex items-center gap-3 p-1.5 bg-slate-100 rounded-2xl max-w-md">
            <button type="button" id="subtab-applications" class="flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              currentTab === 'applications' ? 'bg-[#0b63c5] text-white shadow-xs' : 'text-slate-700 hover:text-[#0b63c5]'
            }">
              <i class="fa-solid fa-file-shield text-xs"></i>
              <span>Submitted Applications</span>
              ${pendingCount > 0 ? `<span class="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${currentTab === 'applications' ? 'bg-white text-[#0b63c5]' : 'bg-[#0b63c5] text-white'}">${pendingCount}</span>` : ''}
            </button>
            <button type="button" id="subtab-directory" class="flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              currentTab === 'directory' ? 'bg-[#0b63c5] text-white shadow-xs' : 'text-slate-700 hover:text-[#0b63c5]'
            }">
              <i class="fa-solid fa-building text-xs"></i>
              <span>Enrolled Directory</span>
              <span class="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${currentTab === 'directory' ? 'bg-white text-[#0b63c5]' : 'bg-slate-300 text-slate-800'}">${allMembers.length}</span>
            </button>
          </div>

          <div id="memberships-subtab-mount"></div>
        </div>
      `;

      // Attach sub-tab switches
      workspace.querySelector('#subtab-applications')?.addEventListener('click', () => {
        state.membershipTab = 'applications';
        renderMemberships();
      });
      workspace.querySelector('#subtab-directory')?.addEventListener('click', () => {
        state.membershipTab = 'directory';
        renderMemberships();
      });

      const subMount = workspace.querySelector<HTMLElement>('#memberships-subtab-mount')!;

      // TAB 1: APPLICATIONS (ቅጽ.doc Submissions)
      if (currentTab === 'applications') {
        const appState = state.applications;
        let filteredApps = applications.filter((a) => {
          const matchQ = !appState.search ||
            (a.organization_name || '').toLowerCase().includes(appState.search.toLowerCase()) ||
            (a.reference || '').toLowerCase().includes(appState.search.toLowerCase()) ||
            (a.city || '').toLowerCase().includes(appState.search.toLowerCase());
          const matchStatus = appState.status === 'all' || a.status === appState.status;
          return matchQ && matchStatus;
        });

        const totalPages = Math.max(1, Math.ceil(filteredApps.length / appState.pageSize));
        if (appState.page > totalPages) appState.page = totalPages;
        const start = (appState.page - 1) * appState.pageSize;
        const pageItems = filteredApps.slice(start, start + appState.pageSize);

        subMount.innerHTML = `
          <div class="space-y-4">
            <!-- Filter Bar -->
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <input id="app-search" type="text" placeholder="Search by organization or reference..." value="${escapeHtml(
                  appState.search
                )}" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0b63c5] focus:ring-1 focus:ring-[#0b63c5] w-64 sm:w-80" />

                <select id="app-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-[#0b63c5]">
                  <option value="all" ${appState.status === 'all' ? 'selected' : ''}>All Statuses</option>
                  <option value="PENDING" ${appState.status === 'PENDING' ? 'selected' : ''}>Pending Review</option>
                  <option value="REVIEW" ${appState.status === 'REVIEW' ? 'selected' : ''}>Under Review</option>
                  <option value="APPROVED" ${appState.status === 'APPROVED' ? 'selected' : ''}>Approved</option>
                  <option value="REJECTED" ${appState.status === 'REJECTED' ? 'selected' : ''}>Rejected</option>
                </select>
              </div>

              <div class="text-xs text-slate-500 font-semibold">
                ${filteredApps.length} Application${filteredApps.length === 1 ? '' : 's'} on record
              </div>
            </div>

            <!-- Applications Table -->
            <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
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
                      pageItems.length === 0
                        ? `<tr><td colspan="7" class="py-12 text-center text-slate-400">No membership applications found matching criteria.</td></tr>`
                        : pageItems.map((app, idx) => {
                            const badge = app.status === 'APPROVED'
                              ? '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">APPROVED</span>'
                              : app.status === 'REVIEW'
                              ? '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">REVIEW</span>'
                              : app.status === 'REJECTED'
                              ? '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">REJECTED</span>'
                              : '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">PENDING</span>';

                            return `
                              <tr class="hover:bg-blue-50/40 transition-colors">
                                <td class="py-3.5 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                                <td class="py-3.5 px-4 font-mono font-bold text-[#0b63c5]">${escapeHtml(app.reference || 'ETEF-2026')}</td>
                                <td class="py-3.5 px-4">
                                  <div class="font-bold text-slate-900">${escapeHtml(app.organization_name)}</div>
                                  <div class="text-slate-500 text-[11px]">${escapeHtml(app.city || app.region || 'Ethiopia')}</div>
                                </td>
                                <td class="py-3.5 px-4 text-slate-700 font-medium">${escapeHtml(app.transport_sector || 'Transport')}</td>
                                <td class="py-3.5 px-4 font-mono text-slate-700">
                                  <span class="font-bold text-[#0b63c5]">${app.vehicle_count || 1}</span> trucks / ${app.member_count || 1} members
                                </td>
                                <td class="py-3.5 px-4 text-center">${badge}</td>
                                <td class="py-3.5 px-4 text-right">
                                  <div class="flex items-center justify-end gap-1.5">
                                    <button data-action="view-app-doc" data-id="${app.id}" class="px-3 py-1.5 bg-[#0b63c5] hover:bg-[#0952a5] text-white font-extrabold text-xs rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-1">
                                      <i class="fa-solid fa-file-lines text-[10px]"></i>
                                      <span>View Document</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            `;
                          }).join('')
                    }
                  </tbody>
                </table>
              </div>

              <div id="app-pagination-mount"></div>
            </div>
          </div>
        `;

        // Pagination for applications
        const pMount = subMount.querySelector('#app-pagination-mount');
        if (pMount) {
          pMount.appendChild(
            renderPaginationControls(filteredApps.length, appState.page, appState.pageSize, (newPage) => {
              appState.page = newPage;
              renderMemberships();
            })
          );
        }

        subMount.querySelector('#app-search')?.addEventListener('input', (e) => {
          appState.search = (e.target as HTMLInputElement).value;
          appState.page = 1;
          renderMemberships();
        });

        subMount.querySelector('#app-status-filter')?.addEventListener('change', (e) => {
          appState.status = (e.target as HTMLSelectElement).value;
          appState.page = 1;
          renderMemberships();
        });

        // View full document handler
        subMount.querySelectorAll('[data-action="view-app-doc"]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = (btn as HTMLElement).dataset.id!;
            const targetApp = applications.find((a) => a.id === id);
            if (targetApp) {
              openApplicationDocModal(targetApp);
            }
          });
        });

        return;
      }

      // TAB 2: ENROLLED MEMBER DIRECTORY
      const st = state.members;
      let filtered = allMembers.filter((m) => {
        const matchesQuery =
          !st.search ||
          m.name.toLowerCase().includes(st.search.toLowerCase()) ||
          m.sector.toLowerCase().includes(st.search.toLowerCase()) ||
          m.region.toLowerCase().includes(st.search.toLowerCase());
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
            <div class="flex items-center gap-2">
              <input id="mb-search" type="text" placeholder="Search members..." value="${escapeHtml(
                st.search
              )}" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0b63c5] focus:ring-1 focus:ring-[#0b63c5] w-48 sm:w-64" />

              <select id="mb-status-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-[#0b63c5]">
                <option value="all">All Status</option>
                <option value="Active" ${st.status === 'Active' ? 'selected' : ''}>Active</option>
                <option value="Suspended" ${st.status === 'Suspended' ? 'selected' : ''}>Suspended</option>
              </select>
            </div>

            <button id="btn-add-member" class="px-4 py-2 rounded-xl bg-[#0b63c5] hover:bg-[#0952a5] text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-plus text-[10px]"></i>
              <span>New Member</span>
            </button>
          </div>

          <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                    <th class="py-3 px-4 w-12">#</th>
                    <th class="py-3 px-4">Member Organization</th>
                    <th class="py-3 px-4">Sector</th>
                    <th class="py-3 px-4">Fleet</th>
                    <th class="py-3 px-4 text-center">Status</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${
                    pageItems.length === 0
                      ? `<tr><td colspan="6" class="py-10 text-center text-slate-400">No members found.</td></tr>`
                      : pageItems
                          .map(
                            (m, idx) => `
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                      <td class="py-3 px-4">
                        <div class="font-semibold text-slate-900">${escapeHtml(m.name)}</div>
                        <div class="text-slate-500 text-[11px]">${escapeHtml(m.region)}</div>
                      </td>
                      <td class="py-3 px-4 text-slate-600">${escapeHtml(m.sector)}</td>
                      <td class="py-3 px-4 font-mono text-slate-600">${escapeHtml(m.fleetCount)}</td>
                      <td class="py-3 px-4 text-center">
                        <button data-action="toggle-member" data-id="${m.id}" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                              m.status === 'Active'
                                ? 'bg-blue-50 text-[#0b63c5] border border-blue-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }">
                          <i class="fa-solid ${m.status === 'Active' ? 'fa-check text-[10px]' : 'fa-minus text-[10px]'}"></i>
                          <span>${m.status}</span>
                        </button>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button data-action="edit-member" data-id="${m.id}" class="px-2.5 py-1 text-slate-700 hover:text-[#0b63c5] font-semibold cursor-pointer">
                            Edit
                          </button>
                          <button data-action="delete-member" data-id="${m.id}" class="px-2.5 py-1 text-slate-500 hover:text-slate-900 font-semibold cursor-pointer">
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

            <div id="mb-pagination-mount"></div>
          </div>
        </div>
      `;

      const mount = subMount.querySelector('#mb-pagination-mount');
      if (mount) {
        mount.appendChild(
          renderPaginationControls(filtered.length, st.page, st.pageSize, (newPage) => {
            st.page = newPage;
            renderMemberships();
          })
        );
      }

      subMount.querySelector('#mb-search')?.addEventListener('input', (e) => {
        st.search = (e.target as HTMLInputElement).value;
        st.page = 1;
        renderMemberships();
      });
      subMount.querySelector('#mb-status-filter')?.addEventListener('change', (e) => {
        st.status = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderMemberships();
      });

      subMount.querySelectorAll('[data-action="toggle-member"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const newStatus = adminStore.toggleMemberStatus(id);
          showToast(`Status: ${newStatus}`);
          renderMemberships();
          updateNavBadges();
        });
      });

      subMount.querySelectorAll('[data-action="delete-member"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allMembers.find((m) => m.id === id);
          if (!confirm(`Delete "${item?.name || 'this member'}"?`)) return;
          adminStore.deleteMember(id);
          showToast('Member removed');
          renderMemberships();
          updateNavBadges();
        });
      });

      const openMemberForm = (existing?: MemberItem) => {
        const isEdit = Boolean(existing);
        const fields = `
          <div>
            <label class="block text-xs font-semibold text-slate-800 mb-1">Organization Name</label>
            <input name="name" required value="${escapeHtml(existing?.name || '')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0b63c5] focus:ring-1 focus:ring-[#0b63c5]" />
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Sector</label>
              <input name="sector" required value="${escapeHtml(existing?.sector || 'Dry Cargo Transport')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0b63c5]" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Fleet Count</label>
              <input name="fleetCount" required value="${escapeHtml(existing?.fleetCount || '150 Vehicles')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0b63c5]" />
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Region</label>
              <input name="region" required value="${escapeHtml(existing?.region || 'Addis Ababa')}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0b63c5]" />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-800 mb-1">Status</label>
              <select name="status" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0b63c5]">
                <option value="Active" ${existing?.status === 'Active' ? 'selected' : ''}>Active</option>
                <option value="Suspended" ${existing?.status === 'Suspended' ? 'selected' : ''}>Suspended</option>
              </select>
            </div>
          </div>
        `;

        openModal(isEdit ? 'Edit Member' : 'New Member', fields, async (fd) => {
          const item: MemberItem = {
            id: existing ? existing.id : 'mem-' + Date.now(),
            name: String(fd.get('name')).trim(),
            sector: String(fd.get('sector')).trim(),
            fleetCount: String(fd.get('fleetCount')).trim(),
            region: String(fd.get('region')).trim(),
            tier: 'Institutional Member',
            status: (fd.get('status') as any) || 'Active',
            joinedDate: existing ? existing.joinedDate : new Date().toISOString().substring(0, 10),
          };

          if (isEdit) {
            adminStore.updateMember(existing!.id, item);
            showToast('Member updated');
          } else {
            adminStore.addMember(item);
            showToast('Member enrolled');
          }
          renderMemberships();
          updateNavBadges();
        });
      };

      subMount.querySelector('#btn-add-member')?.addEventListener('click', () => openMemberForm());
      subMount.querySelectorAll('[data-action="edit-member"]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const item = allMembers.find((m) => m.id === id);
          if (item) openMemberForm(item);
        });
      });
    };

    // ------------------------------------------------------------------------
    // TAB: ACTIVITY AUDIT LOG
    // ------------------------------------------------------------------------
    const renderAudit = () => {
      topBarTitle.textContent = 'Activity Log';
      const allLogs = adminStore.getLogs();
      const st = state.audit;

      let filtered = allLogs.filter((l) => {
        const matchesQuery =
          !st.search ||
          l.target.toLowerCase().includes(st.search.toLowerCase()) ||
          l.operator.toLowerCase().includes(st.search.toLowerCase());
        const matchesCat = st.category === 'all' || l.category === st.category;
        return matchesQuery && matchesCat;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / st.pageSize));
      if (st.page > totalPages) st.page = totalPages;
      const start = (st.page - 1) * st.pageSize;
      const pageItems = filtered.slice(start, start + st.pageSize);

      const categories = Array.from(new Set(allLogs.map((l) => l.category)));

      workspace.innerHTML = `
        <div class="space-y-4">
          
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <input id="log-search" type="text" placeholder="Search activity..." value="${escapeHtml(
                st.search
              )}" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 w-48 sm:w-64" />

              <select id="log-cat-filter" class="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-primary-600">
                <option value="all">All Categories</option>
                ${categories.map((c) => `<option value="${escapeHtml(c)}" ${st.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              </select>
            </div>

            <button id="btn-clear-logs" class="px-3.5 py-2 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-slate-700 text-xs font-semibold transition-colors cursor-pointer">
              Clear Log
            </button>
          </div>

          <div class="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                    <th class="py-3 px-4 w-12">#</th>
                    <th class="py-3 px-4">Timestamp</th>
                    <th class="py-3 px-4">Action</th>
                    <th class="py-3 px-4">Category</th>
                    <th class="py-3 px-4">Details</th>
                    <th class="py-3 px-4">Operator</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${
                    pageItems.length === 0
                      ? `<tr><td colspan="6" class="py-10 text-center text-slate-400">No records found.</td></tr>`
                      : pageItems
                          .map(
                            (l, idx) => `
                    <tr class="hover:bg-slate-50/60 transition-colors">
                      <td class="py-3 px-4 font-mono text-slate-400">${start + idx + 1}</td>
                      <td class="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">${escapeHtml(l.timestamp)}</td>
                      <td class="py-3 px-4">
                        <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">${l.action}</span>
                      </td>
                      <td class="py-3 px-4 font-medium text-slate-700">${escapeHtml(l.category)}</td>
                      <td class="py-3 px-4 font-medium text-slate-900">${escapeHtml(l.target)}</td>
                      <td class="py-3 px-4 text-slate-500 whitespace-nowrap">${escapeHtml(l.operator)}</td>
                    </tr>`
                          )
                          .join('')
                  }
                </tbody>
              </table>
            </div>

            <div id="log-pagination-mount"></div>
          </div>
        </div>
      `;

      const mount = workspace.querySelector('#log-pagination-mount');
      if (mount) {
        mount.appendChild(
          renderPaginationControls(filtered.length, st.page, st.pageSize, (newPage) => {
            st.page = newPage;
            renderAudit();
          })
        );
      }

      workspace.querySelector('#log-search')?.addEventListener('input', (e) => {
        st.search = (e.target as HTMLInputElement).value;
        st.page = 1;
        renderAudit();
      });
      workspace.querySelector('#log-cat-filter')?.addEventListener('change', (e) => {
        st.category = (e.target as HTMLSelectElement).value;
        st.page = 1;
        renderAudit();
      });
      workspace.querySelector('#btn-clear-logs')?.addEventListener('click', () => {
        if (!confirm('Clear all logs?')) return;
        adminStore.clearLogs();
        showToast('Logs cleared');
        renderAudit();
      });
    };

    // TAB: PROFILE SETTINGS
    // ------------------------------------------------------------------------
    const loadAdminProfile = () => {
      try {
        const raw = localStorage.getItem('etef_admin_profile');
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
      return {
        name: 'ETEF Administrator',
        email: 'admin@etef.com',
        role: 'Administrator',
        initials: 'AD',
        notifyMembers: true,
        notifyUpdates: true,
      };
    };

    const applyAdminProfileToChrome = () => {
      const prof = loadAdminProfile();
      const initials = (prof.initials || prof.name?.slice(0, 2) || 'AD').toUpperCase().slice(0, 2);
      const setText = (sel: string, val: string) => {
        const el = root.querySelector<HTMLElement>(sel);
        if (el) el.textContent = val;
      };
      setText('#admin-sidebar-avatar', initials);
      setText('#admin-topbar-avatar', initials);
      setText('#admin-sidebar-email', prof.email || 'admin@etef.com');
      setText('#admin-sidebar-role', prof.role || 'Administrator');
      setText('#admin-topbar-name', prof.name || 'Admin');
      setText('#admin-dropdown-name', prof.name || 'ETEF Administrator');
      setText('#admin-dropdown-email', prof.email || 'admin@etef.com');
    };

    const renderProfile = () => {
      const prof = loadAdminProfile();
      const isAm = getCurrentLang() === 'አማ';
      topBarTitle.textContent = isAm ? 'የመገለጫ ቅንብሮች' : 'Profile Settings';
      workspace.innerHTML = `
        <div class="max-w-3xl space-y-6">
          <div class="bg-white border border-slate-200 rounded-[3px] p-5 sm:p-6 shadow-xs flex items-center gap-4">
            <div class="w-14 h-14 rounded-full bg-[#0b63c5] text-white flex items-center justify-center font-extrabold text-lg shrink-0">
              ${escapeHtml((prof.initials || 'AD').toUpperCase().slice(0, 2))}
            </div>
            <div>
              <h3 class="text-base font-bold text-slate-900">${escapeHtml(prof.name)}</h3>
              <p class="text-xs text-slate-500">${escapeHtml(prof.role)} • ${escapeHtml(prof.email)}</p>
            </div>
          </div>

          <form id="admin-profile-form" class="bg-white border border-slate-200 rounded-[3px] p-5 sm:p-6 shadow-xs space-y-4">
            <h4 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              ${isAm ? 'የአስተዳዳሪ መለያ መረጃ' : 'Administrator Account Details'}
            </h4>
            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? 'ሙሉ ስም' : 'Display Name'}</label>
                <input name="name" required value="${escapeHtml(prof.name)}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? 'ኢሜይል' : 'Email Address'}</label>
                <input name="email" type="email" required value="${escapeHtml(prof.email)}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900" />
              </div>
            </div>
            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? 'የሥራ ድርሻ' : 'Role Title'}</label>
                <input name="role" value="${escapeHtml(prof.role)}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-800 mb-1">${isAm ? 'የመለያ ፊደላት' : 'Avatar Initials (2 chars)'}</label>
                <input name="initials" maxlength="2" value="${escapeHtml(prof.initials)}" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-[3px] text-xs text-slate-900 uppercase" />
              </div>
            </div>

            <div class="pt-2 space-y-2 border-t border-slate-100">
              <div class="text-xs font-bold text-slate-800">${isAm ? 'የማሳወቂያ ምርጫዎች' : 'Notification Preferences'}</div>
              <label class="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input type="checkbox" name="notifyMembers" ${prof.notifyMembers ? 'checked' : ''} class="rounded border-slate-300 text-[#0b63c5]" />
                <span>${isAm ? 'አዲስ የአባልነት ማመልከቻዎች ሲመጡ አሳውቀኝ' : 'Alert on new membership applications'}</span>
              </label>
              <label class="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input type="checkbox" name="notifyUpdates" ${prof.notifyUpdates ? 'checked' : ''} class="rounded border-slate-300 text-[#0b63c5]" />
                <span>${isAm ? 'የይዘት ለውጦች በማሳወቂያ ዝርዝር ውስጥ ይታዩ' : 'Show content & hero updates in notification feed'}</span>
              </label>
            </div>

            <div class="pt-3 border-t border-slate-100 flex justify-end">
              <button type="submit" class="px-5 py-2 rounded-[3px] bg-[#0b63c5] hover:bg-[#0952a3] text-white font-bold text-xs cursor-pointer">
                ${isAm ? 'ቅንብሮችን አስቀምጥ' : 'Save Profile Settings'}
              </button>
            </div>
          </form>
        </div>
      `;

      workspace.querySelector('#admin-profile-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget as HTMLFormElement);
        const updated = {
          name: String(fd.get('name') || 'ETEF Administrator').trim(),
          email: String(fd.get('email') || 'admin@etef.com').trim(),
          role: String(fd.get('role') || 'Administrator').trim(),
          initials: String(fd.get('initials') || 'AD').trim().toUpperCase().slice(0, 2) || 'AD',
          notifyMembers: fd.get('notifyMembers') === 'on',
          notifyUpdates: fd.get('notifyUpdates') === 'on',
        };
        try {
          localStorage.setItem('etef_admin_profile', JSON.stringify(updated));
        } catch {
          // ignore
        }
        adminStore.addLog('System', 'UPDATE', `Admin profile updated (${updated.email})`);
        applyAdminProfileToChrome();
        showToast(isAm ? 'የመገለጫ ቅንብሮች ተቀምጠዋል' : 'Profile settings saved');
        renderProfile();
      });
    };

    // Collapsible Desktop Sidebar + Language + Notifications + Profile Chrome
    const adminShell = root.querySelector<HTMLElement>('#etef-admin-console');
    const collapseBtn = root.querySelector<HTMLButtonElement>('#admin-sidebar-collapse-btn');
    if (localStorage.getItem('etef_admin_sidebar_collapsed') === 'true') {
      adminShell?.classList.add('admin-sidebar-collapsed');
    }
    collapseBtn?.addEventListener('click', () => {
      const collapsed = adminShell?.classList.toggle('admin-sidebar-collapsed');
      try {
        localStorage.setItem('etef_admin_sidebar_collapsed', String(Boolean(collapsed)));
      } catch {
        // ignore
      }
    });

    const adminI18nMap: Record<Lang, Record<string, string>> = {
      ENG: {
        group_overview: 'Overview',
        group_content: 'Content & Media',
        group_management: 'Management',
        group_settings: 'Settings',
        nav_dashboard: 'Dashboard',
        nav_heroes: 'Page Heroes',
        nav_board: 'Board Members',
        nav_vacancies: 'Job Vacancies',
        nav_news: 'News & Bulletins',
        nav_partners: 'Partners & Sponsors',
        nav_services: 'Services',
        nav_faqs: 'FAQs',
        nav_memberships: 'Memberships',
        nav_audit: 'Activity Logs',
        nav_contact: 'Branding & Contacts',
        nav_profile: 'Profile Settings',
        view_public: 'View Public Website',
        notif_title: 'Notifications',
        sign_out: 'Sign Out',
        live_site: 'Live Site',
      },
      'አማ': {
        group_overview: 'አጠቃላይ እይታ',
        group_content: 'ይዘት እና ሚዲያ',
        group_management: 'አስተዳደር',
        group_settings: 'ቅንብሮች',
        nav_dashboard: 'ዳሽቦርድ',
        nav_heroes: 'የገጽ ሽፋኖች',
        nav_board: 'የቦርድ አባላት',
        nav_vacancies: 'ክፍት የሥራ ቦታዎች',
        nav_news: 'ዜናዎች እና መግለጫዎች',
        nav_partners: 'አጋሮች እና ስፖንሰሮች',
        nav_services: 'አገልግሎቶች',
        nav_faqs: 'ተደጋጋሚ ጥያቄዎች',
        nav_memberships: 'አባልነቶች',
        nav_audit: 'የእንቅስቃሴ መዝገብ',
        nav_contact: 'አድራሻ እና ብራንዲንግ',
        nav_profile: 'የመገለጫ ቅንብሮች',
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
      const unread = Math.max(0, logs.length - readCount);
      if (notifBadge) {
        notifBadge.textContent = String(unread);
        notifBadge.classList.toggle('hidden', unread === 0);
      }
      if (notifList) {
        notifList.innerHTML = logs.length
          ? logs
              .map(
                (l) => `
          <div class="px-3.5 py-2.5 hover:bg-slate-50 transition-colors">
            <div class="flex items-center justify-between gap-2 mb-0.5">
              <span class="text-[10px] font-bold uppercase text-[#0b63c5]">${escapeHtml(l.category)}</span>
              <span class="text-[10px] text-slate-400">${escapeHtml(l.timestamp)}</span>
            </div>
            <p class="text-xs text-slate-700 leading-snug">${escapeHtml(l.target)}</p>
          </div>`
              )
              .join('')
          : '<div class="px-3.5 py-4 text-center text-xs text-slate-400">No recent notifications</div>';
      }
    };

    notifBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      profileDropdown?.classList.add('hidden');
      renderNotifications();
      notifDropdown?.classList.toggle('hidden');
    });

    root.querySelector('#admin-notif-mark-read')?.addEventListener('click', () => {
      const count = adminStore.getLogs().slice(0, 6).length;
      try {
        localStorage.setItem('etef_admin_notif_read_count', String(count));
      } catch {
        // ignore
      }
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

    // Responsive Mobile Drawer Setup
    const sidebar = root.querySelector<HTMLElement>('#admin-sidebar');
    const mobileBackdrop = root.querySelector<HTMLElement>('#admin-mobile-backdrop');
    const mobileToggleBtn = root.querySelector<HTMLButtonElement>('#admin-mobile-toggle-btn');
    const mobileCloseBtn = root.querySelector<HTMLButtonElement>('#admin-mobile-close-btn');

    const openMobileMenu = () => {
      sidebar?.classList.remove('-translate-x-full');
      sidebar?.classList.add('translate-x-0');
      mobileBackdrop?.classList.remove('hidden');
    };

    const closeMobileMenu = () => {
      sidebar?.classList.add('-translate-x-full');
      sidebar?.classList.remove('translate-x-0');
      mobileBackdrop?.classList.add('hidden');
    };

    mobileToggleBtn?.addEventListener('click', openMobileMenu);
    mobileCloseBtn?.addEventListener('click', closeMobileMenu);
    mobileBackdrop?.addEventListener('click', closeMobileMenu);

    // Category Switching Router
    const mainScrollEl = root.querySelector<HTMLElement>('#admin-main-scroll');
    const switchCategory = (cat: string) => {
      activeCategory = cat;
      closeMobileMenu();
      notifDropdown?.classList.add('hidden');
      profileDropdown?.classList.add('hidden');

      if (mainScrollEl) {
        mainScrollEl.scrollTo({ top: 0, behavior: 'smooth' });
      }
      workspace.classList.remove('admin-workspace-enter');
      void workspace.offsetWidth;
      workspace.classList.add('admin-workspace-enter');

      root.querySelectorAll<HTMLButtonElement>('.cat-nav-btn').forEach((btn) => {
        const isMatch = btn.dataset.cat === cat;
        if (isMatch) {
          btn.classList.remove('text-slate-600', 'hover:text-slate-900', 'hover:bg-slate-100', 'font-medium');
          btn.classList.add('active', 'bg-[#0b63c5]', 'text-white', 'font-semibold');
        } else {
          btn.classList.remove('active', 'bg-[#0b63c5]', 'text-white', 'font-semibold');
          btn.classList.add('text-slate-600', 'hover:text-slate-900', 'hover:bg-slate-100', 'font-medium');
        }
      });

      if (cat === 'dashboard') void renderDashboard();
      else if (cat === 'heroes') renderHeroes();
      else if (cat === 'board') renderBoard();
      else if (cat === 'services') renderServices();
      else if (cat === 'news') renderNews();
      else if (cat === 'vacancies') renderVacancies();
      else if (cat === 'partners') renderPartners();
      else if (cat === 'faqs') renderFaqs();
      else if (cat === 'memberships') void renderMemberships();
      else if (cat === 'audit') renderAudit();
      else if (cat === 'contact') renderContact();
      else if (cat === 'profile') renderProfile();
      else void renderDashboard();
    };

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

    // Sign Out (Sidebar + Topbar)
    const handleLogout = async () => {
      try {
        await api('/auth/logout', { method: 'POST', headers: { 'X-CSRF-Token': csrf } });
      } finally {
        showLogin();
      }
    };
    root.querySelector('#cms-logout')?.addEventListener('click', handleLogout);
    root.querySelector('#cms-logout-top')?.addEventListener('click', handleLogout);

    // Initial render
    applyAdminProfileToChrome();
    renderNotifications();
    updateNavBadges();
    switchCategory(activeCategory);
  };

  try {
    const me = await api('/auth/me');
    csrf = me.csrfToken;
    await showStudio();
  } catch {
    showLogin();
  }
}
