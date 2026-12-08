import { getCurrentLang, type Lang } from "./i18n";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");
const CACHE_KEY = "etef_translation_cache_v2";
const ETHIOPIC_RE = /[\u1200-\u137F]/;
const LATIN_RE = /[A-Za-z]/;

const ACRONYM_STRIP_RE =
  /\b(ETEF|ETEF-\d+-[A-Z0-9]+|FDRE|ILO|MOTL|MOLS|ERA|CBE|ESL|CETU|PDF|DOCX|CSV|MB|KB|GB|HTTP|HTTPS|URL|API|ID|FAQ|FAQS|CMS|UI|HQ|AM|PM|PLC|S\.C\.|E\.C\.|B-No|ENG|EN)\b/gi;

const GLOSSARY_EN_TO_AM: Record<string, string> = {
  "official bulletin": "ይፋዊ መግለጫ",
  "new update": "አዲስ መረጃ",
  "association updates": "የማኅበራት መረጃ",
  "safety & skills": "ደህንነት እና ክህሎት",
  "report": "ሪፖርት",
  "policy briefing": "የፖሊሲ መግለጫ",
  "latest proclamation": "አዳዲስ አዋጆች",
  "rules & command post": "መመሪያዎችና ደንቦች",
  "policies & statements": "ፖሊሲዎችና መግለጫዎች",
  "membership rules": "የአባልነት ደንቦች",
  "membership & dues": "አባልነትና ክፍያዎች",
  "advocacy & policy": "ውትወታና ፖሊሲ",
  "partnership & policy": "አጋርነትና ትብብር",
  "training and network": "ስልጠናና ትስስር",
  "others": "ሌሎች",
  "general": "አጠቃላይ",
  "institutional": "ተቋማዊ",
  "operations": "ኦፕሬሽን",
  "operations directorate": "የኦፕሬሽን ዳይሬክቶሬት",
  "full-time": "ሙሉ ጊዜ",
  "part-time": "የትርፍ ጊዜ",
  "contract": "ኮንትራት",
  "active": "ክፍት",
  "active (open)": "ክፍት",
  "closed": "የተዘጋ",
  "published": "የታተመ",
  "draft": "ረቂቅ",
  "negotiable": "በስምምነት",
  "standard scale": "መደበኛ የደመወዝ እርከን",
  "addis ababa": "አዲስ አበባ",
  "addis ababa hq": "አዲስ አበባ ዋና መሥሪያ ቤት",
  "addis ababa, ethiopia": "አዲስ አበባ፣ ኢትዮጵያ",
  "ethiopia": "ኢትዮጵያ",
  "general assembly": "ጠቅላላ ጉባዔ",
  "fleet operations": "የተሽከርካሪ ስምሪት",
  "social dialogue": "ማኅበራዊ ውይይት",
  "strategic partner": "ስትራቴጂካዊ አጋር",
  "commercial partner": "የንግድ አጋር",
  "institutional accord": "ተቋማዊ ስምምነት",
  "tier 1 partner": "ደረጃ 1 አጋር",
  "strategic financial partner": "ስትራቴጂካዊ የፋይናንስ አጋር",
  "tripartite social partner": "የሶስትዮሽ ማኅበራዊ አጋር",
  "financial & fleet credit": "የፋይናንስ እና የተሽከርካሪ ብድር",
  "federal regulatory authority": "የፌዴራል ተቆጣጣሪ ባለሥልጣን",
  "expressway & highway authority": "የፈጣን መንገዶች አስተዳደር",
  "multimodal & maritime corridor": "መልቲሞዳል እና የባህር ትራንስፖርት ኮሪደር",
  "advocacy & lobby": "ውትወታ እና ጥብቅና",
  "legal & advocacy": "ሕግ እና ውትወታ",
  "industrial relations": "የኢንዱስትሪ ግንኙነት",
  "global linkages": "ዓለም አቀፍ ትስስር",
  "policy & regulatory": "ፖሊሲ እና ደንብ",
  "capacity building": "አቅም ግንባታ",
  "market & investment": "ገበያ እና ኢንቨስትመንት",
  "transport policy": "የትራንስፖርት ፖሊሲ",
  "secretariat directorate": "የሴክሬታሪያት ዳይሬክቶሬት",
  "board member": "የቦርድ አባል",
  "president": "ፕሬዝዳንት",
  "vice president": "ምክትል ፕሬዝዳንት",
  "secretary general": "ዋና ጸሐፊ",
  "ministry of transport and logistics": "የትራንስፖርትና ሎጂስቲክስ ሚኒስቴር",
  "ethiopian roads administration": "የኢትዮጵያ መንገዶች አስተዳደር",
  "commercial bank of ethiopia": "የኢትዮጵያ ንግድ ባንክ",
  "ethiopian shipping and logistics": "የኢትዮጵያ የባህር ትራንስፖርትና ሎጂስቲክስ",
  "awash insurance company": "አዋሽ ኢንሹራንስ ኩባንያ",
  "nile insurance company": "ናይል ኢንሹራንስ ኩባንያ",
  "tsehay insurance s.c.": "ፀሐይ ኢንሹራንስ አ.ማ.",
  "africa insurance company": "አፍሪካ ኢንሹራንስ ኩባንያ",
  "global insurance company": "ግሎባል ኢንሹራንስ ኩባንያ",
  "equatorial business group": "ኢኳቶሪያል ቢዝነስ ግሩፕ",
  "ethiopian transport employers' federation": "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  "ethiopian transport employers federation": "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  "etef secretariat": "የኢትራአፌ ሴክሬታሪያት",
  "monday - friday: 8:30 am - 5:30 pm": "ከሰኞ - አርብ፡ ከጠዋቱ 2፡30 - ከሰዓት 11፡30",
  "apply now": "አሁን ያመልክቱ",
  "learn more": "ተጨማሪ ይመልከቱ",
  "promotion": "ልዩ ማስተዋወቂያ",
  "save": "አስቀምጥ",
  "save changes": "ለውጦችን አስቀምጥ",
  "save settings": "ቅንብሮችን አስቀምጥ",
  "cancel": "ሰርዝ",
  "close": "ዝጋ",
  "delete": "ሰርዝ",
  "edit": "አስተካክል",
  "refresh": "አድስ",
  "search": "ፈልግ",
  "all statuses": "ሁሉም ሁኔታዎች",
  "all categories": "ሁሉም ምድቦች",
  "loading...": "በመጫን ላይ...",
  "3 min read": "የ3 ደቂቃ ንባብ",
  "4 min read": "የ4 ደቂቃ ንባብ",
};

