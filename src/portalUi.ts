export type FlashToastType = "success" | "error" | "warning" | "info";

const openModalStack: HTMLElement[] = [];

function syncModalLocks(): void {
  if (typeof document === "undefined") return;
  const topModal = openModalStack.length ? openModalStack[openModalStack.length - 1] : null;
  const backToTop = document.getElementById("scroll-to-top") || document.getElementById("globalBackToTop");

  if (topModal) {
    document.documentElement.classList.add("modal-open");
    document.body.classList.add("modal-open");
    document.documentElement.style.setProperty("overflow", "hidden", "important");
    document.documentElement.style.setProperty("overflow-y", "hidden", "important");
    document.body.style.setProperty("overflow", "hidden", "important");
    document.body.style.setProperty("overflow-y", "hidden", "important");
    try {
      (window as any).lenis?.stop();
    } catch {
      // ignore
    }
    Array.from(document.body.children).forEach((child) => {
      const el = child as HTMLElement;
      if (el === topModal || el.contains(topModal) || el.id === "etef-flash-toast-stack") {
        if (el.hasAttribute("data-etef-modal-locked")) {
          el.removeAttribute("inert");
          el.removeAttribute("aria-hidden");
          el.removeAttribute("data-etef-modal-locked");
        }
      } else {
        el.setAttribute("inert", "");
        el.setAttribute("aria-hidden", "true");
        el.setAttribute("data-etef-modal-locked", "1");
      }
    });
    if (backToTop) {
      backToTop.style.pointerEvents = "none";
      backToTop.style.visibility = "hidden";
    }
  } else {
    document.documentElement.classList.remove("modal-open");
    document.body.classList.remove("modal-open");
    document.documentElement.style.removeProperty("overflow");
    document.documentElement.style.removeProperty("overflow-y");
    document.body.style.removeProperty("overflow");
    document.body.style.removeProperty("overflow-y");
    Array.from(document.body.children).forEach((child) => {
      const el = child as HTMLElement;
      if (el.hasAttribute("data-etef-modal-locked")) {
        el.removeAttribute("inert");
        el.removeAttribute("aria-hidden");
        el.removeAttribute("data-etef-modal-locked");
      }
    });
    if (backToTop) {
      const shouldShow = (window.scrollY || window.pageYOffset || 0) > 80;
      backToTop.style.pointerEvents = shouldShow ? "" : "none";
      backToTop.style.visibility = shouldShow ? "visible" : "hidden";
      backToTop.classList.toggle("hidden", !shouldShow);
      backToTop.classList.toggle("flex", shouldShow);
      backToTop.classList.toggle("opacity-0", !shouldShow);
      backToTop.classList.toggle("pointer-events-none", !shouldShow);
    }
    try {
      const isAdmin = document.documentElement.classList.contains("etef-admin-route");
      const isMember = document.documentElement.classList.contains("etef-member-portal");
      if (!isAdmin && !isMember) (window as any).lenis?.start();
    } catch {
      // ignore
    }
  }
}

export function acquireModalLock(modalEl: HTMLElement): () => void {
  if (!openModalStack.includes(modalEl)) {
    openModalStack.push(modalEl);
  }
  syncModalLocks();
  return () => {
    const idx = openModalStack.indexOf(modalEl);
    if (idx !== -1) openModalStack.splice(idx, 1);
    syncModalLocks();
  };
}

