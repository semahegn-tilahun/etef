import { renderNavbar, renderFooter, renderMobileToc } from "../layout";
import type { Lang } from "../i18n";
import { resolvePartnerWebsite } from "../partnersData";

export interface ServiceDetailItem {
  id: string;
  categoryLabel: { ENG: string; "አማ": string };
  title: { ENG: string; "አማ": string };
  subtitle: { ENG: string; "አማ": string };
  tagline: { ENG: string; "አማ": string };
  bullets: { ENG: string; "አማ": string }[];
  image: string;
  badge: { ENG: string; "አማ": string };
  icon: string;
}

export const CORE_SERVICES: ServiceDetailItem[] = [
  {
    id: "advocacy-lobby",
    categoryLabel: {
      ENG: "Advocacy & Defense",
      "አማ": "የጥብቅና እና የሕግ ድጋፍ",
    },
    title: {
      ENG: "Legal Representation & Court Advocacy",
      "አማ": "የሕግ ውክልና እና የፍርድ ቤት ጥብቅና",
    },
    subtitle: {
      ENG: "Court Representation & Legal Support Desk",
      "አማ": "የፍርድ ቤት ውክልናና የሕግ ድጋፍ ዴስክ",
    },
    tagline: {
      ENG: '"To become a strong and influential representative within Ethiopia\'s transport sector."',
      "አማ": '«በኢትዮጵያ የትራንስፖርት ዘርፍ ውስጥ ጠንካራና ተፅዕኖ ፈጣሪ ተወካይ መሆን።»',
    },
    bullets: [
      {
        ENG: "Represents employers before judicial courts and administrative tribunals",
        "አማ": "አሠሪዎችን በፍርድ ቤቶች እና በአስተዳደራዊ ፍርድ ቤቶች/መድረኮች ይወክላል",
      },
      {
        ENG: "Provides comprehensive legal assistance regarding matters that may lead to disputes",
        "አማ": "ወደ አለመግባባት ሊያመሩ በሚችሉ ጉዳዮች ላይ የተሟላ የሕግ ድጋፍና ምክር ይሰጣል",
      },
      {
        ENG: "Strives to prevent conflicts and ensure their prompt resolution within the industry",
        "አማ": "ግጭቶችን ለመከላከልና በኢንዱስትሪው ውስጥ በፍጥነት እንዲፈቱ በትጋት ይሰራል",
      },
      {
        ENG: "Provides expert counsel on taxation, customs assessments, and commercial liabilities",
        "አማ": "በታክስ፣ በጉምሩክ ምዘናዎችና በንግድ ግዴታዎች ዙሪያ የባለሙያ ምክር ይሰጣል",
      },
      {
        ENG: "Defends member associations' rights during contractual or regulatory contentions",
        "አማ": "በውል ወይም በቁጥጥር አለመግባባቶች ወቅት የአባል ማኅበራትን ሕጋዊ መብት ያስከብራል",
      },
    ],
    image: "/images/advocacyh.webp",
    badge: { ENG: "Advocacy", "አማ": "ውክልና" },
    icon: "fa-scale-balanced",
  },
  {
    id: "industrial-relations",
    categoryLabel: {
      ENG: "Industrial Relations",
      "አማ": "የኢንዱስትሪ ግንኙነት",
    },
    title: {
      ENG: "Industrial Relations & Collective Bargaining",
      "አማ": "የሥራ ግንኙነት እና የኅብረት ስምምነት ድርድር",
    },
    subtitle: {
      ENG: "Bipartite & Tripartite Social Dialogue",
      "አማ": "የሁለትዮሽና የሶስትዮሽ ማኅበራዊ ውይይት",
    },
    tagline: {
      ENG: '"Fostering harmonious labor relations and safeguarding employers\' operational continuity."',
      "አማ": '«ሰላማዊ የሥራ ግንኙነትን ማጎልበት እና የአሠሪዎችን የሥራ ቀጣይነት ማስጠበቅ።»',
    },
    bullets: [
      {
        ENG: "Provides advice and represent the Employer during Collective Agreement negotiations",
        "አማ": "በኅብረት ስምምነት ድርድር ወቅት ለአሠሪው ምክር ይሰጣል እንዲሁም ይወክላል",
      },
      {
        ENG: "Facilitates peaceful tripartite social dialogue between government, employers, and labor unions",
        "አማ": "በመንግሥት፣ በአሠሪዎች እና በሠራተኛ ማኅበራት መካከል ሰላማዊ የሶስትዮሽ ማኅበራዊ ውይይት ያመቻቻል",
      },
      {
        ENG: "Assists member associations in drafting compliant internal employment regulations and codes",
        "አማ": "አባል ማኅበራት ተገቢውን የውስጥ የሥራ ደንብና መመሪያዎችን እንዲያዘጋጁ ያግዛል",
      },
      {
        ENG: "Mitigates workplace grievances and prevents disruptive industrial disputes",
        "አማ": "የሥራ ቦታ ቅሬታዎችን በማስታረቅ የኢንዱስትሪ አለመግባባቶች እንዳይከሰቱ ይከላከላል",
      },
      {
        ENG: "Advocates for fair wage structures, workplace safety, and balanced labor standards",
        "አማ": "ፍትሐዊ የደመወዝ ሥርዓት፣ የሥራ ቦታ ደህንነት እና ሚዛናዊ የሥራ ደረጃዎች እንዲሰፍኑ ይሟገታል",
      },
    ],
    image: "/images/Collective Bargaining & Social Dialogue.webp",
    badge: { ENG: "Dialogue", "አማ": "ውይይት" },
    icon: "fa-handshake",
  },
  {
    id: "global-linkages",
    categoryLabel: {
      ENG: "Global Linkages",
      "አማ": "ዓለም አቀፍ ትስስር",
    },
    title: {
      ENG: "Exhibitions, Symposiums & Industry Linkages",
      "አማ": "አውደ ርዕዮች፣ ሲምፖዚየሞች እና ዓለም አቀፍ ትስስር",
    },
    subtitle: {
      ENG: "National & Global Industry Linkages",
      "አማ": "አገር አቀፍና ዓለም አቀፍ የዘርፍ ትስስር",
    },
    tagline: {
      ENG: '"Connecting Ethiopian transport employers to regional markets, technology providers, and global federations."',
      "አማ": '«የኢትዮጵያ ትራንስፖርት አሠሪዎችን ከቀጣናዊ ገበያዎች፣ ከቴክኖሎጂ አቅራቢዎችና ከዓለም አቀፍ ፌዴሬሽኖች ጋር ማስተሳሰር።»',
    },
    bullets: [
      {
        ENG: "Conducts national and international Exhibitions and Symposiums",
        "አማ": "አገር አቀፍና ዓለም አቀፍ አውደ ርዕዮችን እና ሲምፖዚየሞችን ያካሂዳል",
      },
      {
        ENG: "Facilitates strategic linkages with international transport and logistics federations",
        "አማ": "ከዓለም አቀፍ የትራንስፖርትና ሎጂስቲክስ ፌዴሬሽኖች ጋር ስትራቴጂካዊ ትስስር ይፈጥራል",
      },
      {
        ENG: "Keeps employers exercising their legal right of organizing themselves to form associations",
        "አማ": "አሠሪዎች ማኅበራትን በማቋቋም የመደራጀት ሕጋዊ መብታቸውን እንዲያስከብሩ ያደርጋል",
      },
      {
        ENG: "Participates in bilateral and multilateral cross-border trade and transport conventions",
        "አማ": "በሁለትዮሽና በባለብዙ ወገን የድንበር ተሻጋሪ ንግድና ትራንስፖርት ስምምነቶች ላይ ይሳተፋል",
      },
      {
        ENG: "Promotes modern technology adoption and fleet modernization partnerships",
        "አማ": "ዘመናዊ ቴክኖሎጂዎችንና የተሽከርካሪዎችን እድሳት የሚያፋጥኑ አጋርነቶችን ያስፋፋል",
      },
    ],
    image: "/images/Exhibitions & Experience Sharing.webp",
    badge: { ENG: "Global", "አማ": "ዓለም አቀፍ" },
    icon: "fa-globe",
  },
  {
    id: "regulatory-reform",
    categoryLabel: {
      ENG: "Regulatory Reform",
      "አማ": "የሕግ ማሻሻያ",
    },
    title: {
      ENG: "Policy Input & Law Enactment",
      "አማ": "የፖሊሲ ግብአት እና የሕግ ማሻሻያ",
    },
    subtitle: {
      ENG: "Policy Input & Law Enactment",
      "አማ": "የፖሊሲ ግብአትና የሕግ ማርቀቅ ተሳትፎ",
    },
    tagline: {
      ENG: '"Shaping fair, modern, and business-enabling transport legislation and directives."',
      "አማ": '«ፍትሐዊ፣ ዘመናዊና ንግድን የሚያበረታቱ የትራንስፖርት ሕጎችና መመሪያዎችን ማሻሻል።»',
    },
    bullets: [
      {
        ENG: "Participates actively in drafting national policies, proclamations, and transport directives",
        "አማ": "በብሔራዊ ፖሊሲዎች፣ አዋጆች እና የትራንስፖርት መመሪያዎች ረቂቅ ዝግጅት ላይ በንቃት ይሳተፋል",
      },
      {
        ENG: "Provides input on legislative amendments to protect employers' constitutional rights",
        "አማ": "የአሠሪዎችን ሕገ-መንግሥታዊ መብቶች ለማስጠበቅ በሕግ ማሻሻያዎች ላይ ጠቃሚ ግብዓት ይሰጣል",
      },
      {
        ENG: "Generates proposals for the revision of labor proclamations and carrier liabilities",
        "አማ": "የአሠሪና ሠራተኛ አዋጅና የአጓጓዥ ኃላፊነቶችን በሚመለከቱ ማሻሻያዎች ላይ የውሳኔ ሃሳቦችን ያቀርባል",
      },
      {
        ENG: "Supports transport operators in exercising their lawful freedom of association",
        "አማ": "የትራንስፖርት አሠሪዎች በሕግ የተሰጣቸውን የመደራጀት ነፃነት በአግባቡ እንዲጠቀሙ ድጋፍ ያደርጋል",
      },
      {
        ENG: "Advocates for standardized transit tariffs, transparent axle-load regulations, and fair administrative dispute processes",
        "አማ": "ለተመጣጣኝ የታሪፍ ስሌት፣ ግልጽ የአክስል ሎድ ደንቦች እና ፍትሐዊ አስተዳደራዊ የአሰራር ሂደቶች ይሟገታል",
      },
    ],
    image: "/images/Policy Input & Law Enactment.jpg",
    badge: { ENG: "Reform", "አማ": "ሪፎርም" },
    icon: "fa-gavel",
  },
  {
    id: "trainings",
    categoryLabel: {
      ENG: "Trainings & Capacity",
      "አማ": "ሥልጠና እና አቅም ግንባታ",
    },
    title: {
      ENG: "Professional Capacity Building & Workforce Training",
      "አማ": "የአቅም ግንባታ እና የሥራ ኃይል ሥልጠና",
    },
    subtitle: {
      ENG: "Continuous Professional Education",
      "አማ": "ቀጣይነት ያለው የሙያ ማሻሻያ ትምህርት",
    },
    tagline: {
      ENG: '"Elevating industry skills, operational standards, and managerial excellence across all transport modes."',
      "አማ": '«በሁሉም የትራንስፖርት ዘርፎች የኢንዱስትሪ ክህሎትን፣ የአሰራር ደረጃዎችን እና የአመራር ብቃትን ማሳደግ።»',
    },
    bullets: [
      {
        ENG: "Renders trainings on Management and executive transport leadership",
        "አማ": "በአስተዳደር፣ በማኔጅመንት እና በአመራር ብቃት ላይ ሥልጠናዎችን ይሰጣል",
      },
      {
        ENG: "Renders trainings on Kaizen quality and productivity improvement",
        "አማ": "በካይዘን የአሰራር ጥራት እና ምርታማነት ማሻሻያ ላይ ሥልጠናዎችን ይሰጣል",
      },
      {
        ENG: "Renders trainings on Labor Law and regulatory compliance",
        "አማ": "በአሠሪና ሠራተኛ ሕግ እና በሕጋዊ አሰራሮች ላይ ተግባራዊ ሥልጠናዎችን ያካሂዳል",
      },
      {
        ENG: "Renders training on Good Governance and ethical transport administration",
        "አማ": "በመልካም አስተዳደር፣ በስነ-ምግባር እና ግልጽነት ባለው አመራር ዙሪያ ያሰለጥናል",
      },
      {
        ENG: "Conducts specialized technical workshops for fleet maintenance, safety, and modern logistics",
        "አማ": "ለተሽከርካሪ ጥገና፣ ለመንገድ ደህንነት እና ለዘመናዊ ሎጂስቲክስ ልዩ ቴክኒካዊ አውደ ጥናቶችን ያዘጋጃል",
      },
    ],
    image: "/images/Professional Capacity Building.png",
    badge: { ENG: "Training", "አማ": "ስልጠና" },
    icon: "fa-graduation-cap",
  },
  {
    id: "sector-growth",
    categoryLabel: {
      ENG: "Sector Growth",
      "አማ": "የዘርፉ እድገት",
    },
    title: {
      ENG: "Market Networking & Commercial Contracts",
      "አማ": "የገበያ ትስስር እና የንግድ ውሎች",
    },
    subtitle: {
      ENG: "Commercial Contract Facilitation",
      "አማ": "የንግድ ኮንትራቶችና የገበያ ትስስር ማመቻቸት",
    },
    tagline: {
      ENG: '"Creating lucrative commercial partnerships and sustainable freight opportunities for transport employers."',
      "አማ": '«ለትራንስፖርት አሠሪዎች አትራፊ የንግድ ትስስርና ዘላቂ የጭነት ዕድሎችን መፍጠር።»',
    },
    bullets: [
      {
        ENG: "Promotes market networking and inter-carrier freight exchanges",
        "አማ": "የገበያ ትስስርን እና በአጓጓዦች መካከል የጭነት ልውውጥን ያበረታታል",
      },
      {
        ENG: "Facilitates commercial contracts between members and partner organizations",
        "አማ": "በአባላት እና በአጋር ድርጅቶች መካከል የንግድ ውሎችን ያመቻቻል",
      },
      {
        ENG: "Assists operators in business planning and sector competitive advantage",
        "አማ": "የንግድ እቅድ ዝግጅት እና የውድድር ብልጫን ለማሳደግ ለአሠሪዎች ድጋፍ ይሰጣል",
      },
      {
        ENG: "Connecting member fleets with domestic and cross-border commercial opportunities, industrial parks, and distribution hubs",
        "አማ": "የአባላትን ተሽከርካሪዎች ከአገር ውስጥና ከአገር አቋራጭ የንግድ ዕድሎች፣ ከኢንዱስትሪ ፓርኮችና የስርጭት ማዕከላት ጋር ያገናኛል",
      },
      {
        ENG: "Organizes business-to-business (B2B) forums and transport investment matchmaking",
        "አማ": "የቢዝነስ ለቢዝነስ (B2B) መድረኮችንና የትራንስፖርት ኢንቨስትመንት ትስስርን ያዘጋጃል",
      },
    ],
    image: "/images/Market Networking & Commercial Contracts.jpg",
    badge: { ENG: "Growth", "አማ": "እድገት" },
    icon: "fa-chart-line",
  },
];