const GLOSSARY_AM_TO_EN: Record<string, string> = Object.fromEntries(
  Object.entries(GLOSSARY_EN_TO_AM).map(([en, am]) => [
    am.toLowerCase(),
    en.replace(/\b\w/g, (c) => c.toUpperCase()),
  ])
);

const memoryCache = new Map<string, string>();
let persistentCacheLoaded = false;
let persistentCache: Record<string, string> = {};

function loadCache(): void {
  if (persistentCacheLoaded || typeof localStorage === "undefined") return;
  persistentCacheLoaded = true;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) persistentCache = JSON.parse(raw) || {};
  } catch {
    persistentCache = {};
  }
}

function saveCache(): void {
  if (typeof localStorage === "undefined") return;
  try {
    const entries = Object.entries(persistentCache);
    if (entries.length > 1200) {
      persistentCache = Object.fromEntries(entries.slice(-1000));
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(persistentCache));
  } catch {
    // ignore storage quota
  }
}

export function isEthiopicText(text: string): boolean {
  return ETHIOPIC_RE.test(text);
}

export function needsTranslation(text: string, targetLang: Lang): boolean {
  const trimmed = String(text || "").trim();
  if (!trimmed || trimmed.length < 2) return false;
  if (/^(https?:\/\/|mailto:|tel:|\/|\+?\d[\d\s\-().+]+$)/.test(trimmed)) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(trimmed)) return false;
  if (targetLang === "አማ") {
    const withoutAcronyms = trimmed.replace(ACRONYM_STRIP_RE, "").trim();
    return LATIN_RE.test(withoutAcronyms);
  }
  return ETHIOPIC_RE.test(trimmed);
}