export function requestModalCloseWithGuard(opts: {
  isAm?: boolean;
  title?: string;
  message?: string;
  agreeLabel?: string;
  onConfirmClose: () => void | Promise<void>;
}): void {
  const { isAm = false, onConfirmClose } = opts;
  document.getElementById("etef-modal-incomplete-guard")?.remove();

  const overlay = document.createElement("div");
  overlay.id = "etef-modal-incomplete-guard";
  overlay.className =
    "fixed inset-0 z-[100050] bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");

  const title =
    opts.title ||
    (isAm ? "ድርጊቱ ገና አልተጠናቀቀም" : "Action Not Completed");
  const message =
    opts.message ||
    (isAm
      ? "በዚህ መስኮት ውስጥ ያለው ተግባር ገና አልተጠናቀቀም ወይም አልተላከም። መስኮቱን አሁን መዝጋት ያልተቀመጠውን መረጃ ያጠፋል። ለመዝጋት ከታች ያለውን ስምምነት ያረጋግጡ ወይም ድርጊቱን ይጨርሱ።"
      : "The required action inside this dialog has not been completed yet. Closing before completion will discard unsaved progress. You must agree below to discard and close, or continue completing the action.");
  const agreeText =
    opts.agreeLabel ||
    (isAm
      ? "ተግባሩ እንዳልተጠናቀቀ ተረድቻለሁ፤ ለውጦቹን ትቼ ለመዝጋት እስማማለሁ።"
      : "I understand this action is not completed and agree to discard changes and close.");

  overlay.innerHTML = `
    <div class="bg-white border border-slate-200 rounded-[3px] shadow-2xl w-full max-w-md overflow-hidden">
      <div class="px-5 py-3.5 bg-[#00158a] text-white flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="w-7 h-7 rounded-[3px] bg-white/15 text-amber-300 flex items-center justify-center shrink-0">
            <i class="fa-solid fa-triangle-exclamation text-xs"></i>
          </span>
          <h3 class="text-sm font-bold truncate">${title}</h3>
        </div>
        <button type="button" id="etef-inc-guard-x" class="w-7 h-7 rounded-[3px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border-0 cursor-pointer shrink-0" aria-label="${isAm ? "ተመለስ" : "Return to dialog"}">
          <i class="fa-solid fa-xmark text-xs"></i>
        </button>
      </div>
      <div class="p-5 space-y-4 text-xs text-slate-700 leading-relaxed">
        <p>${message}</p>
        <label class="flex items-start gap-2.5 p-3 rounded-[3px] border border-slate-200 bg-slate-50 cursor-pointer select-none">
          <input type="checkbox" id="etef-inc-guard-cb" class="mt-0.5 rounded-[3px] border-slate-300 text-[#00158a] focus:ring-[#00158a] cursor-pointer" />
          <span class="font-semibold text-slate-900">${agreeText}</span>
        </label>
        <div id="etef-inc-guard-err" class="hidden p-2.5 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-[11px] font-semibold" role="alert"></div>
      </div>
      <div class="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
        <button type="button" id="etef-inc-guard-continue" class="px-3.5 py-2 rounded-[3px] border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer">
          ${isAm ? "ተመልሰህ ጨርስ" : "Continue Action"}
        </button>
        <button type="button" id="etef-inc-guard-confirm" class="px-4 py-2 rounded-[3px] bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
          ${isAm ? "ተስማምቻለሁ፣ ዝጋ" : "Agree & Close"}
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  const releaseLock = acquireModalLock(overlay);

  const dismissGuard = () => {
    releaseLock();
    overlay.remove();
  };

  const cb = overlay.querySelector<HTMLInputElement>("#etef-inc-guard-cb")!;
  const errEl = overlay.querySelector<HTMLElement>("#etef-inc-guard-err")!;
  cb.addEventListener("change", () => {
    if (cb.checked) errEl.classList.add("hidden");
  });

  overlay.querySelector("#etef-inc-guard-x")?.addEventListener("click", dismissGuard);
  overlay.querySelector("#etef-inc-guard-continue")?.addEventListener("click", dismissGuard);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      showFlashToast(
        isAm ? "እባክዎ መስኮቱን ለመዝጋት አዝራሮቹን ይጠቀሙ።" : "Use the buttons inside this dialog to continue or agree to close.",
        "info"
      );
    }
  });

  overlay.querySelector<HTMLButtonElement>("#etef-inc-guard-confirm")?.addEventListener("click", async (e) => {
    if (!cb.checked) {
      const errMsg = isAm
        ? "ድርጊቱ ሳይጠናቀቅ ለመዝጋት እባክዎ የስምምነት ሳጥኑን ይምረጡ።"
        : "Action is not completed. Tick the confirmation box to agree before closing.";
      errEl.textContent = errMsg;
      errEl.classList.remove("hidden");
      showFlashToast(errMsg, "error");
      cb.focus();
      return;
    }
    const btn = e.currentTarget as HTMLButtonElement;
    btn.disabled = true;
    dismissGuard();
    await onConfirmClose();
  });
}

export async function safeParseJson(res: Response): Promise<any> {
  const text = await res.text().catch(() => "");
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { message: text.slice(0, 200) };
  }
}

type AuthLeaveGuard = (
  targetLabel: string,
  onProceedWithoutSignOut: () => void,
  onAfterSignOut: () => void
) => void;

let activeLeaveGuard: AuthLeaveGuard | null = null;

function ensureToastStack(): HTMLElement {
  let stack = document.getElementById("etef-flash-toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "etef-flash-toast-stack";
    stack.setAttribute("aria-live", "polite");
  }
  stack.className =
    "fixed top-4 right-4 z-[2147483640] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none";
  stack.style.position = "fixed";
  stack.style.top = "1rem";
  stack.style.right = "1rem";
  stack.style.zIndex = "2147483640";
  stack.style.pointerEvents = "none";
  if (stack.parentElement !== document.body || document.body.lastElementChild !== stack) {
    document.body.appendChild(stack);
  }
  return stack;
}

export function inferToastType(message: string): FlashToastType {
  const lower = message.toLowerCase();
  if (
    /fail|error|invalid|unable|cannot|could not|incorrect|required|must |expired|denied|missing|not match|rejected|blocked|suspended/.test(
      lower
    )
  ) {
    return "error";
  }
  if (/warning|attention|paused|closed|past deadline|revision|unsaved/.test(lower)) {
    return "warning";
  }
  if (/switched|copied|loaded|refreshed|marked as read|downloading|opening/.test(lower)) {
    return "info";
  }
  return "success";
}

export function showFlashToast(
  message: string,
  type?: FlashToastType,
  durationMs = 4600
): void {
  if (typeof document === "undefined" || !message) return;
  const resolvedType = type || inferToastType(message);
  const stack = ensureToastStack();

  const styleMap: Record<
    FlashToastType,
    { border: string; iconBg: string; icon: string; badge: string }
  > = {
    success: {
      border: "border-l-4 border-l-emerald-600 border-slate-200",
      iconBg: "bg-emerald-50 text-emerald-700",
      icon: "fa-solid fa-circle-check",
      badge: "Success",
    },
    error: {
      border: "border-l-4 border-l-rose-600 border-rose-200",
      iconBg: "bg-rose-50 text-rose-700",
      icon: "fa-solid fa-circle-exclamation",
      badge: "Action Needed",
    },
    warning: {
      border: "border-l-4 border-l-amber-500 border-amber-200",
      iconBg: "bg-amber-50 text-amber-700",
      icon: "fa-solid fa-triangle-exclamation",
      badge: "Notice",
    },
    info: {
      border: "border-l-4 border-l-[#00158a] border-slate-200",
      iconBg: "bg-blue-50 text-[#00158a]",
      icon: "fa-solid fa-circle-info",
      badge: "Info",
    },
  };

  const s = styleMap[resolvedType];
  const item = document.createElement("div");
  item.setAttribute("role", "status");
  item.className = `pointer-events-auto bg-white ${s.border} border rounded-[3px] shadow-lg px-3.5 py-2.5 flex items-start gap-2.5 transition-all duration-200 translate-y-0 opacity-100`;

  const iconWrap = document.createElement("span");
  iconWrap.className = `w-7 h-7 rounded-[3px] ${s.iconBg} flex items-center justify-center shrink-0 text-xs mt-0.5`;
  iconWrap.innerHTML = `<i class="${s.icon}"></i>`;

  const body = document.createElement("div");
  body.className = "min-w-0 flex-1";
  const titleEl = document.createElement("div");
  titleEl.className = "text-[10px] font-extrabold uppercase tracking-wider text-slate-400";
  titleEl.textContent = s.badge;
  const msgEl = document.createElement("div");
  msgEl.className = "text-xs font-semibold text-slate-800 leading-snug break-words mt-0.5";
  msgEl.textContent = message;
  body.appendChild(titleEl);
  body.appendChild(msgEl);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className =
    "text-slate-400 hover:text-slate-700 p-1 rounded-[3px] bg-transparent border-0 cursor-pointer shrink-0";
  closeBtn.setAttribute("aria-label", "Dismiss notification");
  closeBtn.innerHTML = '<i class="fa-solid fa-xmark text-xs"></i>';

  const dismiss = () => {
    item.style.opacity = "0";
    item.style.transform = "translateY(-6px)";
    window.setTimeout(() => item.remove(), 180);
  };

  closeBtn.addEventListener("click", dismiss);
  item.appendChild(iconWrap);
  item.appendChild(body);
  item.appendChild(closeBtn);
  stack.appendChild(item);

  window.setTimeout(dismiss, durationMs);
}

export interface LeaveConfirmOptions {
  mode: "signout" | "leave";
  isAm?: boolean;
  portalLabel?: string;
  targetLabel?: string;
  onConfirmSignOut: () => void | Promise<void>;
  onContinueWithoutSignOut?: () => void;
}

export function openLeaveAuthConfirmModal(opts: LeaveConfirmOptions): void {
  const {
    mode,
    isAm = false,
    portalLabel = isAm ? "የተረጋገጠ ክፍለ-ጊዜ" : "Authenticated Session",
    targetLabel,
    onConfirmSignOut,
    onContinueWithoutSignOut,
  } = opts;

  document.getElementById("etef-auth-leave-modal")?.remove();

  const overlay = document.createElement("div");
  overlay.id = "etef-auth-leave-modal";
  overlay.className =
    "fixed inset-0 z-[10000] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");

  const title =
    mode === "signout"
      ? isAm
        ? "ከአካውንት መውጣትን ያረጋግጡ"
        : "Confirm Sign Out & Session Exit"
      : isAm
      ? "ከተረጋገጠ ገጽ መውጣት"
      : "Leaving Authenticated Portal";

  const description =
    mode === "signout"
      ? isAm
        ? `ከ${portalLabel} በጥንቃቄ ለመውጣት ተዘጋጅተዋል። አንዴ ከወጡ በኋላ ያልተቀመጡ ለውጦች ሊጠፉ ይችላሉ፤ እንደገና ለመጠቀም በድጋሚ መግባት ይኖርብዎታል።`
        : `You are leaving your ${portalLabel}. Signing out ends your active session on this device, and any unsaved edits will be discarded.`
      : isAm
      ? `ከተረጋገጠው የ${portalLabel} ገጽ ወደ ${targetLabel || "ህዝባዊ ገጽ"} ሊሄዱ ነው። ከስርዓቱ በጥንቃቄ ወጥተው ለመሄድ ከታች ያለውን ስምምነት ያረጋግጡ ወይም በገጹ ላይ ይቆዩ።`
      : `You are about to leave the ${portalLabel}${targetLabel ? ` for ${targetLabel}` : ""}. Confirm your agreement before signing out, or stay on this page.`;

  overlay.innerHTML = `
    <div class="bg-white border border-slate-200 rounded-[3px] shadow-2xl w-full max-w-md overflow-hidden">
      <div class="px-5 py-3.5 bg-[#00158a] text-white flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="w-7 h-7 rounded-[3px] bg-white/15 text-amber-300 flex items-center justify-center shrink-0">
            <i class="fa-solid fa-shield-halved text-xs"></i>
          </span>
          <h3 class="text-sm font-bold truncate">${title}</h3>
        </div>
        <button type="button" id="etef-leave-close" class="w-7 h-7 rounded-[3px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border-0 cursor-pointer shrink-0" aria-label="Close">
          <i class="fa-solid fa-xmark text-xs"></i>
        </button>
      </div>
      <div class="p-5 space-y-4 text-xs text-slate-600 leading-relaxed">
        <p>${description}</p>
        <label class="flex items-start gap-2.5 p-3 rounded-[3px] border border-slate-200 bg-slate-50 cursor-pointer select-none">
          <input type="checkbox" id="etef-leave-agree-cb" class="mt-0.5 rounded-[3px] border-slate-300 text-[#00158a] focus:ring-[#00158a] cursor-pointer" />
          <span class="font-semibold text-slate-800">
            ${
              isAm
                ? "መረጃውን ተረድቻለሁ፤ ክፍለ-ጊዜዬን አቋርጦ ከተረጋገጠው ገጽ እንዲያስወጣኝ እስማማለሁ።"
                : "I understand and agree to end my authenticated session and sign out before leaving."
            }
          </span>
        </label>
        <div id="etef-leave-val-err" class="hidden p-2.5 rounded-[3px] border border-rose-200 bg-rose-50 text-rose-800 text-[11px] font-semibold" role="alert"></div>
      </div>
      <div class="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-end gap-2">
        <button type="button" id="etef-leave-cancel" class="px-3.5 py-2 rounded-[3px] border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer">
          ${isAm ? "ተመለስ እና እዚህ ቆይ" : "Stay on Page"}
        </button>
        ${
          mode === "leave" && onContinueWithoutSignOut
            ? `<button type="button" id="etef-leave-keep-session" class="px-3.5 py-2 rounded-[3px] border border-[#00158a] bg-white hover:bg-[#eef5fd] text-[#00158a] text-xs font-bold cursor-pointer">
                 ${isAm ? "ሳልወጣ ክፈት" : "Open Page (Keep Session)"}
               </button>`
            : ""
        }
        <button type="button" id="etef-leave-confirm-signout" class="px-4 py-2 rounded-[3px] bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
          ${isAm ? "ተስማምቻለሁ፣ ውጣ" : "Agree & Sign Out"}
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  const releaseLock = acquireModalLock(overlay);

  const close = () => {
    releaseLock();
    overlay.remove();
  };
  const checkbox = overlay.querySelector<HTMLInputElement>("#etef-leave-agree-cb")!;
  const valErr = overlay.querySelector<HTMLElement>("#etef-leave-val-err")!;

  overlay.querySelector("#etef-leave-close")?.addEventListener("click", close);
  overlay.querySelector("#etef-leave-cancel")?.addEventListener("click", close);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      showFlashToast(
        isAm ? "ለመዝጋት የመዝጊያ አዝራሩን (×) ይጠቀሙ።" : "Use the Close button (×) or Stay on Page button to dismiss.",
        "info"
      );
    }
  });

  checkbox.addEventListener("change", () => {
    if (checkbox.checked) valErr.classList.add("hidden");
  });

  overlay.querySelector("#etef-leave-keep-session")?.addEventListener("click", () => {
    close();
    onContinueWithoutSignOut?.();
  });

  overlay
    .querySelector<HTMLButtonElement>("#etef-leave-confirm-signout")
    ?.addEventListener("click", async (e) => {
      if (!checkbox.checked) {
        const msg = isAm
          ? "ከመውጣትዎ በፊት እባክዎ የስምምነት ሳጥኑን ይምረጡ።"
          : "You must tick the agreement checkbox before the system signs you out.";
        valErr.textContent = msg;
        valErr.classList.remove("hidden");
        showFlashToast(msg, "error");
        checkbox.focus();
        return;
      }
      const btn = e.currentTarget as HTMLButtonElement;
      btn.disabled = true;
      close();
      await onConfirmSignOut();
    });
}

