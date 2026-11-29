import { renderSignin } from "./signin";
import type { Lang } from "../i18n";

export default {
  title: (lang: Lang) =>
    lang === "አማ"
      ? "ለአባልነት ይመዝገቡ | የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን"
      : "Sign Up For Membership | Ethiopian Transport Employers Federation",
  markup: (lang: Lang) => renderSignin(lang, "/signup"),
};