// 5 Transport Sub-Sectors (Figma exact: Screenshot 1)
const SUB_SECTORS = [
  {
    title: {
      ENG: "Freight & Heavy Cargo Transport",
      "አማ": "የደረቅ ጭነትና ካርጎ ትራንስፖርት",
    },
    description: {
      ENG: "Advocating for dry bulk, containerized flatbeds, and heavy carriers operating nationwide and cross-border routes.",
      "አማ": "የደረቅ ጭነት፣ የኮንቴይነር አጓጓዦች እና የከባድ ካርጎ ፍሊት ባለቤቶችን በአገር አቀፍና በድንበር ተሻጋሪ መስመሮች መወከል።",
    },
    bullet1: {
      ENG: "Axle load & transit tariff standard facilitation",
      "አማ": "የአክስል ሎድ እና የትራንዚት ታሪፍ መስፈርቶች ማመቻቸት",
    },
    bullet2: {
      ENG: "Fleet security and fuel transport protocols",
      "አማ": "የተሽከርካሪ ደህንነት እና የነዳጅ ትራንስፖርት የአሰራር ደንቦች",
    },
    image: "/images/hero_truck.jpg",
  },
  {
    title: {
      ENG: "Public passenger fleet & buss",
      "አማ": "የሕዝብ አውቶቡስና ተሳፋሪ ትራንስፖርት",
    },
    description: {
      ENG: "Representing regional bus associations, cross-country passenger fleets, and urban transit operators serving millions of citizens daily.",
      "አማ": "በየቀኑ በሚሊዮን የሚቆጠሩ ዜጎችን የሚያገለግሉ የአገር አቋራጭ አውቶቡስ እና የከተማ የሕዝብ ማመላለሻ ማኅበራትን መወከል።",
    },
    bullet1: {
      ENG: "Terminal safety & passenger service protocols",
      "አማ": "የተርሚናል ደህንነትና የተሳፋሪ አገልግሎት የአሰራር ደንቦች",
    },
    bullet2: {
      ENG: "Route licensing standardization",
      "አማ": "የመስመር ስምሪት ፈቃድና የደረጃ አሰጣጥ ማሻሻያ",
    },
    image: "/images/passenger_transit.jpg",
  },
  {
    title: {
      ENG: "Fuel & Bulk Transport",
      "አማ": "የነዳጅና የፈሳሽ ጭነት ትራንስፖርት",
    },
    description: {
      ENG: "Advocating for petroleum tankers, heavy bulk transporters, and liquid cargo carriers operating across national distribution routes.",
      "አማ": "በብሔራዊ የስርጭት መስመሮች የሚንቀሳቀሱ የነዳጅ ቦቴዎች፣ የፈሳሽ እና የጅምላ ጭነት አጓጓዦችን መብትና ጥቅም ማስከበር።",
    },
    bullet1: {
      ENG: "Hazardous cargo safety standards",
      "አማ": "የአደገኛ ጭነት የደህንነት መስፈርቶች ቁጥጥር",
    },
    bullet2: {
      ENG: "National energy distribution continuity",
      "አማ": "የአገራዊ ነዳጅ ስርጭት ቀጣይነትና ደህንነት",
    },
    image: "/images/fleet_convoys.jpg",
  },
  {
    title: {
      ENG: "Taxi & Local Transit",
      "አማ": "የታክሲና የከተማ ትራንዚት ማኅበራት",
    },
    description: {
      ENG: "Representing urban taxi owner associations, minibus transit fleets, and city transit networks across Ethiopian metropolitan centers.",
      "አማ": "በመላው የኢትዮጵያ ከተሞች የሚገኙ የታክሲ ባለንብረቶች ማኅበራትን፣ የሚኒባስ እና የከተማ ትራንስፖርት አውታሮችን መወከል።",
    },
    bullet1: {
      ENG: "Local transit tariff structure optimization",
      "አማ": "የከተማ ትራንዚት ታሪፍ ቀመር ማመቻቸት",
    },
    bullet2: {
      ENG: "Urban driver safety and operating guidelines",
      "አማ": "የከተማ አሽከርካሪዎች ደህንነትና የሥራ መመሪያዎች",
    },
    image: "/images/hero_expressway.jpg",
  },
  {
    title: {
      ENG: "Recovery Services",
      "አማ": "የመኪና መጎተትና ማንሳት ማኅበራት",
    },
    description: {
      ENG: "Representing specialized vehicle towing, emergency breakdown recovery, and heavy crane hoisting associations nationwide.",
      "አማ": "በአገር አቀፍ ደረጃ የተሽከርካሪ መጎተት፣ የአደጋ ጊዜ ድጋፍና የክሬን ማንሳት አገልግሎት ሰጪ ማኅበራትን መወከል።",
    },
    bullet1: {
      ENG: "24/7 highway breakdown assistance",
      "አማ": "የ24/7 የሀይዌይ አደጋ ጊዜ ድጋፍ አሰራር",
    },
    bullet2: {
      ENG: "Standardized emergency recovery tariffs",
      "አማ": "የድንገተኛ አደጋ መጎተት ታሪፍ ደረጃዎች",
    },
    image: "/images/about_vision.jpg",
  },
];