export function setAuthNavigationGuard(guard: AuthLeaveGuard | null): void {
  activeLeaveGuard = guard;
}

export function runWithAuthNavigationGuard(
  targetLabel: string,
  proceedDirect: () => void
): void {
  if (!activeLeaveGuard) {
    proceedDirect();
    return;
  }
  activeLeaveGuard(targetLabel, proceedDirect, proceedDirect);
}

export function installAuthPageLeaveGuard(opts: {
  container: HTMLElement;
  isAm: () => boolean;
  portalLabel: string;
  isActiveRoute: () => boolean;
  performSignOut: () => Promise<void> | void;
  navigateTo: (url: string, newTab?: boolean) => void;
}): () => void {
  const { container, isAm, portalLabel, isActiveRoute, performSignOut, navigateTo } = opts;
  let bypassGuard = false;
  let lastProtectedHref = window.location.pathname + window.location.search;

  const triggerLeavePrompt = (
    targetLabel: string,
    proceedKeepSession: () => void,
    proceedAfterSignOut: () => void
  ) => {
    openLeaveAuthConfirmModal({
      mode: "leave",
      isAm: isAm(),
      portalLabel,
      targetLabel,
      onContinueWithoutSignOut: () => {
        bypassGuard = true;
        setAuthNavigationGuard(null);
        proceedKeepSession();
        window.setTimeout(() => {
          bypassGuard = false;
        }, 300);
      },
      onConfirmSignOut: async () => {
        bypassGuard = true;
        setAuthNavigationGuard(null);
        await performSignOut();
        proceedAfterSignOut();
      },
    });
  };

  setAuthNavigationGuard((targetName, proceedKeepSession, onAfterSignOut) => {
    triggerLeavePrompt(targetName || (isAm() ? "ሌላ ገጽ" : "another page"), proceedKeepSession, onAfterSignOut);
  });

  // Guard links marked as leaving the authenticated shell (Public Website / Live Site)
  const onContainerClick = (e: Event) => {
    const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
      "a[data-auth-leave-link]"
    );
    if (!link || bypassGuard) return;
    e.preventDefault();
    e.stopPropagation();
    const href = link.getAttribute("href") || "/";
    const openNewTab = link.getAttribute("target") === "_blank";
    const targetName = link.dataset.leaveLabel || (isAm() ? "ዋና ድረ-ገጽ" : "Public Website");
    triggerLeavePrompt(
      targetName,
      () => navigateTo(href, openNewTab),
      () => navigateTo(href, false)
    );
  };
  container.addEventListener("click", onContainerClick, true);

  // Guard browser Back/Forward when leaving authenticated route
  const onPopState = () => {
    if (bypassGuard) return;
    if (!isActiveRoute()) {
      const intended = window.location.pathname + window.location.search + window.location.hash;
      window.history.pushState(null, "", lastProtectedHref);
      triggerLeavePrompt(
        intended,
        () => navigateTo(intended, false),
        () => navigateTo(intended, false)
      );
    } else {
      lastProtectedHref = window.location.pathname + window.location.search;
    }
  };
  window.addEventListener("popstate", onPopState);

  // Warn user before closing/reloading tab from authenticated session
  const onBeforeUnload = (e: BeforeUnloadEvent) => {
    if (bypassGuard || !isActiveRoute()) return;
    e.preventDefault();
    e.returnValue = "";
  };
  window.addEventListener("beforeunload", onBeforeUnload);

  return () => {
    bypassGuard = true;
    setAuthNavigationGuard(null);
    container.removeEventListener("click", onContainerClick, true);
    window.removeEventListener("popstate", onPopState);
    window.removeEventListener("beforeunload", onBeforeUnload);
  };
}