function lookupSync(text: string, targetLang: Lang): string | null {
  const trimmed = text.trim();
  if (!trimmed) return text;
  const cacheKey = `${targetLang}:${trimmed}`;
  if (memoryCache.has(cacheKey)) return memoryCache.get(cacheKey)!;
  loadCache();
  if (persistentCache[cacheKey]) {
    memoryCache.set(cacheKey, persistentCache[cacheKey]);
    return persistentCache[cacheKey];
  }
  const lower = trimmed.toLowerCase();
  if (targetLang === "አማ" && GLOSSARY_EN_TO_AM[lower]) {
    return GLOSSARY_EN_TO_AM[lower];
  }
  if (targetLang === "ENG" && GLOSSARY_AM_TO_EN[lower]) {
    return GLOSSARY_AM_TO_EN[lower];
  }
  return null;
}

function storeTranslation(sourceText: string, targetLang: Lang, translated: string): void {
  const cleanSrc = sourceText.trim();
  const cleanOut = translated.trim();
  if (!cleanSrc || !cleanOut) return;
  const key = `${targetLang}:${cleanSrc}`;
  memoryCache.set(key, cleanOut);
  loadCache();
  persistentCache[key] = cleanOut;
  saveCache();
}

async function clientDirectTranslate(
  text: string,
  sourceCode: "en" | "am",
  targetCode: "en" | "am"
): Promise<string> {
  try {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? window.setTimeout(() => ctrl.abort(), 3500) : null;
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceCode}&tl=${targetCode}&dt=t&q=${encodeURIComponent(
      text
    )}`;
    const r = await fetch(url, { signal: ctrl?.signal });
    if (timer !== null) window.clearTimeout(timer);
    if (r.ok) {
      const data = await r.json().catch(() => null);
      if (Array.isArray(data?.[0])) {
        const joined = data[0]
          .map((part: unknown) => (Array.isArray(part) ? String(part[0] || "") : ""))
          .join("")
          .trim();
        if (joined) return joined;
      }
    }
  } catch {
    // fallback to MyMemory below
  }

  try {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? window.setTimeout(() => ctrl.abort(), 3000) : null;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text.slice(0, 480)
    )}&langpair=${sourceCode}|${targetCode}`;
    const r = await fetch(url, { signal: ctrl?.signal });
    if (timer !== null) window.clearTimeout(timer);
    if (r.ok) {
      const data = await r.json().catch(() => null);
      const candidate = String(data?.responseData?.translatedText || "").trim();
      if (candidate && candidate !== text) return candidate;
    }
  } catch {
    // ignore offline errors
  }

  return text;
}

const sessionNoopCache = new Set<string>();
const inFlightBatchMap = new Map<string, Promise<string>>();
let backendCooldownUntil = 0;