// FAQs for the services page (Figma exact: Screenshot 3 & 4)
const SERVICES_FAQS = [
  {
    q: {
      ENG: "What Is ETEF And What Is Its Statutory Mandate?",
      "አማ": "ኢትራአፌ (ETEF) ምንድን ነው? ሕጋዊ ሥልጣኑስ ምንድነው?",
    },
    a: {
      ENG: "The Ethiopian Transport Employers Federation (ETEF) Is The Statutory Apex Federation Representing Commercial Transport Employers, Freight Carriers, Passenger Transit Operators, And Regional Associations Across Ethiopia. Certified Under FDRE Constitution Article 31 And Labor Proclamation No. 1156/2012, ETEF Is The Sole Official Voice For Transport Employers In Tripartite Social Dialogue With The Ethiopian Government And Labor Syndicates.",
      "አማ": "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን (ኢትራአፌ) በመላው ኢትዮጵያ የሚገኙ የንግድ ትራንስፖርት አሠሪዎችን፣ የጭነት አጓጓዦችን፣ የሕዝብ ማመላለሻዎችንና የክልል ማኅበራትን የሚወክል የበላይ ፌዴሬሽን ነው። በኢፌዲሪ ሕገ መንግሥት አንቀጽ 31 እና በአሠሪና ሠራተኛ ጉዳይ አዋጅ ቁጥር 1156/2012 መሠረት ግንቦት 4 ቀን 2010 ዓ.ም በይፋ የተመዘገበና ከኢትዮጵያ መንግሥት እንዲሁም ከሠራተኛ ማኅበራት ጋር በሚደረገው የሶስትዮሽ ማኅበራዊ ውይይት ብቸኛው ይፋዊ የአሠሪዎች ድምፅ ነው።",
    },
    defaultOpen: true,
  },
  {
    q: {
      ENG: "Who Is Eligible To Join ETEF?",
      "አማ": "የኢትራአፌ አባል ለመሆን ብቁ የሆኑት እነማን ናቸው?",
    },
    a: {
      ENG: "Commercial transport employers' associations, freight transport unions, public passenger transit operators, taxi associations, vehicle recovery and hoisting sectors, and legally recognized transport service companies across Ethiopia are eligible to apply for federation membership.",
      "አማ": "በኢትዮጵያ ውስጥ በሕጋዊ መንገድ የተመዘገቡ የትራንስፖርት አሠሪዎች ማኅበራት፣ የጭነት አጓጓዥ ዩኒየኖች፣ የሕዝብ ተሳፋሪ ትራንስፖርት ኦፕሬተሮች፣ የታክሲ ባለንብረቶች ማኅበራት እንዲሁም የመኪና መጎተትና ማንሳት ድርጅቶች አባል መሆን ይችላሉ።",
    },
  },
  {
    q: {
      ENG: "What Legal Protection Does ETEF Provide To Members?",
      "አማ": "ኢትራአፌ ለአባላቱ ምን ዓይነት የሕግ ጥበቃ ይሰጣል?",
    },
    a: {
      ENG: "ETEF represents members before judicial courts and administrative tribunals, assists in collective bargaining disputes, provides expert legal counsel on carrier liabilities and tax regulations, and actively advocates for favorable policies before government regulatory bodies.",
      "አማ": "ኢትራአፌ አባላቱን በፍርድ ቤቶችና በአስተዳደራዊ መድረኮች ይወክላል፤ በኅብረት ስምምነት ድርድሮች ላይ የሕግ ድጋፍ ይሰጣል፤ በታክስና በአጓጓዥ ኃላፊነት ጉዳዮች ላይ ሙያዊ ምክር በመስጠት ፍትሐዊ የሕግ ጥበቃ እንዲያገኙ ያደርጋል።",
    },
  },
  {
    q: {
      ENG: "How Are Collective Bargaining Arguments Negotiated?",
      "አማ": "የኅብረት ስምምነት ድርድሮች እንዴት ይካሄዳሉ?",
    },
    a: {
      ENG: "ETEF's legal and industrial relations directorate provides direct advisory representation, drafting compliant collective agreements and representing employers in tripartite negotiations with labor syndicates and the Ministry of Labor and Skills.",
      "አማ": "የኢትራአፌ የሕግና የኢንዱስትሪ ግንኙነት መምሪያ የአሠሪዎችን ፍላጎት ያማከለ ረቂቅ ስምምነት በማዘጋጀት፣ ከሠራተኛ ማኅበራትና ከሥራና ክህሎት ሚኒስቴር ጋር በሚደረጉ የሁለትዮሽና የሶስትዮሽ ድርድሮች አሠሪዎችን በቀጥታ ይወክላል።",
    },
  },
  {
    q: {
      ENG: "How To Attend The Training?",
      "አማ": "በስልጠናዎች ላይ እንዴት መሳተፍ ይቻላል?",
    },
    a: {
      ENG: "Member associations and their sector affiliates can enroll in ETEF's continuous professional development programs, including Kaizen productivity masterclasses, executive management seminars, and labor compliance workshops through our official portal or secretariat.",
      "አማ": "አባል ማኅበራትና ተባባሪ ተቋማት በካይዘን የምርታማነት ስልጠናዎች፣ በማኔጅመንት አመራር እና በአሠሪና ሠራተኛ ሕግ ወርክሾፖች ላይ በኢትራአፌ ዋና ጽሕፈት ቤት ወይም በድረ-ገጻችን በኩል በመመዝገብ መሳተፍ ይችላሉ።",
    },
  },
];

