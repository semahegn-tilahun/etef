export interface PartnerDirectoryMeta {
  name: string;
  nameAm: string;
  websiteUrl: string;
  logo: string;
}

export const PARTNER_WEBSITES: PartnerDirectoryMeta[] = [
  {
    name: "Awash Insurance Company",
    nameAm: "አዋሽ ኢንሹራንስ ኩባንያ",
    websiteUrl: "https://www.awashinsurance.com",
    logo: "/images/sponsors/partner_awash_ins.png",
  },
  {
    name: "Tsehay Insurance S.C.",
    nameAm: "ፀሐይ ኢንሹራንስ አ.ማ.",
    websiteUrl: "https://tsehayinsurance.com",
    logo: "/images/sponsors/partner_tsehay_ins.png",
  },
  {
    name: "Equatorial Business Group",
    nameAm: "ኢኳቶሪያል ቢዝነስ ግሩፕ",
    websiteUrl: "https://ebg.com.et",
    logo: "/images/sponsors/partner_ebg.png",
  },
  {
    name: "Ethiopian Roads Administration",
    nameAm: "የኢትዮጵያ መንገዶች አስተዳደር",
    websiteUrl: "https://www.era.gov.et",
    logo: "/images/sponsors/partner_era.png",
  },
  {
    name: "Nile Insurance Company",
    nameAm: "ናይል ኢንሹራንስ ኩባንያ",
    websiteUrl: "https://nileinsurancesc.com",
    logo: "/images/sponsors/partner_nile.png",
  },
  {
    name: "Commercial Bank of Ethiopia",
    nameAm: "የኢትዮጵያ ንግድ ባንክ",
    websiteUrl: "https://combanketh.et",
    logo: "/images/sponsors/partner_cbe.png",
  },
  {
    name: "Ethiopian Shipping and Logistics",
    nameAm: "የኢትዮጵያ የባህር ትራንስፖርትና ሎጂስቲክስ",
    websiteUrl: "https://www.eslse.et",
    logo: "/images/sponsors/partner_esl.png",
  },
  {
    name: "Africa Insurance Company",
    nameAm: "አፍሪካ ኢንሹራንስ ኩባንያ",
    websiteUrl: "https://www.africainsurancesc.com",
    logo: "/images/sponsors/partner_africa_ins.png",
  },
  {
    name: "Global Insurance Company",
    nameAm: "ግሎባል ኢንሹራንስ ኩባንያ",
    websiteUrl: "https://www.globalinsurancesc.com",
    logo: "/images/sponsors/partner_global_ins.png",
  },
  {
    name: "Ministry of Transport and Logistics",
    nameAm: "የትራንስፖርትና ሎጂስቲክስ ሚኒስቴር",
    websiteUrl: "https://motl.gov.et",
    logo: "/images/partner_mot.png",
  },
  {
    name: "Bunna Insurance S.C.",
    nameAm: "ቡና ኢንሹራንስ አ.ማ.",
    websiteUrl: "https://bunnainsurance.com",
    logo: "/images/sponsors/partner_bunna_ins.jpg",
  },
];

export function resolvePartnerWebsite(
  name?: string,
  logo?: string,
  explicitUrl?: string
): string {
  const cleanExplicit = String(explicitUrl || "").trim();
  if (/^https?:\/\//i.test(cleanExplicit)) return cleanExplicit;

  const hay = `${name || ""} ${logo || ""}`.toLowerCase();
  if (hay.includes("cbe") || hay.includes("commercial bank")) return "https://combanketh.et";
  if (hay.includes("nile")) return "https://nileinsurancesc.com";
  if (hay.includes("awash")) return "https://www.awashinsurance.com";
  if (hay.includes("tsehay")) return "https://tsehayinsurance.com";
  if (hay.includes("ebg") || hay.includes("equatorial")) return "https://ebg.com.et";
  if (hay.includes("era") || hay.includes("roads")) return "https://www.era.gov.et";
  if (hay.includes("esl") || hay.includes("shipping")) return "https://www.eslse.et";
  if (hay.includes("africa") || hay.includes("afich")) return "https://www.africainsurancesc.com";
  if (hay.includes("global")) return "https://www.globalinsurancesc.com";
  if (hay.includes("bunna") || hay.includes("buna")) return "https://bunnainsurance.com";
  if (hay.includes("mot") || hay.includes("ministry of transport")) return "https://motl.gov.et";
  return "";
}