function resolveInFlightChunks(uniquePending: string[], targetLang: Lang): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const toFetch: string[] = [];

  for (const src of uniquePending) {
    const cacheKey = `${targetLang}:${src}`;
    if (sessionNoopCache.has(cacheKey)) {
      result.set(src, src);
      continue;
    }
    if (!inFlightBatchMap.has(cacheKey)) {
      toFetch.push(src);
    }
  }

  const targetCode: "en" | "am" = targetLang === "አማ" ? "am" : "en";
  const sourceCode: "en" | "am" = targetLang === "አማ" ? "en" : "am";

  // Launch chunked requests only for strings not already in-flight
  for (let offset = 0; offset < toFetch.length; offset += 120) {
    const chunk = toFetch.slice(offset, offset + 120);
    const chunkPromise = (async () => {
      let resolvedChunk: string[] | null = null;

      if (Date.now() >= backendCooldownUntil) {
        try {
          const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
          const timer = ctrl ? window.setTimeout(() => ctrl.abort(), 5500) : null;
          const res = await fetch(`${API_BASE}/public/translate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              texts: chunk,
              sourceLang: sourceCode,
              targetLang: targetCode,
            }),
            signal: ctrl?.signal,
          });
          if (timer !== null) window.clearTimeout(timer);

          if (res.status === 429 || res.status >= 500) {
            // Back off backend calls for 60s on rate limit / transient error
            backendCooldownUntil = Date.now() + 60_000;
          } else if (res.ok) {
            const payload = await res.json().catch(() => null);
            if (Array.isArray(payload?.translations)) {
              resolvedChunk = chunk.map((src, k) => String(payload.translations[k] || src));
            }
          }
        } catch {
          backendCooldownUntil = Date.now() + 15_000;
        }
      }

      if (!resolvedChunk || resolvedChunk.every((val, idx) => val.trim() === chunk[idx].trim())) {
        const directResults: string[] = [];
        for (let i = 0; i < chunk.length; i += 6) {
          const sub = chunk.slice(i, i + 6);
          const translatedSub = await Promise.all(
            sub.map((item) => clientDirectTranslate(item, sourceCode, targetCode))
          );
          directResults.push(...translatedSub);
        }
        resolvedChunk = directResults;
      }

      const mapOut = new Map<string, string>();
      chunk.forEach((src, k) => {
        const cacheKey = `${targetLang}:${src}`;
        const translated = String(resolvedChunk?.[k] || "").trim();
        if (translated && translated !== src) {
          storeTranslation(src, targetLang, translated);
          mapOut.set(src, translated);
        } else {
          // Remember identical/untranslatable strings for this session so MutationObserver never re-requests them
          sessionNoopCache.add(cacheKey);
          mapOut.set(src, src);
        }
      });
      return mapOut;
    })();

    chunk.forEach((src) => {
      const cacheKey = `${targetLang}:${src}`;
      const p = chunkPromise
        .then((m) => m.get(src) ?? src)
        .finally(() => {
          if (inFlightBatchMap.get(cacheKey) === p) {
            inFlightBatchMap.delete(cacheKey);
          }
        });
      inFlightBatchMap.set(cacheKey, p);
    });
  }

  return Promise.all(
    uniquePending.map(async (src) => {
      if (result.has(src)) return [src, result.get(src)!] as const;
      const cacheKey = `${targetLang}:${src}`;
      const p = inFlightBatchMap.get(cacheKey);
      const val = p ? await p : src;
      return [src, val] as const;
    })
  ).then((entries) => new Map(entries));
}

export async function translateBatch(texts: string[], targetLang: Lang): Promise<string[]> {
  const out = texts.map((t) => String(t ?? ""));
  const pendingMap = new Map<string, number[]>();

  for (let i = 0; i < out.length; i++) {
    const raw = out[i].trim();
    if (!needsTranslation(raw, targetLang)) continue;
    const hit = lookupSync(raw, targetLang);
    if (hit) {
      out[i] = hit;
    } else if (!sessionNoopCache.has(`${targetLang}:${raw}`)) {
      const list = pendingMap.get(raw) || [];
      list.push(i);
      pendingMap.set(raw, list);
    }
  }

  const uniquePending = Array.from(pendingMap.keys());
  if (uniquePending.length === 0) return out;

  const resolvedMap = await resolveInFlightChunks(uniquePending, targetLang);
  uniquePending.forEach((src) => {
    const translated = resolvedMap.get(src);
    if (translated && translated !== src) {
      const indices = pendingMap.get(src) || [];
      indices.forEach((origIdx) => {
        out[origIdx] = translated;
      });
    }
  });

  return out;
}

export async function translateText(text: string, targetLang: Lang): Promise<string> {
  const res = await translateBatch([text], targetLang);
  return res[0] ?? text;
}

export async function translateMissingCounterparts(
  pairs: Array<{ eng: string; am: string }>,
  activeLang: Lang
): Promise<Array<{ eng: string; am: string }>> {
  const targetLang: Lang = activeLang === "አማ" ? "ENG" : "አማ";
  const sources = pairs.map((p) => (activeLang === "አማ" ? p.am : p.eng));
  const translated = await translateBatch(sources, targetLang);
  return pairs.map((p, idx) => {
    if (activeLang === "አማ") {
      return {
        am: p.am,
        eng: p.eng && p.eng.trim() && p.eng !== p.am ? p.eng : translated[idx] || p.am,
      };
    }
    return {
      eng: p.eng,
      am: p.am && p.am.trim() && p.am !== p.eng ? p.am : translated[idx] || p.eng,
    };
  });
}

const nodeOriginals = new WeakMap<Text, string>();
const attrOriginals = new WeakMap<Element, Record<string, string>>();
let isApplyingTreeTranslation = false;
let activeTreeSeq = 0;

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  if (el.closest("script, style, noscript, svg, code, pre, [data-no-translate='true']")) return true;
  const tag = el.tagName;
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "TEXTAREA") return true;
  if (tag === "OPTION" && el.closest("select[data-no-translate='true']")) return true;
  if (el.classList.contains("font-mono")) {
    const txt = (el.textContent || "").trim();
    if (/^(ETEF-\d+|[0-9a-f-]{8,}|https?:\/\/|\+?[\d\s()-]+|[\d,.]+)$/i.test(txt)) return true;
  }
  return false;
}

/**
 * Translates every visible text node, placeholder, title, and aria-label under `root`
 * into `targetLang`, preserving leading/trailing whitespace and original text mappings.
 */
export async function translateElementTree(root: HTMLElement, targetLang: Lang): Promise<void> {
  if (typeof document === "undefined" || !root) return;
  const seq = ++activeTreeSeq;

  const textEntries: Array<{ node: Text; leading: string; core: string; trailing: string }> = [];
  const attrEntries: Array<{ el: Element; attr: string; core: string }> = [];

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let current: Node | null;
  while ((current = walker.nextNode())) {
    const textNode = current as Text;
    if (shouldSkipElement(textNode.parentElement)) continue;

    const currentVal = textNode.nodeValue || "";
    const original = nodeOriginals.get(textNode) ?? currentVal;
    if (!nodeOriginals.has(textNode)) {
      nodeOriginals.set(textNode, original);
    }

    const match = original.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const leading = match?.[1] || "";
    const core = match?.[2] || "";
    const trailing = match?.[3] || "";

    if (!core) continue;

    // If switching back to original script, restore original cleanly without an API call
    if (!needsTranslation(core, targetLang)) {
      if (currentVal !== original && (needsTranslation(currentVal.trim(), targetLang) || currentVal.trim() !== core)) {
        // Restore original if original is already in targetLang
        if (!needsTranslation(core, targetLang)) {
          textEntries.push({ node: textNode, leading, core, trailing });
        }
      }
      continue;
    }

    textEntries.push({ node: textNode, leading, core, trailing });
  }

  root.querySelectorAll<HTMLElement>("[placeholder], [title], [aria-label]").forEach((el) => {
    if (shouldSkipElement(el)) return;
    let saved = attrOriginals.get(el);
    if (!saved) {
      saved = {};
      attrOriginals.set(el, saved);
    }
    (["placeholder", "title", "aria-label"] as const).forEach((attr) => {
      const val = el.getAttribute(attr);
      if (!val) return;
      if (saved![attr] === undefined) saved![attr] = val;
      const orig = saved![attr].trim();
      if (orig && (needsTranslation(orig, targetLang) || val.trim() !== orig)) {
        attrEntries.push({ el, attr, core: orig });
      }
    });
  });

  const allSources = [
    ...textEntries.map((e) => e.core),
    ...attrEntries.map((e) => e.core),
  ];
  if (allSources.length === 0) return;

  const translatedAll = await translateBatch(allSources, targetLang);
  if (seq !== activeTreeSeq) return;

  isApplyingTreeTranslation = true;
  try {
    let idx = 0;
    for (const entry of textEntries) {
      const translatedCore = translatedAll[idx++] || entry.core;
      const nextValue = `${entry.leading}${translatedCore}${entry.trailing}`;
      if (entry.node.isConnected && entry.node.nodeValue !== nextValue) {
        entry.node.nodeValue = nextValue;
      }
    }
    for (const entry of attrEntries) {
      const translatedAttr = translatedAll[idx++] || entry.core;
      if (entry.el.isConnected && entry.el.getAttribute(entry.attr) !== translatedAttr) {
        entry.el.setAttribute(entry.attr, translatedAttr);
      }
    }
  } finally {
    isApplyingTreeTranslation = false;
  }
}

export async function translatePublicPageDom(root: HTMLElement, targetLang: Lang): Promise<void> {
  return translateElementTree(root, targetLang);
}

let observerInstalled = false;
let debounceTimer: number | null = null;

/**
 * Automatically translates any dynamically rendered modals, dropdowns, tables, or views
 * appended anywhere inside document.body into the user's selected language.
 */
export function installGlobalAutoTranslator(): void {
  if (observerInstalled || typeof document === "undefined" || typeof MutationObserver === "undefined") return;
  observerInstalled = true;

  const schedulePass = () => {
    if (isApplyingTreeTranslation) return;
    if (debounceTimer !== null) window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      debounceTimer = null;
      if (!isApplyingTreeTranslation && document.body) {
        void translateElementTree(document.body, getCurrentLang());
      }
    }, 80);
  };

  const observer = new MutationObserver((mutations) => {
    if (isApplyingTreeTranslation) return;
    for (const m of mutations) {
      if (m.type === "childList" && m.addedNodes.length > 0) {
        schedulePass();
        return;
      }
    }
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }
}