// Strategic Institutional and Commercial Partners (Figma exact: Screenshot 7)
const PARTNERS_LIST = [
  { name: "Awash Insurance Company", logo: "/images/sponsors/4 Awash-Insurance-Company-SC-Ethiopia.jpg" },
  { name: "Tsehay Insurance S.C.", logo: "/images/sponsors/6 Tsehay-Insurance-SC.jpg" },
  { name: "Equatorial Business Group", logo: "/images/sponsors/Equatorial-Business-Group-Vacancy-e1712672358649.webp" },
  { name: "Ethiopian Roads Administration", logo: "/images/partner_era.png" },
  { name: "Nile Insurance Company", logo: "/images/sponsors/1 nile isc.png" },
  { name: "Commercial Bank of Ethiopia", logo: "/images/partner_cbe.png" },
  { name: "Ethiopian Shipping and Logistics", logo: "/images/sponsors/2 ESL_Logo.png" },
  { name: "Africa Insurance Company", logo: "/images/sponsors/3  AfICh.png" },
  { name: "Global Insurance Company", logo: "/images/sponsors/5 global isc.webp" },
];

/**
 * Render Dedicated Service Detail View (Figma exact: Node 1415-901, Screenshot 6, 7, 8, 9)
 * - Sub-nav notch breadcrumb: 🏠 > <categoryLabel>
 * - Soft ice blue background #edf4fe
 * - Centered white card with chamfered top-right corner
 * - Title, motto/tagline, and bullet points
 * - "COLLABORATIVE ECOSYSTEM" with partner logos marquee
 * - Platform banner & footer
 */