export function openExternalRedirectModal(opts: {
  url: string;
  partnerName?: string;
  isAm?: boolean;
}): void {
  const { url, partnerName, isAm = false } = opts;
  if (!/^https?:\/\//i.test(url)) return;
  document.getElementById("etef-external-redirect-modal")?.remove();

  const overlay = document.createElement("div");
  overlay.id = "etef-external-redirect-modal";
  overlay.className =
    "fixed inset-0 z-[100040] bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");

  const card = document.createElement("div");
  card.className =
    "bg-white border border-slate-200 rounded-[3px] shadow-2xl w-full max-w-md overflow-hidden";

  const header = document.createElement("div");
  header.className = "px-5 py-3.5 bg-[#00158a] text-white flex items-center justify-between gap-3";
  header.innerHTML = `
    <div class="flex items-center gap-2.5 min-w-0">
      <span class="w-7 h-7 rounded-[3px] bg-white/15 text-blue-200 flex items-center justify-center shrink-0">
        <i class="fa-solid fa-arrow-up-right-from-square text-xs"></i>
      </span>
      <h3 class="text-sm font-bold truncate"></h3>
    </div>
    <button type="button" data-ext-close class="w-7 h-7 rounded-[3px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border-0 cursor-pointer shrink-0" aria-label="${isAm ? "ዝጋ" : "Close"}">
      <i class="fa-solid fa-xmark text-xs"></i>
    </button>
  `;
  header.querySelector("h3")!.textContent = isAm ? "ከኢትራአፌ ድረ-ገጽ እየወጡ ነው" : "Leaving ETEF Website";

  const body = document.createElement("div");
  body.className = "p-5 space-y-3 text-xs text-slate-700 leading-relaxed";
  const msgP = document.createElement("p");
  const targetLabel = partnerName || url;
  msgP.textContent = isAm
    ? `የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን (ኢትራአፌ) ድረ-ገጽን ለቀው ወደ "${targetLabel}" የውጭ ድረ-ገጽ ሊሄዱ ነው። በአዲስ መስኮት ለመቀጠል እርግጠኛ ነዎት?`
    : `You are about to leave the Ethiopian Transport Employers' Federation (ETEF) website and navigate to the official external website of ${targetLabel}.`;

  const urlBox = document.createElement("div");
  urlBox.className =
    "px-3 py-2 rounded-[3px] bg-slate-50 border border-slate-200 font-mono text-[11px] text-[#00158a] break-all";
  urlBox.textContent = url;

  body.appendChild(msgP);
  body.appendChild(urlBox);

  const footer = document.createElement("div");
  footer.className = "px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2";
  footer.innerHTML = `
    <button type="button" data-ext-close class="px-3.5 py-2 rounded-[3px] border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"></button>
    <button type="button" data-ext-continue class="px-4 py-2 rounded-[3px] bg-[#00158a] hover:bg-[#00116e] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"></button>
  `;
  footer.querySelector("[data-ext-close]")!.textContent = isAm ? "እዚህ ይቆዩ" : "Stay on ETEF";
  footer.querySelector("[data-ext-continue]")!.innerHTML = `<span>${
    isAm ? "ወደ ውጭ ድረ-ገጽ ቀጥል" : "Continue to Website"
  }</span> <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>`;

  card.appendChild(header);
  card.appendChild(body);
  card.appendChild(footer);
  overlay.appendChild(card);
  document.body.appendChild(overlay);

  const releaseLock = acquireModalLock(overlay);
  const close = () => {
    releaseLock();
    overlay.remove();
  };

  overlay.querySelectorAll("[data-ext-close]").forEach((el) => {
    el.addEventListener("click", close);
  });
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      showFlashToast(
        isAm ? "እባክዎ ለመቀጠል ወይም ለመቆየት አዝራሮቹን ይጠቀሙ።" : "Choose Continue to Website or Stay on ETEF to close.",
        "info"
      );
    }
  });
  overlay.querySelector("[data-ext-continue]")?.addEventListener("click", () => {
    close();
    window.open(url, "_blank", "noopener,noreferrer");
  });
}
