// ETEF Bilingual Engine (English & Amharic)
export type Lang = "ENG" | "አማ";

const LANG_KEY = "etef_lang";

let listeners: ((lang: Lang) => void)[] = [];

export function getCurrentLang(): Lang {
  let resolved: Lang = "አማ";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "አማ" || saved === "ENG") {
      resolved = saved;
    }
  } catch {
    // fallback to Amharic default
  }
  if (typeof document !== "undefined") {
    document.documentElement.lang = resolved === "አማ" ? "am" : "en";
  }
  return resolved;
}

export function setCurrentLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
  if (typeof document !== "undefined") {
    document.documentElement.lang = lang === "አማ" ? "am" : "en";
  }
  listeners.forEach((fn) => fn(lang));
}

export function onLangChange(callback: (lang: Lang) => void): () => void {
  listeners.push(callback);
  return () => {
    listeners = listeners.filter((fn) => fn !== callback);
  };
}

// Common Shared UI Translations
export const commonText = {
  ENG: {
    nav: {
      home: "Home",
      about: "About Us",
      aboutSub: {
        history: "History",
        vision: "Vision",
        missionValues: "Mission & Value",
        service: "Service",
      },
      news: "News",
      services: "Services",
      servicesSub: {
        vacancies: "Vacancy",
        partnership: "Partnership",
        becomeMember: "Become Member",
        blogs: "Blogs",
        promotion: "Promotion",
      },
      partners: "Partners",
      faq: "FAQ",
      contact: "Contact Us",
      join: "Join as Member",
    },
    footer: {
      orgName: "ETHIOPIAN TRANSPORT",
      orgSub: "EMPLOYERS FEDERATION",
      desc: "The premier statutory national federation representing commercial transport employers across freight, public transport, taxi, and towing associations in Ethiopia. Certified May 12, 2018 (Ginbot 4, 2010 E.C.).",
      preTitle: "Official ETEF Platform",
      preHeading: "One federation. One trusted digital home.",
      connectBtn: "Connect with ETEF",
      exploreTitle: "EXPLORE",
      discoverTitle: "DISCOVER",
      connectTitle: "CONNECT",
      address: "Headquarters Shager City Building, 3rd Floor, B-No: 301 Akaki Kality, Addis Ababa Ethiopia",
      phone: "+251 980724573",
      email: "ethtransfed@gmail.com",
      support: "Contact Support",
      rights: "© 2026 Ethiopian Transport Employers Federation. All rights reserved.",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
    },
    langSelectTitle: "Select Language",
  },
  "አማ": {
    nav: {
      home: "መነሻ",
      about: "ስለ እኛ",
      aboutSub: {
        history: "የመመሥረት ታሪክ",
        vision: "ራዕይ",
        missionValues: "ተልዕኮ እና እሴቶች",
        service: "አገልግሎቶች",
      },
      news: "ዜና",
      services: "አገልግሎቶች",
      servicesSub: {
        vacancies: "ክፍት የሥራ ቦታ",
        partnership: "አጋርነት",
        becomeMember: "አባል ይሁኑ",
        blogs: "ብሎጎች / ዜና",
        promotion: "ማስተዋወቂያ",
      },
      partners: "አጋሮች",
      faq: "ተደጋጋሚ ጥያቄዎች",
      contact: "ያግኙን",
      join: "አባል ይሁኑ",
    },
    footer: {
      orgName: "የኢትዮጵያ ትራንስፖርት",
      orgSub: "አሠሪዎች ፌዴሬሽን",
      desc: "በኢትዮጵያ የንግድ ትራንስፖርት አሠሪዎችን፣ የደረቅ ጭነት፣ የሕዝብ ትራንስፖርት፣ የታክሲ እንዲሁም የመኪና መጎተትና ማንሳት ማኅበራትን የሚወክል ብሔራዊ ፌዴሬሽን። በሕግ የተመዘገበው ግንቦት 04 ቀን 2010 ዓ/ም ነው።",
      preTitle: "ይፋዊ የፌዴሬሽኑ መድረክ",
      preHeading: "አንድ ፌዴሬሽን። አንድ የታመነ የጋራ ድምፅ።",
      connectBtn: "ከፌዴሬሽኑ ጋር ይገናኙ",
      exploreTitle: "አስስ",
      discoverTitle: "አግኝ",
      connectTitle: "ያግኙን",
      address: "ዋናው መሥሪያ ቤት፤ ሸገር ሲቲ ሕንፃ፣ 3ኛ ፎቅ፣ ቢሮ ቁ. 301፣ አቃቂ ቃሊቲ፣ አዲስ አበባ ኢትዮጵያ",
      phone: "+251 980724573",
      email: "ethtransfed@gmail.com",
      support: "የድጋፍ አገልግሎት ያግኙ",
      rights: "© 2026 የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን። መብቱ በሕግ የተጠበቀ ነው።",
      privacy: "የግላዊነት ፖሊሲ",
      terms: "የአጠቃቀም ደንቦች",
    },
    langSelectTitle: "ቋንቋ ይምረጡ",
  },
};