export function renderServiceDetail(lang: Lang, service: ServiceDetailItem): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("/services", lang, service.categoryLabel[lang])}

    <main class="figma-service-detail bg-[#edf4fe] min-h-screen pb-16 font-sans">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-10">
        
        <!-- WHITE DETAIL CARD (Figma exact chamfer top-right: Node 1415-901) -->
        <article class="bg-white rounded-none p-8 sm:p-14 lg:p-16 shadow-xs relative border border-blue-50/60"
                 style="clip-path: polygon(0 0, calc(100% - 64px) 0, 100% 64px, 100% 100%, 0 100%);">
          
          <!-- Chamfer decorative accent notch -->
          <div class="absolute top-0 right-0 w-16 h-16 pointer-events-none hidden sm:block" 
               style="background: linear-gradient(135deg, transparent 50%, #edf4fe 50%);"></div>

          <!-- Header Section -->
          <div class="max-w-4xl">
            <div class="inline-flex items-center gap-2 mb-3">
              <span class="text-xs font-bold text-[#00158a] tracking-wider uppercase bg-[#eaf2ff] px-3 py-1 rounded-full">
                ${service.categoryLabel[lang]}
              </span>
              <span class="text-xs text-slate-400 font-semibold">• ETEF Statutory Service</span>
            </div>

            <h1 class="text-2xl sm:text-3xl lg:text-[34px] font-bold text-slate-950 tracking-tight leading-tight mb-4">
              ${service.title[lang]}
            </h1>

            ${
              service.tagline
                ? `<p class="text-sm sm:text-base text-slate-700 italic font-medium leading-relaxed mb-8 max-w-3xl">
                    ${service.tagline[lang]}
                  </p>`
                : ""
            }
          </div>

          <!-- Divider -->
          <div class="w-full h-px bg-slate-100 my-6"></div>

          <!-- Bullet Points (Figma exact format & typography) -->
          <div class="max-w-4xl pt-2">
            <ul class="space-y-5 text-sm sm:text-[15px] text-slate-800 leading-relaxed list-none pl-0">
              ${service.bullets
                .map(
                  (bullet) => `
                <li class="flex items-start gap-3.5">
                  <span class="text-slate-900 text-lg leading-tight select-none mt-0.5">•</span>
                  <span class="font-normal text-slate-800">${bullet[lang]}</span>
                </li>
              `
                )
                .join("")}
            </ul>
          </div>

          <!-- Card Bottom Action Row -->
          <div class="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <a href="/services" class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#00158a] hover:text-[#00116e] transition no-underline group">
              <i class="fa-solid fa-arrow-left group-hover:-translate-x-1 transition-transform"></i>
              <span>${isAm ? "ወደ ሁሉም አገልግሎቶች ይመለሱ" : "Back to All Services"}</span>
            </a>

            <div class="flex items-center gap-3">
              <a href="/contact" class="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-[#00158a] border border-slate-200 px-4 py-2.5 rounded-lg transition no-underline">
                <i class="fa-solid fa-phone text-xs"></i>
                <span>${isAm ? "ያግኙን" : "Inquire Service"}</span>
              </a>
              <a href="/signup" class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold bg-[#00158a] hover:bg-[#00116e] text-white px-5 py-2.5 rounded-lg shadow-xs transition no-underline">
                <span>${isAm ? "አባል ይሁኑ" : "JOIN NOW"}</span>
                <i class="fa-solid fa-arrow-right text-xs"></i>
              </a>
            </div>
          </div>
        </article>

        <!-- SECTION: COLLABORATIVE ECOSYSTEM / WHO WORKS WITH US? (Figma exact: Screenshot 7) -->
        <section class="mt-16 bg-white p-8 sm:p-12 rounded-2xl border border-slate-200/70 shadow-xs">
          <div>
            <span class="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
              ${isAm ? "የትብብር ስነ-ምህዳር" : "COLLABORATIVE ECOSYSTEM"}
            </span>
            <h2 class="text-2xl sm:text-[28px] font-bold text-slate-950 tracking-tight mb-2">
              ${isAm ? "ከእኛ ጋር ማን ይሰራል?" : "Who Works With Us ?"}
            </h2>
            <p class="text-xs sm:text-sm text-slate-600 font-normal mb-8">
              ${isAm
                ? "የኢትዮጵያን የትራንስፖርት ዘርፍ የሚያሳድጉ ስትራቴጂካዊ ተቋማትና የንግድ አጋሮች፣ እንዲሁም ስፖንሰሮች።"
                : "Strategic Institutional And Commercial Partners Driving Ethiopia's Transport Sector Forward. And Sponsors."}
            </p>

            <!-- Partner Logos Auto-Spinning Marquee Strip -->
            <div class="py-4 overflow-hidden">
              <div class="etef-logo-marquee-viewport py-2">
                <div class="etef-logo-marquee-track">
                  ${[0, 1]
                    .map(
                      (pass) => `
                    <div class="flex items-center gap-6 sm:gap-8 shrink-0" ${pass === 1 ? 'aria-hidden="true"' : ""}>
                      ${PARTNERS_LIST.map((p) => {
                        const extUrl = resolvePartnerWebsite(p.name, p.logo);
                        return `
                        <a href="${extUrl || "/partners"}" ${extUrl ? `target="_blank" rel="noopener noreferrer" data-external-partner="true" data-partner-name="${p.name}"` : ""} class="etef-hover-card shrink-0 bg-white border border-slate-200/80 rounded-[3px] px-3 sm:px-4 py-2 flex items-center justify-center" title="${p.name}">
                          <img src="${p.logo}" alt="${p.name}" class="h-10 sm:h-12 object-contain shrink-0 pointer-events-none select-none" />
                        </a>`;
                      }).join("")}
                    </div>`
                    )
                    .join("")}
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </main>

    ${renderFooter(lang)}
  `;
}

/**
 * Render Main Services Landing Page (Figma exact: Screenshot 1, 2, 3, 4, 5)
 * - Uniform hero section with handshake image and 789x186px cover card
 * - Left sticky sidebar navigation
 * - Core Services 6-card grid (click navigates to /services/:id, NO modal!)
 * - Comprehensive Transport Sub - Sector Coverage (5 horizontal cards)
 * - Work With Us (4 cards)
 * - More Connected With Us (4 cards)
 * - Some FAQs accordion (5 questions + "See More >>" button)
 * - "Ready To Strengthen Your Transport Sector?" CTA banner with "JOIN NOW" button
 * - Platform banner & footer
 */
export function renderServicesMain(lang: Lang): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("/services", lang)}

    <main class="figma-services font-sans bg-slate-50/50 pb-16">
      <!-- 1. HERO SECTION (Figma uniform hero with left blue card) -->
      <section class="relative h-[210px] sm:h-[380px] lg:h-[400px] flex items-end overflow-hidden bg-slate-900">
        <!-- Handshake Background Image -->
        <img 
          src="/images/service_hero_handshake_torso.jpg" 
          alt="Transport Core Services Handshake" 
          class="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.95]" 
        />

        <!-- Horizontal light-lavender translucent accent strip below dark blue card -->
        <div class="absolute left-0 bottom-0 w-[50%] md:w-[44%] lg:w-[41%] h-6 sm:h-7 bg-[#8ea4d4]/70 backdrop-blur-xs z-10 pointer-events-none hidden sm:block"></div>

        <!-- Hero Content Wrapper aligned flush with max-w-7xl container (matching user uploaded image) -->
        <div class="relative z-20 w-full sm:pb-7 bg-[#00158a] sm:bg-transparent pointer-events-auto">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div class="relative w-full max-w-[295px] sm:max-w-[680px] lg:max-w-[730px] h-auto sm:h-[186px] text-white flex flex-col justify-between py-2.5 sm:py-5 pr-8 sm:pr-20">
              <!-- Left Blue Translucent Chamfered Background extending from viewport left edge to right chamfer -->
              <div class="absolute inset-y-0 bg-[#00158a]/45 backdrop-blur-[1px] border-t border-r border-white/20 shadow-xl pointer-events-none"
                   style="left: -100vw; right: 0; clip-path: polygon(0 0, calc(100% - 90px) 0, 100% 50%, 100% 100%, 0 100%);"></div>

              <!-- Top Content -->
              <div class="relative z-10">
                <span class="inline-block text-[9.5px] sm:text-xs font-medium uppercase tracking-wider text-white/90 mb-0.5 sm:mb-1">
                  ${isAm ? "ዋና አገልግሎቶቻችን" : "Our Core Services"}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${isAm ? "አገልግሎቶች" : "Service"}
                </h1>
              </div>
              
              <!-- Social Icons -->
              <div class="relative z-10 flex items-center gap-4 text-white text-xs sm:text-base pb-0.5 sm:pb-1">
                <a href="https://t.me" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Telegram"><i class="fa-brands fa-telegram"></i></a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
                <a href="https://x.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Twitter"><i class="fa-brands fa-x-twitter"></i></a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. TWO-COLUMN LAYOUT (Figma exact Left Sticky Sidebar + Right Rich Content) -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          <!-- MOBILE TABLE OF CONTENTS (Condensed button matching ILO mobile template) -->
          ${renderMobileToc(lang, [
            { href: "#core-services", label: isAm ? "የኢትራአፌ ዋና አገልግሎቶች" : "ETEF Core Services" },
            { href: "/vacancies", label: isAm ? "የሥራ ዕድሎችን ይመልከቱ" : "Looking Vacancy" },
            { href: "/contact?subject=promotion", label: isAm ? "ለተከፈለ ማስታወቂያ ይመዝገቡ" : "Sign Up For Paid Promotion" },
            { href: "/partners", label: isAm ? "አጋር ይሁኑ" : "Become Partnership" },
            { href: "/contact?subject=feedback", label: isAm ? "አስተያየት ይስጡ" : "Feedback" },
            { href: "#services-faq", label: isAm ? "ተደጋጋሚ ጥያቄዎችን ያግኙ" : "Find Frequently Asked Questions" },
          ])}

          <!-- LEFT STICKY SIDEBAR (Desktop only; Figma exact menu cards with down arrows) -->
          <aside class="hidden lg:block lg:col-span-3 space-y-2 sticky top-24 z-30">
            <a href="#core-services" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "የኢትራአፌ ዋና አገልግሎቶች" : "ETEF Core Services"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="/vacancies" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "የሥራ ዕድሎችን ይመልከቱ" : "Looking Vacancy"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="/contact?subject=promotion" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ለተከፈለ ማስታወቂያ ይመዝገቡ" : "Sign Up For Paid Promotion"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="/partners" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "አጋር ይሁኑ" : "Become Partnership"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="/contact?subject=feedback" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "አስተያየት ይስጡ" : "Feedback"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#services-faq" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ተደጋጋሚ ጥያቄዎችን ያግኙ" : "Find Frequently Asked Questions"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
          </aside>

          <!-- RIGHT MAIN CONTENT AREA -->
          <div class="lg:col-span-9 space-y-16">
            
            <!-- SECTION 1: CORE SERVICES (Figma exact 6 cards inside light-blue container: Screenshot 1) -->
            <section id="core-services" class="scroll-mt-24 space-y-6">
              <div>
                <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block mb-1">
                  ${isAm ? "ዋና አገልግሎቶች" : "CORE SERVICES"}
                </span>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
                  ${isAm ? "የትራንስፖርት አሠሪዎችን እንዴት እናበረታታለን?" : "How We Empower Transport Employers?"}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                  ${isAm 
                    ? "በአገር አቀፍ ደረጃ የአሠሪዎችን ሕጋዊና የንግድ ጥቅሞች ለማስከበር የተቋቋሙ ስድስት ይፋዊ የአገልግሎት ምሰሶዎች።" 
                    : "Six Official Statutory Service Pillars Established To Protect Employers' Legal And Commercial Interests Nationwide."}
                </p>
              </div>

              <!-- 6 Core Service Cards (2-col compact on mobile, 3-col on lg desktop) -->
              <div class="bg-[#f0f6ff]/70 border border-blue-100 rounded-3xl p-2.5 sm:p-7 shadow-xs">
                <div class="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
                  ${CORE_SERVICES.map(
                    (service) => `
                    <!-- Service Card (Navigates to /services/${service.id} - NO MODAL) -->
                    <a href="/services/${service.id}" class="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs flex flex-col group hover:-translate-y-1 hover:shadow-md transition duration-200 no-underline min-w-0">
                      <div class="h-24 sm:h-40 overflow-hidden bg-slate-100 relative">
                        <img src="${service.image}" alt="${service.title[lang]}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <div class="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 bg-white/90 backdrop-blur-xs rounded-full px-1.5 sm:px-2.5 py-0.5 sm:py-1 text-[8px] sm:text-[10px] font-bold text-[#00158a] shadow-xs">
                          <i class="fa-solid ${service.icon} mr-0.5 sm:mr-1"></i> ${service.badge[lang]}
                        </div>
                      </div>
                      <div class="p-2.5 sm:p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 class="text-[11px] sm:text-base font-bold text-[#00158a] mb-1 leading-snug group-hover:text-[#091f8e] transition">
                            ${service.title[lang]}
                          </h3>
                          <p class="text-[9.5px] sm:text-xs text-slate-500 font-medium leading-snug sm:leading-relaxed mb-2 sm:mb-3 line-clamp-2 sm:line-clamp-none">
                            ${service.subtitle[lang]}
                          </p>
                        </div>
                        <div class="pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] sm:text-xs font-bold text-[#00158a]">
                          <span>${isAm ? "ዝርዝር ይመልከቱ" : "Learn More"}</span>
                          <i class="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </div>
                      </div>
                    </a>
                  `
                  ).join("")}
                </div>
              </div>
            </section>

            <!-- SECTION 2: COMPREHENSIVE TRANSPORT SUB - SECTOR COVERAGE (Figma exact 5 cards) -->
            <section class="space-y-6">
              <div>
                <div class="inline-flex items-center gap-2 mb-1">
                  <span class="text-xs font-bold text-[#00158a] uppercase tracking-wider block">
                    ${isAm ? "የዘርፍ ውክልና" : "SECTOR REPRESENTATION"}
                  </span>
                  <span class="h-1.5 w-16 bg-blue-100 rounded-full inline-block"></span>
                </div>
                <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
                  ${isAm ? "ሁሉን አቀፍ የትራንስፖርት ንዑሳን ዘርፎች ውክልና" : "Comprehensive Transport Sub - Sector Coverage"}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                  ${isAm 
                    ? "ከአገር አቋራጭ የከባድ ጭነት ተሽከርካሪዎች እስከ አገር አቀፍ የሕዝብ ተሳፋሪ ትራንስፖርት፣ የነዳጅ ቦቴዎችና የመኪና መጎተት ማኅበራት ድረስ።" 
                    : "From Heavy Cross-Border Freight Convoys To Nationwide Inter-City Passenger Transit And Multimodal Dry Port Terminals."}
                </p>
              </div>

              <!-- 5 Detailed Sub-Sector Cards (2-col compact on mobile, 5-col on lg desktop) -->
              <div class="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-4">
                ${SUB_SECTORS.map(
                  (sector) => `
                  <div class="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs flex flex-col hover:shadow-md transition min-w-0">
                    <img src="${sector.image}" alt="${sector.title[lang]}" class="h-20 sm:h-32 w-full object-cover" />
                    <div class="p-2.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3">
                      <div>
                        <h3 class="text-[11px] sm:text-xs font-bold text-slate-900 mb-1 leading-snug">
                          ${sector.title[lang]}
                        </h3>
                        <p class="text-[9.5px] sm:text-[11px] text-slate-500 leading-snug sm:leading-relaxed font-normal line-clamp-3 sm:line-clamp-none">
                          ${sector.description[lang]}
                        </p>
                      </div>
                      <ul class="text-[9px] sm:text-[10.5px] text-slate-700 space-y-1 sm:space-y-1.5 border-t border-slate-100 pt-1.5 sm:pt-2.5">
                        <li class="flex items-start gap-1 sm:gap-1.5">
                          <span class="text-[#00158a] font-bold text-[9px] sm:text-[10px] mt-0.5">✓</span>
                          <span>${sector.bullet1[lang]}</span>
                        </li>
                        <li class="flex items-start gap-1 sm:gap-1.5">
                          <span class="text-[#00158a] font-bold text-[9px] sm:text-[10px] mt-0.5">✓</span>
                          <span>${sector.bullet2[lang]}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                `
                ).join("")}
              </div>
            </section>

            <!-- SECTION 3: WORK WITH US (Figma exact 4 cards: Screenshot 2) -->
            <section class="space-y-6">
              <h3 class="text-2xl font-bold text-slate-900 tracking-tight">
                ${isAm ? "ከእኛ ጋር ይስሩ" : "Work With Us"}
              </h3>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <!-- Card 1: Advocacy & Lobby -->
                <a href="/services/advocacy-lobby" class="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-xs flex flex-col group hover:-translate-y-1 transition duration-200 no-underline">
                  <img src="/images/news_conference.jpg" alt="Advocacy" class="h-28 w-full object-cover group-hover:scale-105 transition-transform" />
                  <div class="bg-[#00158a] text-white p-3 font-bold text-xs flex items-center justify-between">
                    <span>${isAm ? "የሕግ ድጋፍና ሙግት" : "Advocacy & Lobby"}</span>
                    <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                  </div>
                </a>

                <!-- Card 2: Employment -->
                <a href="/vacancies" class="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-xs flex flex-col group hover:-translate-y-1 transition duration-200 no-underline">
                  <img src="/images/news_association_meeting.jpg" alt="Employment" class="h-28 w-full object-cover group-hover:scale-105 transition-transform" />
                  <div class="bg-[#00158a] text-white p-3 font-bold text-xs flex items-center justify-between">
                    <span>${isAm ? "የሥራ ዕድል" : "Employment"}</span>
                    <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                  </div>
                </a>

                <!-- Card 3: Training -->
                <a href="/services/trainings" class="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-xs flex flex-col group hover:-translate-y-1 transition duration-200 no-underline">
                  <img src="/images/news_mechanic_tire.jpg" alt="Training" class="h-28 w-full object-cover group-hover:scale-105 transition-transform" />
                  <div class="bg-[#00158a] text-white p-3 font-bold text-xs flex items-center justify-between">
                    <span>${isAm ? "ሥልጠና" : "Training"}</span>
                    <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                  </div>
                </a>

                <!-- Card 4: Social Dialogue -->
                <a href="/services/industrial-relations" class="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-xs flex flex-col group hover:-translate-y-1 transition duration-200 no-underline">
                  <img src="/images/news_mountain_truck.jpg" alt="Social Dialogue" class="h-28 w-full object-cover group-hover:scale-105 transition-transform" />
                  <div class="bg-[#00158a] text-white p-3 font-bold text-xs flex items-center justify-between">
                    <span>${isAm ? "ማኅበራዊ ውይይት" : "Social Dialogue"}</span>
                    <i class="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                  </div>
                </a>
              </div>
            </section>

            <!-- SECTION 4: MORE CONNECTED WITH US (Figma exact 4 cards in 2x2 grid: Screenshot 2 & 3) -->
            <section class="space-y-6">
              <h3 class="text-2xl font-bold text-slate-900 tracking-tight">
                ${isAm ? "ተጨማሪ ግንኙነቶች ከእኛ ጋር" : "More Connected With Us"}
              </h3>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a href="/vacancies" class="bg-white border border-slate-200/90 rounded-xl p-5 flex items-center justify-between hover:border-[#00158a] hover:shadow-xs transition group no-underline">
                  <span class="text-sm font-bold text-slate-900 group-hover:text-[#00158a] transition">${isAm ? "የሥራ ዕድሎች" : "Career Opportunities"}</span>
                  <span class="text-slate-400 group-hover:text-[#00158a] font-bold text-base transition">&gt;</span>
                </a>
                <a href="/contact?subject=advert" class="bg-white border border-slate-200/90 rounded-xl p-5 flex items-center justify-between hover:border-[#00158a] hover:shadow-xs transition group no-underline">
                  <span class="text-sm font-bold text-slate-900 group-hover:text-[#00158a] transition">${isAm ? "የማስታወቂያ ጥያቄ" : "Request For Advert"}</span>
                  <span class="text-slate-400 group-hover:text-[#00158a] font-bold text-base transition">&gt;</span>
                </a>
                <a href="/partners" class="bg-white border border-slate-200/90 rounded-xl p-5 flex items-center justify-between hover:border-[#00158a] hover:shadow-xs transition group no-underline">
                  <span class="text-sm font-bold text-slate-900 group-hover:text-[#00158a] transition">${isAm ? "የአጋርነት ጥያቄ" : "Request For Partnership"}</span>
                  <span class="text-slate-400 group-hover:text-[#00158a] font-bold text-base transition">&gt;</span>
                </a>
                <a href="/contact?subject=feedback" class="bg-white border border-slate-200/90 rounded-xl p-5 flex items-center justify-between hover:border-[#00158a] hover:shadow-xs transition group no-underline">
                  <span class="text-sm font-bold text-slate-900 group-hover:text-[#00158a] transition">${isAm ? "ለማንኛውም አስተያየት" : "For Any Feedback"}</span>
                  <span class="text-slate-400 group-hover:text-[#00158a] font-bold text-base transition">&gt;</span>
                </a>
              </div>
            </section>

            <!-- SECTION 5: SOME FAQS ACCORDION (Figma exact: Screenshot 3 & 4) -->
            <section id="services-faq" class="scroll-mt-24 space-y-6">
              <h3 class="text-2xl font-bold text-slate-900 tracking-tight">
                ${isAm ? "አንዳንድ ተደጋጋሚ ጥያቄዎች" : "Some FAQs"}
              </h3>

              <div class="bg-[#eef5fe] border border-blue-100 rounded-2xl p-4 sm:p-6 space-y-3">
                ${SERVICES_FAQS.map(
                  (faq, index) => `
                  <div class="service-faq-item bg-white border border-slate-200/70 rounded-xl overflow-hidden transition">
                    <button type="button" class="service-faq-header w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-900 hover:text-[#00158a] transition cursor-pointer">
                      <span>${faq.q[lang]}</span>
                      <span class="service-faq-icon text-base font-bold text-slate-500 shrink-0 select-none">${faq.defaultOpen ? "−" : "+"}</span>
                    </button>
                    <div class="service-faq-body px-5 pb-5 text-xs text-slate-600 leading-relaxed font-normal ${faq.defaultOpen ? "" : "hidden"}">
                      <p>${faq.a[lang]}</p>
                    </div>
                  </div>
                `
                ).join("")}

                <!-- See More >> Button (Figma exact: Screenshot 4) -->
                <div class="pt-4 flex justify-center">
                  <a href="/faq" class="bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs px-6 py-2.5 rounded-md shadow-xs transition no-underline">
                    ${isAm ? "ተጨማሪ ይመልከቱ &gt;&gt;" : "See More &gt;&gt;"}
                  </a>
                </div>
              </div>
            </section>

            <!-- SECTION 6: READY TO STRENGTHEN CTA BANNER (Figma exact: Screenshot 4) -->
            <section class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-center sm:text-left">
                ${isAm ? "የትራንስፖርት ዘርፍዎን ለማጠናከር ዝግጁ ነዎት?" : "Ready To Strengthen<br class='hidden sm:block'/>Your Transport Sector?"}
              </h3>
              <!-- JOIN NOW Button: Always navigates to /signup outside member dashboard -->
              <a href="/signup" class="shrink-0 bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs sm:text-sm px-7 py-3 rounded-md shadow-xs transition no-underline tracking-wide uppercase">
                ${isAm ? "አሁኑኑ ይቀላቀሉ" : "JOIN NOW"}
              </a>
            </section>

          </div>
        </div>
      </div>
    </main>

    ${renderFooter(lang)}
  `;
}

/**
 * Main Controller function that detects whether to render the main landing page or detail page
 */
export function renderServicesPage(lang: Lang, pathname?: string): string {
  const currentPath =
    pathname ||
    (typeof window !== "undefined" ? window.location.pathname : "/services");

  // Check if currentPath matches /services/:id or /service/:id
  const match = currentPath.match(/^\/services?\/([a-zA-Z0-9_-]+)/);
  if (match) {
    const serviceId = match[1];
    const service = CORE_SERVICES.find((s) => s.id === serviceId);
    if (service) {
      return renderServiceDetail(lang, service);
    }
  }

  return renderServicesMain(lang);
}

export function renderServices(lang: Lang): string {
  return renderServicesPage(lang);
}

export default {
  title: (lang: Lang, pathname?: string) => {
    const currentPath =
      pathname ||
      (typeof window !== "undefined" ? window.location.pathname : "/services");
    const match = currentPath.match(/^\/services?\/([a-zA-Z0-9_-]+)/);
    if (match) {
      const service = CORE_SERVICES.find((s) => s.id === match[1]);
      if (service) {
        return `${service.title[lang]} | ${lang === "አማ" ? "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን" : "Ethiopian Transport Employers’ Federation"}`;
      }
    }
    return lang === "አማ"
      ? "አገልግሎቶች | የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን"
      : "Services | Ethiopian Transport Employers’ Federation";
  },
  markup: (lang: Lang, pathname?: string) => renderServicesPage(lang, pathname),
};
