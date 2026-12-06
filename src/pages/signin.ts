import { renderNavbar, renderFooter } from "../layout";
import type { Lang } from "../i18n";

export function renderSignin(lang: Lang, pathname: string = "/signin"): string {
  const isAm = lang === "አማ";
  const activePath = pathname || (typeof window !== "undefined" ? window.location.pathname : "/signin");
  const isSignup = ["/signup", "/sign-up", "/register", "/membership", "/memberships"].includes(activePath);
  const pathForNav = isSignup ? "/signup" : "/signin";
  const hasMemberSession =
    typeof window !== "undefined" &&
    Boolean(localStorage.getItem("etef_member_token") && localStorage.getItem("etef_member_user"));

  if (!isSignup && hasMemberSession) {
    return `
      <main class="figma-auth font-sans bg-[#f8fafc] min-h-dvh p-0">
        <div id="member-portal-view" class="w-full">
          <div class="bg-white rounded-[3px] border border-slate-200 p-8 text-center text-slate-600 max-w-md mx-auto my-12">
            <div class="w-10 h-10 border-4 border-[#00158a] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p class="text-xs font-semibold">${isAm ? "የአባላት ፖርታል በመጫን ላይ ነው..." : "Loading ETEF Member Portal..."}</p>
          </div>
        </div>
      </main>
    `;
  }

  return `
    ${renderNavbar(pathForNav, lang)}

    <main class="figma-auth font-sans bg-[#f0f7fe] min-h-[calc(100vh-200px)] py-8 sm:py-14">
      <!-- DYNAMIC AUTH & MEMBER PORTAL ROOT -->
      <div id="member-portal-view" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-white rounded-[10px] border border-slate-200/90 shadow-xl p-8 sm:p-12 text-center text-slate-600 max-w-xl mx-auto">
          <div class="w-12 h-12 border-4 border-[#00158a] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p class="text-sm font-semibold">${isAm ? "የአባላት ፖርታል በመጫን ላይ ነው..." : "Loading ETEF Member Portal..."}</p>
        </div>
      </div>
    </main>

    ${renderFooter(lang)}
  `;
}

export default {
  title: (lang: Lang, pathname?: string) => {
    const activePath = pathname || (typeof window !== "undefined" ? window.location.pathname : "/signin");
    const isSignup = ["/signup", "/sign-up", "/register", "/membership", "/memberships"].includes(activePath);
    if (isSignup) {
      return lang === "አማ"
        ? "ለአባልነት ይመዝገቡ | የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን"
        : "Sign Up For Membership | Ethiopian Transport Employers Federation";
    }
    return lang === "አማ"
      ? "የአባላት ፖርታልና መግቢያ | የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን"
      : "Member Portal & Sign In - Ethiopian Transport Employers Federation";
  },
  markup: (lang: Lang, pathname?: string) => renderSignin(lang, pathname),
};
