import { getMemberToken, getMemberUser, MemberUser, MEMBER_API_BASE } from "./memberPortal";
import { safeParseJson } from "./portalUi";
import { openJoinApexModal } from "./joinApexWizard";
import { isValidPhone } from "./formValidation";
import { Lang } from "./i18n";

const escapeHtml = (value: unknown) => String(value ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#039;");

const labels = {
  ENG: {
    account: "Signed in as",
    portal: "Member portal",
    steps: ["Organization", "Transport", "Leadership", "Signature & seal", "Payment", "Review"],
    next: "Continue",
    back: "Back",
    submit: "Submit application",
    required: "Required fields are marked with an asterisk.",
    org: "Organization details",
    name: "Registered organization name",
    commercialRegNo: "Commercial registration number",
    legal: "Legal organization type",
    phone: "Organization phone",
    email: "Organization email",
    region: "Region / City Administration",
    city: "City / Town",
    subCity: "Sub-city",
    woreda: "Woreda",
    address: "Office address",
    landmark: "Specific location / landmark",
    transport: "Transport operations",
    sectors: "Select all sectors that apply",
    sectorOther: "Specify other transport sector",
    members: "Number of members / employees",
    vehicles: "Number of vehicles",
    board: "Board of directors (up to 7 members)",
    boardHelp: "Row 4.1 is required. Add additional board members in rows 4.2–4.7; empty rows are ignored.",
    fullName: "Full name",
    role: "Position / role",
    leadership: "Key contacts",
    manager: "General manager",
    managerPhone: "Manager phone",
    managerEmail: "Manager email (optional)",
    altPhone: "Alternative phone (optional)",
    rep: "Federation representative",
    repPhone: "Representative phone",
    repEmail: "Representative email (optional)",
    official: "Official verification",
    signatory: "Authorized signatory name",
    date: "Application date",
    signature: "Draw the authorized signatory's signature",
    signatureHelp: "Use your mouse, touch screen, or stylus. The signature is stored with this application.",
    clear: "Clear signature",
    seal: "Upload the organization's official seal",
    tradeLicense: "Upload commercial trade license",
    sealHelp: "PNG, JPG, or WebP · up to 4 MB",
    declaration: "I confirm that the information provided is complete and accurate, and that I am authorized to submit this membership application on behalf of the organization.",
    review: "Check the application before sending",
    reviewHelp: "You can go back to any step to make changes.",
    loginRequired: "Sign in or create a member account to complete the membership application.",
    signIn: "Sign in / Create account",
    noApp: "No application has been submitted from this account yet.",
    pending: "Application received",
    statusTitle: "Application status",
    reviewInfo: "Your application is being reviewed by the federation. You can follow updates in your Member Portal.",
    approvedInfo: "Your membership application has been approved by the federation. Please sign in to your Member Portal for the next steps and official information.",
    ref: "Reference number",
    status: "Status",
    submitted: "Submitted",
    pendingInfo: "Your application is saved securely and is waiting for the federation's review. You can follow its progress in your Member Portal.",
    download: "Download application copy (HTML)",
    print: "Print / Save as PDF",
    emailSent: "A receipt confirmation has been sent to the organization email address in your application.",
    emailNotConfigured: "The application was saved, but email delivery has not been configured by the federation yet.",
    submitError: "We could not submit your application. Please check your connection and try again.",
    fileError: "Please upload the official organization seal.",
    signatureError: "Please draw your digital signature before continuing.",
    existingTitle: "Your application is already on file",
    rejected: "Your previous application was declined. You may submit a corrected application.",
    loadError: "We could not load your member information. Please sign in again.",
    stages: ["Draft", "Submitted", "Under review", "Decision"],
  },
  "አማ": {
    account: "የገቡበት መለያ",
    portal: "የአባላት ፖርታል",
    steps: ["ድርጅት", "ትራንስፖርት", "አመራር", "ፊርማና ማህተም", "ክፍያ", "ማረጋገጫ"],
    next: "ቀጣይ",
    back: "ተመለስ",
    submit: "ማመልከቻውን ላክ",
    required: "ኮከብ (*) ያለባቸው መስኮች ግዴታ ናቸው።",
    org: "የድርጅት መረጃ",
    name: "የተመዘገበ የድርጅት ስም",
    commercialRegNo: "የንግድ ምዝገባ ቁጥር",
    legal: "የድርጅቱ ሕጋዊ ዓይነት",
    phone: "የድርጅቱ ስልክ",
    email: "የድርጅቱ ኢሜይል",
    region: "ክልል / ከተማ አስተዳደር",
    city: "ከተማ",
    subCity: "ክፍለ ከተማ",
    woreda: "ወረዳ",
    address: "የቢሮ አድራሻ",
    landmark: "ልዩ ቦታ / መለያ",
    transport: "የትራንስፖርት እንቅስቃሴ",
    sectors: "የሚመለከቱትን ዘርፎች ሁሉ ይምረጡ",
    sectorOther: "ሌላ ዘርፍ ይግለጹ",
    members: "የአባላት / ሠራተኞች ብዛት",
    vehicles: "የተሽከርካሪ ብዛት",
    board: "የዳይሬክተሮች ቦርድ (እስከ 7 አባላት)",
    boardHelp: "ቢያንስ የቦርድ አባል 4.1 መሞላት አለበት፤ ባዶ ረድፎች አይመዘገቡም።",
    fullName: "ሙሉ ስም",
    role: "የሥራ ድርሻ",
    leadership: "የዋና ኃላፊዎች መረጃ",
    manager: "ዋና ሥራ አስኪያጅ",
    managerPhone: "የአስኪያጁ ስልክ",
    managerEmail: "የአስኪያጁ ኢሜይል (አማራጭ)",
    altPhone: "ተለዋጭ ስልክ (አማራጭ)",
    rep: "በፌዴሬሽኑ የሚወክል ኃላፊ",
    repPhone: "የወኪሉ ስልክ",
    repEmail: "የወኪሉ ኢሜይል (አማራጭ)",
    official: "ይፋዊ ማረጋገጫ",
    signatory: "የፊርማ ስልጣን ያለው ኃላፊ ሙሉ ስም",
    date: "የማመልከቻ ቀን",
    signature: "የስልጣን ያለው ኃላፊ ዲጂታል ፊርማ ይሳሉ",
    signatureHelp: "በመዳፊት፣ በስክሪን ንክኪ ወይም በስታይለስ ይፈርሙ። ፊርማው ከማመልከቻው ጋር በደህና ይቀመጣል።",
    clear: "ፊርማውን አጽዳ",
    seal: "የድርጅቱን ይፋዊ ማህተም ያስገቡ",
    tradeLicense: "የንግድ ፈቃድ ያስገቡ",
    sealHelp: "PNG፣ JPG ወይም WebP · እስከ 4 MB",
    declaration: "የቀረበው መረጃ ሙሉና ትክክለኛ መሆኑን እና ይህን ማመልከቻ በድርጅቱ ስም ለማስገባት ስልጣን እንዳለኝ አረጋግጣለሁ።",
    review: "ከመላክዎ በፊት ያረጋግጡ",
    reviewHelp: "ለማስተካከል ወደ ማንኛውም ደረጃ መመለስ ይችላሉ።",
    loginRequired: "የአባልነት ማመልከቻውን ለማጠናቀቅ በመጀመሪያ ይግቡ ወይም አዲስ መለያ ይፍጠሩ።",
    signIn: "ግባ / መለያ ፍጠር",
    noApp: "ከዚህ መለያ ገና ማመልከቻ አልቀረበም።",
    pending: "ማመልከቻው ደርሷል",
    statusTitle: "የማመልከቻ ሁኔታ",
    reviewInfo: "ማመልከቻዎ በፌዴሬሽኑ እየተገመገመ ነው። ሁኔታውን በአባላት ፖርታል መከታተል ይችላሉ።",
    approvedInfo: "የአባልነት ማመልከቻዎ በፌዴሬሽኑ ጸድቋል። ስለሚቀጥሉት ሂደቶችና ይፋዊ መረጃዎች በአባላት ፖርታል ይግቡ።",
    ref: "የማመልከቻ ቁጥር",
    status: "ሁኔታ",
    submitted: "የተላከበት ቀን",
    pendingInfo: "ማመልከቻዎ በደህና ተቀምጧል፤ የፌዴሬሽኑን ግምገማ እየጠበቀ ነው። ሂደቱን በአባላት ፖርታል መከታተል ይችላሉ።",
    download: "የማመልከቻውን ቅጂ አውርድ (HTML)",
    print: "አትም / እንደ PDF አስቀምጥ",
    emailSent: "የደረሰኝ ማረጋገጫ በማመልከቻው ላይ ወደጠቀሱት የድርጅት ኢሜይል ተልኳል።",
    emailNotConfigured: "ማመልከቻው ተቀምጧል፤ ሆኖም የፌዴሬሽኑ የኢሜይል መላኪያ ገና አልተዋቀረም።",
    submitError: "ማመልከቻውን መላክ አልተቻለም። የኢንተርኔት ግንኙነትዎን ፈትሸው እንደገና ይሞክሩ።",
    fileError: "እባክዎ የድርጅቱን ይፋዊ ማህተም ያስገቡ።",
    signatureError: "ከመቀጠልዎ በፊት ዲጂታል ፊርማዎን ይሳሉ።",
    existingTitle: "ማመልከቻዎ አስቀድሞ ተመዝግቧል",
    rejected: "የቀድሞው ማመልከቻ ተቀባይነት አላገኘም። የተስተካከለ አዲስ ማመልከቻ ማስገባት ይችላሉ።",
    loadError: "የአባል መረጃዎን ማምጣት አልተቻለም። እባክዎ እንደገና ይግቡ።",
    stages: ["ረቂቅ", "ተልኳል", "በግምገማ ላይ", "ውሳኔ"],
  },
};

function field(name: string, label: string, type = "text", required = false, placeholder = "") {
  const numericAttributes = type === "number" ? 'min="1" step="1" inputmode="numeric"' : "";
  return `<label class="block min-w-0"><span class="mb-1.5 block text-xs font-semibold text-slate-700">${label}${required ? ' <em class="not-italic text-rose-600">*</em>' : ""}</span><input name="${name}" type="${type}" ${numericAttributes} ${required ? "required" : ""} placeholder="${placeholder}" class="etef-app-input w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00158a] focus:ring-4 focus:ring-blue-100" /></label>`;
}

function selectField(name: string, label: string, options: string[], required = false, placeholder = "Select…") {
  return `<label class="block min-w-0"><span class="mb-1.5 block text-xs font-semibold text-slate-700">${label}${required ? ' <em class="not-italic text-rose-600">*</em>' : ""}</span><select name="${name}" ${required ? "required" : ""} class="etef-app-input w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00158a] focus:ring-4 focus:ring-blue-100"><option value="">${placeholder}</option>${options.map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`).join("")}</select></label>`;
}

function boardRows(isAm = false) {
  const name = isAm ? "ሙሉ ስም" : "Full name";
  const role = isAm ? "የሥራ ድርሻ" : "Position / role";
  const phone = isAm ? "ስልክ" : "Phone";
  return Array.from({ length: 7 }, (_, index) => {
    const idx = index + 1;
    const isFirst = idx === 1;
    const req = isFirst ? "required" : "";
    return `
    <div data-membership-board-row="${idx}" class="${isFirst ? "" : "hidden "}grid grid-cols-1 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-[52px_1fr_1fr_1fr_30px] sm:items-center">
      <span class="text-xs font-bold text-slate-400">4.${idx}${isFirst ? ' <em class="not-italic text-rose-600">*</em>' : ""}</span>
      <input name="board_name_${idx}" ${req} aria-label="${isAm ? "የቦርድ አባል" : "Board member"} ${idx} ${name}" placeholder="${name}" class="etef-app-input rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none focus:border-[#00158a]" />
      <input name="board_role_${idx}" ${req} aria-label="${isAm ? "የቦርድ አባል" : "Board member"} ${idx} ${role}" placeholder="${role}" class="etef-app-input rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none focus:border-[#00158a]" />
      <input name="board_phone_${idx}" ${req} aria-label="${isAm ? "የቦርድ አባል" : "Board member"} ${idx} ${phone}" type="tel" placeholder="${phone}" class="etef-app-input rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none focus:border-[#00158a]" />
      ${isFirst
        ? '<span class="hidden sm:block"></span>'
        : `<button type="button" data-membership-remove-board="${idx}" class="h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center text-xs cursor-pointer" title="${isAm ? "አስወግድ" : "Remove row"}"><i class="fa-solid fa-xmark"></i></button>`}
    </div>`;
  }).join("");
}

function printableApplication(data: any, reference: string, signatureDataUrl: string, sealDataUrl: string) {
  const sections: Array<[string, Array<[string, unknown]>]> = [
    ["Organization", [["Registered name", data.organizationName], ["Legal type", data.organizationType], ["Phone", data.phone], ["Email", data.email]]],
    ["Address", [["Region", data.region], ["City", data.city], ["Sub-city", data.subCity], ["Woreda", data.woreda], ["Office address", data.address], ["Landmark", data.landmark]]],
    ["Transport profile", [["Sectors", (data.sectors || []).join(", ")], ["Members", data.members], ["Vehicles", data.vehicles]]],
    ["General manager", [["Name", data.generalManagerName], ["Phone", data.generalManagerPhone], ["Alternative phone", data.generalManagerAltPhone], ["Email", data.generalManagerEmail]]],
    ["Federation representative", [["Name", data.representativeName], ["Phone", data.representativePhone], ["Alternative phone", data.representativeAltPhone], ["Email", data.representativeEmail]]],
    ["Authorized signatory", [["Name", data.signatoryName], ["Application date", data.applicationDate]]],
  ];
  const htmlSections = sections.map(([title, rows]) => `<section><h2>${escapeHtml(title)}</h2><dl>${rows.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value || "—")}</dd></div>`).join("")}</dl></section>`).join("");
  const boardRowsHtml = (data.boardMembers || []).map((member: any, index: number) => `<tr><td>${index + 1}</td><td>${escapeHtml(member.name)}</td><td>${escapeHtml(member.role)}</td><td>${escapeHtml(member.phone)}</td></tr>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ETEF Membership ${escapeHtml(reference)}</title><style>
    *{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#172033;margin:0;padding:32px;background:#f4f7fb}main{max-width:920px;margin:auto;background:#fff;padding:40px;border:1px solid #dce4ef}header{text-align:center;border-bottom:2px solid #00158a;padding-bottom:20px;margin-bottom:24px}header h1{margin:0;color:#00158a;font-size:22px}header p{margin:8px 0;color:#5b6473;font-size:12px}.ref{font-weight:bold;color:#00158a;font-family:monospace}section{margin:18px 0;padding:16px;border:1px solid #e2e8f0;border-radius:10px;break-inside:avoid}h2{font-size:14px;margin:0 0 12px;color:#00158a}dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0}dt{font-size:10px;color:#64748b;margin-bottom:4px}dd{font-size:12px;font-weight:600;margin:0;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse;font-size:11px}td,th{border:1px solid #e2e8f0;padding:8px;text-align:left}th{background:#eff6ff}.attachments{display:flex;gap:28px;align-items:flex-start}.attachments img{max-width:220px;max-height:130px;object-fit:contain;border:1px solid #e2e8f0;padding:8px}.signature{background:#fff}@media print{body{padding:0;background:#fff}main{border:0;padding:12px;max-width:none}.no-print{display:none!important}section{break-inside:avoid}}@media(max-width:640px){main{padding:18px}dl{grid-template-columns:1fr}.attachments{flex-direction:column}}
  </style></head><body><main><header><h1>Ethiopian Transport Employers Federation</h1><p>Membership application record</p><p class="ref">${escapeHtml(reference)}</p><p>Submitted: ${new Date().toLocaleString()}</p></header>${htmlSections}
  <section><h2>Board of directors</h2><table><thead><tr><th>No.</th><th>Name</th><th>Role</th><th>Phone</th></tr></thead><tbody>${boardRowsHtml || "<tr><td colspan='4'>No board members provided</td></tr>"}</tbody></table></section>
  <section><h2>Signature and official seal</h2><div class="attachments"><div><p>Digital signature</p><img class="signature" src="${signatureDataUrl}" alt="Digital signature"></div><div><p>Organization seal</p><img src="${sealDataUrl}" alt="Organization seal"></div></div></section>
  <p style="font-size:11px;color:#64748b">This copy confirms that the application was submitted. It is not a certificate of membership approval.</p><div class="no-print" style="text-align:right;margin-top:24px"><button onclick="window.print()" style="background:#00158a;color:white;border:0;border-radius:8px;padding:12px 18px;font-weight:bold;cursor:pointer">Print / Save as PDF</button></div></main></body></html>`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

function canvasAsPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not prepare the digital signature.")), "image/png");
  });
}

function statusCard(application: any, isAm: boolean, user: MemberUser) {
  const label = labels[isAm ? "አማ" : "ENG"];
  const status = String(application.status || "PENDING").toUpperCase();
  const statusClasses = status === "APPROVED"
    ? "bg-emerald-50 text-emerald-700"
    : status === "REJECTED"
      ? "bg-rose-50 text-rose-700"
      : status === "REVIEW"
        ? "bg-blue-50 text-blue-700"
        : "bg-amber-50 text-amber-700";
  return `<section class="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
    <div class="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
      <div><span class="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700"><i class="fa-solid fa-clipboard-check"></i>${label.statusTitle}</span><h2 class="mt-3 text-2xl font-extrabold text-slate-900">${label.existingTitle}</h2><p class="mt-2 text-sm text-slate-600">${escapeHtml(application.organization_name)}</p></div>
      <span class="rounded-full px-3 py-1.5 text-xs font-extrabold ${statusClasses}">${escapeHtml(status)}</span>
    </div>
    <div class="mt-6 grid gap-3 sm:grid-cols-3"><div class="rounded-xl bg-slate-50 p-4"><div class="text-[11px] text-slate-500">${label.ref}</div><div class="mt-1 font-mono text-sm font-bold text-slate-900">${escapeHtml(application.reference || "—")}</div></div><div class="rounded-xl bg-slate-50 p-4"><div class="text-[11px] text-slate-500">${label.status}</div><div class="mt-1 text-sm font-bold text-slate-900">${escapeHtml(status)}</div></div><div class="rounded-xl bg-slate-50 p-4"><div class="text-[11px] text-slate-500">${label.submitted}</div><div class="mt-1 text-sm font-bold text-slate-900">${application.submitted_at ? new Date(application.submitted_at).toLocaleDateString() : "—"}</div></div></div>
    <p class="mt-5 text-sm leading-6 text-slate-600">${status === "APPROVED" ? label.approvedInfo : status === "REVIEW" ? label.reviewInfo : status === "REJECTED" ? label.rejected : status === "REVISION" ? (isAm ? "ማመልከቻዎን በተጠየቀው መሠረት ያሻሽሉና እንደገና ያስገቡ።" : "Please update your application using the review instructions and submit the revised version.") : label.pendingInfo}</p>
    ${status === "REVISION" && application.review_note ? `<div class="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><strong>${isAm ? "የማሻሻያ መመሪያ" : "Revision instructions"}</strong><p class="mt-1 whitespace-pre-wrap">${escapeHtml(application.review_note)}</p></div>` : ""}
    <div class="mt-6 flex flex-wrap gap-3"><a href="/signin" class="rounded-xl bg-[#00158a] px-5 py-3 text-xs font-bold text-white hover:bg-[#00106e]">${label.portal}</a>${["PENDING", "REJECTED", "REVISION"].includes(status) ? `<button type="button" id="membership-edit-pencil-btn" class="inline-flex items-center gap-2 rounded-xl border border-[#00158a] bg-blue-50/70 px-5 py-3 text-xs font-bold text-[#00158a] hover:bg-blue-100/80"><i class="fa-solid fa-pencil"></i><span>${isAm ? "ማመልከቻ አስተካክል" : "Edit Application"}</span></button>` : ""}${["REJECTED", "REVISION"].includes(status) ? `<button type="button" id="membership-new-application" class="rounded-xl border border-slate-300 px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50">${status === "REVISION" ? (isAm ? "በአዲስ ቅጽ ጀምር" : "Start Fresh Form") : (isAm ? "አዲስ ማመልከቻ ጀምር" : "Start a new application")}</button>` : ""}</div>
    <p class="mt-5 text-xs text-slate-500">${escapeHtml(user.fullName)} · ${escapeHtml(user.email)}</p>
  </section>`;
}

export async function mountMembershipApplication(root: HTMLElement, lang: Lang) {
  const isAm = lang === "አማ";
  const text = labels[isAm ? "አማ" : "ENG"];
  const token = getMemberToken();
  const user = getMemberUser();

  if (!token || !user) {
    root.innerHTML = `<section class="mx-auto max-w-4xl rounded-3xl border border-blue-100 bg-white p-7 shadow-sm sm:p-10"><div class="flex items-start gap-4"><div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-xl text-[#00158a]"><i class="fa-solid fa-lock"></i></div><div><h2 class="text-xl font-extrabold text-slate-900">${isAm ? "የአባል መለያ ያስፈልጋል" : "Member account required"}</h2><p class="mt-1 text-sm leading-6 text-slate-600">${text.loginRequired}</p><a href="/signin?redirect=/membership" class="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#00158a] px-5 py-3 text-xs font-bold text-white hover:bg-[#00106e]"><i class="fa-solid fa-right-to-bracket"></i>${text.signIn}</a></div></div></section>`;
    return;
  }

  root.innerHTML = `<div class="mx-auto mb-5 flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"><div class="flex items-center gap-3"><div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#00158a]"><i class="fa-solid fa-user-check"></i></div><div><p class="text-[11px] text-slate-500">${text.account}</p><p class="text-sm font-bold text-slate-900">${escapeHtml(user.fullName)} <span class="font-normal text-slate-500">· ${escapeHtml(user.email)}</span></p></div></div><a href="/signin" class="text-xs font-bold text-[#00158a] hover:underline">${text.portal} <i class="fa-solid fa-arrow-up-right-from-square ml-1"></i></a></div><div id="membership-application-state" class="text-center py-12 text-sm text-slate-500"><i class="fa-solid fa-spinner fa-spin mr-2"></i>${isAm ? "መረጃ በማምጣት ላይ..." : "Loading your application status..."}</div>`;

  try {
    const response = await fetch(`${MEMBER_API_BASE}/me`, { headers: { Authorization: `Bearer ${token}` } });
    if (response.status === 401) throw new Error("Session expired");
    const result = await safeParseJson(response);
    if (!response.ok || !result.success) throw new Error(result.message || text.loadError);
    const state = root.querySelector<HTMLElement>("#membership-application-state");
    if (!state) return;
    const application = result.application;
    if (application && !["REJECTED", "REVISION"].includes(String(application.status).toUpperCase())) {
      state.innerHTML = statusCard(application, isAm, user);
      state.querySelector("#membership-edit-pencil-btn")?.addEventListener("click", () => openJoinApexModal(application));
      return;
    }
    if (["REJECTED", "REVISION"].includes(String(application?.status || "").toUpperCase())) {
      state.innerHTML = statusCard(application, isAm, user);
      state.querySelector("#membership-edit-pencil-btn")?.addEventListener("click", () => openJoinApexModal(application));
      state.querySelector("#membership-new-application")?.addEventListener("click", () => renderApplicationForm(state, user, token, isAm));
      return;
    }
    state.innerHTML = `<div class="mb-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs text-slate-600"><i class="fa-regular fa-file-lines mr-2 text-[#00158a]"></i>${text.noApp}</div>`;
    renderApplicationForm(state, user, token, isAm);
  } catch (error) {
    const state = root.querySelector<HTMLElement>("#membership-application-state");
    if (state) state.innerHTML = `<div class="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">${escapeHtml((error as Error).message || text.loadError)} <a href="/signin" class="ml-2 font-bold underline">${text.signIn}</a></div>`;
  }
}

function renderApplicationForm(container: HTMLElement, user: MemberUser, token: string, isAm: boolean) {
  const text = labels[isAm ? "አማ" : "ENG"];
  let activeStep = 0;
  let sigMode: "draw" | "upload" = "draw";
  let signatureDrawn = false;
  let sigUploadFile: File | null = null;
  let sigPreviewUrl = "";
  let licenseFile: File | null = null;
  let sealFile: File | null = null;
  let paymentProofFile: File | null = null;
  let paymentChannels: Array<{ code: string; name_en: string; name_am?: string; account_name: string; account_number: string; instructions_en?: string; instructions_am?: string; fee_amount_etb?: number | string }> = [
    { code: "CBE", name_en: "Commercial Bank of Ethiopia (CBE)", name_am: "የኢትዮጵያ ንግድ ባንክ (CBE)", account_name: "Ethiopian Transport Employers Federation", account_number: "1000234567891", fee_amount_etb: 2500 },
    { code: "TELEBIRR", name_en: "Telebirr Merchant Pay", name_am: "ቴሌብር (Telebirr)", account_name: "ETEF Secretariat Finance Desk", account_number: "+251 980 724 573", fee_amount_etb: 2500 },
    { code: "AWASH", name_en: "Awash Bank", name_am: "አዋሽ ባንክ (Awash Bank)", account_name: "Ethiopian Transport Employers Federation", account_number: "01320089451200", fee_amount_etb: 2500 },
  ];
  let selectedChannelCode = "CBE";
  let printableHtml = "";
  let sealPreviewUrl = "";
  let paymentProofUrl = "";
  const localNow = new Date();
  const today = `${localNow.getFullYear()}-${String(localNow.getMonth() + 1).padStart(2, "0")}-${String(localNow.getDate()).padStart(2, "0")}`;
  const sectors = isAm
    ? ["ደረቅ ጭነት", "አገር አቋራጭ የሕዝብ ትራንስፖርት", "ፈሳሽ ጭነት", "ታክሲ", "ማንሻና መጎተቻ", "ሌላ"]
    : ["Dry cargo", "Cross-border passenger transport", "Liquid cargo", "Taxi", "Lifting and towing", "Other"];

  container.innerHTML = `
    <form id="etef-modern-membership-form" class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm" novalidate>
      <div class="border-b border-slate-100 px-5 py-6 sm:px-8">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><span class="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#00158a]">ETEF · Membership application</span><h2 class="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">${isAm ? "የአባልነት ማመልከቻ" : "Become a federation member"}</h2></div><p class="text-xs text-slate-500">${text.required}</p></div>
        <div class="mt-6 h-1.5 overflow-hidden rounded-full bg-slate-100"><div id="membership-progress-bar" class="h-full rounded-full bg-[#00158a] transition-all duration-300" style="width:20%"></div></div>
        <div class="mt-4 grid grid-cols-6 gap-1.5" id="membership-step-labels">${text.steps.map((label, index) => `<div class="min-w-0"><div data-step-dot="${index}" class="mx-auto flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-bold ${index === 0 ? "border-[#00158a] bg-[#00158a] text-white" : "border-slate-200 bg-white text-slate-400"}">${index + 1}</div><span class="mt-1.5 block text-center text-[9px] font-semibold leading-tight ${index === 0 ? "text-[#00158a]" : "text-slate-400"}">${label}</span></div>`).join("")}</div>
      </div>
      <div id="membership-form-alert" class="mx-5 mt-5 hidden rounded-xl border px-4 py-3 text-xs sm:mx-8"></div>
      <div class="px-5 py-6 sm:px-8 sm:py-8">
        <section data-step="0" class="membership-step space-y-5">
          <div><h3 class="text-base font-extrabold text-slate-900">1. ${text.org}</h3><p class="mt-1 text-xs text-slate-500">${isAm ? "ስለ ድርጅቱ መሠረታዊ መረጃ ያስገቡ።" : "Enter your organization's registered details."}</p></div>
          <div class="grid gap-4 sm:grid-cols-2">
            ${field("organizationName", text.name, "text", true, isAm ? "የድርጅቱ ሙሉ ስም" : "Registered company name")}
            ${field("commercialRegNo", text.commercialRegNo, "text", true, "e.g. MT/00234/2025")}
            ${selectField("organizationType", text.legal, ["Share Company", "Private Limited Company", "Sole Proprietorship", "Association", "Other"], true, isAm ? "ይምረጡ…" : "Select…")}
            ${field("phone", text.phone, "tel", true, "+251...")}
            <div class="sm:col-span-2">${field("email", text.email, "email", true, "office@company.com")}</div>
          </div>
          <div class="border-t border-slate-100 pt-5"><h4 class="mb-4 text-sm font-bold text-slate-800">${isAm ? "የዋና ቢሮ አድራሻ" : "Head office address"}</h4><div class="grid gap-4 sm:grid-cols-2">
            ${field("region", text.region, "text", true)}${field("city", text.city, "text", true)}${field("subCity", text.subCity, "text", true)}${field("woreda", text.woreda, "text", true)}
            <div class="sm:col-span-2">${field("address", text.address, "text", true)}</div><div class="sm:col-span-2">${field("landmark", text.landmark, "text", true)}</div>
          </div></div>
        </section>

        <section data-step="1" class="membership-step hidden space-y-5">
          <div><h3 class="text-base font-extrabold text-slate-900">2. ${text.transport}</h3><p class="mt-1 text-xs text-slate-500">${isAm ? "ድርጅቱ በሚሠራባቸው ዘርፎችና መጠን ላይ መረጃ ይስጡ።" : "Tell us about your transport activities and operating scale."}</p></div>
          <div><span class="mb-3 block text-xs font-semibold text-slate-700">${text.sectors} *</span><div class="grid gap-2 sm:grid-cols-2">${sectors.map((sector) => `<label class="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-3 text-xs font-medium text-slate-700 hover:border-blue-300"><input type="checkbox" name="sectors" value="${escapeHtml(sector)}" class="h-4 w-4 accent-[#00158a]"><span>${escapeHtml(sector)}</span></label>`).join("")}</div><div id="membership-sector-other-wrap" class="mt-3 hidden">${field("sectorOther", text.sectorOther, "text", false, isAm ? "ሌላውን የትራንስፖርት ዘርፍ ይግለጹ..." : "Describe transport sector...")}</div></div>
          <div class="grid gap-4 sm:grid-cols-2">${field("members", text.members, "number", true, "1")}${field("vehicles", text.vehicles, "number", true, "1")}</div>
          <div class="border-t border-slate-100 pt-5"><div class="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between"><h4 class="text-sm font-bold text-slate-800">${text.board}</h4><p class="text-[11px] text-slate-500">${text.boardHelp}</p></div><div id="membership-board-list" class="mt-3 space-y-2">${boardRows(isAm)}</div><div class="mt-3 flex items-center justify-between gap-2"><button type="button" id="membership-add-board-btn" class="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2 text-xs font-bold text-[#00158a] hover:bg-blue-100/80"><i class="fa-solid fa-plus text-[10px]"></i><span>${isAm ? "ተጨማሪ የቦርድ አባል ጨምር" : "Add board member"}</span></button><span id="membership-board-count" class="text-[11px] text-slate-500">1 / 7</span></div></div>
        </section>

        <section data-step="2" class="membership-step hidden space-y-5">
          <div><h3 class="text-base font-extrabold text-slate-900">3. ${text.leadership}</h3><p class="mt-1 text-xs text-slate-500">${isAm ? "ለድርጅቱና ለፌዴሬሽኑ የሚያገናኙ ኃላፊዎችን ይግለጹ።" : "Provide the primary contacts for your organization and the federation."}</p></div>
          <div class="rounded-2xl border border-slate-200 p-4 sm:p-5"><h4 class="mb-4 text-sm font-bold text-slate-900">6. ${text.manager}</h4><div class="grid gap-4 sm:grid-cols-2">${field("generalManagerName", text.fullName, "text", true)}${field("generalManagerPhone", text.managerPhone, "tel", true)}${field("generalManagerAltPhone", text.altPhone, "tel")}${field("generalManagerEmail", text.managerEmail, "email")}</div></div>
          <div class="rounded-2xl border border-slate-200 p-4 sm:p-5"><h4 class="mb-4 text-sm font-bold text-slate-900">7. ${text.rep}</h4><div class="grid gap-4 sm:grid-cols-2">${field("representativeName", text.fullName, "text", true)}${field("representativePhone", text.repPhone, "tel", true)}${field("representativeAltPhone", text.altPhone, "tel")}${field("representativeEmail", text.repEmail, "email")}</div></div>
        </section>

        <section data-step="3" class="membership-step hidden space-y-5">
          <div><h3 class="text-base font-extrabold text-slate-900">4. ${text.official}</h3><p class="mt-1 text-xs text-slate-500">${isAm ? "የድርጅቱ ስልጣን ያለው ኃላፊ ፊርማና ማህተም ያስገቡ።" : "Add the authorized signatory's digital signature and the organization's official seal."}</p></div>
          <div class="grid gap-4 sm:grid-cols-2">${field("signatoryName", text.signatory, "text", true)}${field("applicationDate", text.date, "date", true)}</div>
          <div class="rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 class="text-sm font-bold text-slate-900">${text.signature} *</h4>
                <p class="mt-1 text-[11px] leading-5 text-slate-500">${isAm ? "በዲጂታል ይፈርሙ ወይም የተረጋገጠ የፊርማ ምስል ይጫኑ።" : "Choose to sign digitally or upload an authorized signature image (PNG, JPG, WebP)."}</p>
              </div>
              <div class="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button type="button" id="membership-sig-tab-draw" class="rounded-lg bg-[#00158a] px-3 py-1.5 text-[11px] font-bold text-white transition">${isAm ? "በዲጂታል ይፈርሙ" : "Sign Digitally"}</button>
                <button type="button" id="membership-sig-tab-upload" class="rounded-lg px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-white transition">${isAm ? "የፊርማ ምስል ይጫኑ" : "Upload Signature Image"}</button>
              </div>
            </div>
            <div id="membership-sig-draw-panel">
              <div class="flex justify-end mb-2"><button type="button" id="clear-membership-signature" class="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50">${text.clear}</button></div>
              <canvas id="membership-signature-canvas" width="1000" height="260" class="block h-36 w-full cursor-crosshair rounded-xl border border-dashed border-slate-300 bg-slate-50" style="touch-action:none"></canvas>
              <p id="membership-signature-state" class="mt-2 text-[10px] text-slate-500">${isAm ? "ፊርማ አልተሳለም" : "No signature drawn yet"}</p>
            </div>
            <div id="membership-sig-upload-panel" class="hidden">
              <label class="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-blue-300 bg-blue-50/50 px-4 py-6 text-center hover:bg-blue-50">
                <i class="fa-solid fa-signature text-2xl text-[#00158a]"></i>
                <span class="mt-2 text-xs font-bold text-slate-800">${isAm ? "የፊርማ ምስል ይምረጡ" : "Choose authorized signature image"}</span>
                <span class="mt-1 text-[10px] text-slate-500">PNG / JPG / WebP · max 4 MB</span>
                <input id="membership-signature-file" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only">
              </label>
              <div id="membership-signature-preview" class="mt-3 hidden items-center gap-3 rounded-xl bg-slate-50 p-3">
                <img id="membership-signature-image" class="h-14 max-w-[180px] rounded-lg border border-slate-200 bg-white object-contain p-1" alt="Signature preview">
                <span id="membership-signature-name" class="min-w-0 break-all text-xs font-semibold text-slate-700"></span>
              </div>
            </div>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="rounded-2xl border border-slate-200 p-4 sm:p-5"><h4 class="text-sm font-bold text-slate-900">${text.tradeLicense} *</h4><p class="mt-1 text-[11px] text-slate-500">PDF / PNG / JPG / WebP · max 4 MB</p><label class="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-blue-300 bg-blue-50/50 px-4 py-6 text-center hover:bg-blue-50"><i class="fa-regular fa-file-lines text-2xl text-[#00158a]"></i><span class="mt-2 text-xs font-bold text-slate-800">${isAm ? "የንግድ ፈቃድ ይምረጡ" : "Choose trade license"}</span><span class="mt-1 text-[10px] text-slate-500">PDF / PNG / JPG / WebP</span><input id="membership-license-file" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" class="sr-only"></label><div id="membership-license-preview" class="mt-3 hidden items-center gap-3 rounded-xl bg-slate-50 p-3"><i class="fa-solid fa-file-circle-check text-emerald-600"></i><span id="membership-license-name" class="min-w-0 break-all text-xs font-semibold text-slate-700"></span></div></div>
            <div class="rounded-2xl border border-slate-200 p-4 sm:p-5"><h4 class="text-sm font-bold text-slate-900">${text.seal} *</h4><p class="mt-1 text-[11px] text-slate-500">${text.sealHelp}</p><label class="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-blue-300 bg-blue-50/50 px-4 py-6 text-center hover:bg-blue-50"><i class="fa-solid fa-cloud-arrow-up text-2xl text-[#00158a]"></i><span class="mt-2 text-xs font-bold text-slate-800">${isAm ? "ፋይል ይምረጡ" : "Choose seal image"}</span><span class="mt-1 text-[10px] text-slate-500">PNG / JPG / WebP</span><input id="membership-seal-file" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only"></label><div id="membership-seal-preview" class="mt-3 hidden items-center gap-3 rounded-xl bg-slate-50 p-3"><img id="membership-seal-image" class="h-16 w-16 rounded-lg border border-slate-200 bg-white object-contain p-1" alt="Seal preview"><span id="membership-seal-name" class="min-w-0 break-all text-xs font-semibold text-slate-700"></span></div></div>
          </div>
          <label class="flex cursor-pointer items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-xs leading-5 text-slate-700"><input type="checkbox" name="declarationAccepted" required class="mt-0.5 h-4 w-4 shrink-0 accent-[#00158a]"><span>${text.declaration} <em class="not-italic text-rose-600">*</em></span></label>
        </section>

        <section data-step="4" class="membership-step hidden space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div><h3 class="text-base font-extrabold text-slate-900">5. ${isAm ? "የአባልነት ክፍያ እና ማረጋገጫ" : "Membership Payment & Proof"}</h3><p class="mt-1 text-xs text-slate-500">${isAm ? "ከተዘጋጁት የክፍያ መንገዶች በአንዱ ክፍያ ይፈጽሙና የክፍያ ደረሰኝ ምስል ወይም ፎቶ ያያይዙ።" : "Pay via one of the configured channels and attach a clear photo or image of your payment proof."}</p></div>
            <span id="membership-fee-badge" class="rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold text-[#00158a]">ETB 2,500.00</span>
          </div>
          <div id="membership-payment-channels" class="space-y-2.5"></div>
          <div>${field("paymentReference", isAm ? "የክፍያ ማጣቀሻ / ደረሰኝ ቁጥር" : "Payment Transaction Reference / Slip No.", "text", true, "e.g. FT26123AB987")}</div>
          <div class="rounded-2xl border border-slate-200 p-4 sm:p-5">
            <h4 class="text-sm font-bold text-slate-900">${isAm ? "የክፍያ ማረጋገጫ ፎቶ / ምስል" : "Attach Payment Proof Image / Photo"} *</h4>
            <p class="mt-1 text-[11px] text-slate-500">PNG / JPG / WebP / PDF · max 4 MB</p>
            <label class="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-blue-300 bg-blue-50/50 px-4 py-6 text-center hover:bg-blue-50">
              <i class="fa-solid fa-camera text-2xl text-[#00158a]"></i>
              <span class="mt-2 text-xs font-bold text-slate-800">${isAm ? "የክፍያ ደረሰኝ ፎቶ/ምስል ይጫኑ" : "Upload payment proof image or photo"}</span>
              <input id="membership-payment-proof-file" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" class="sr-only">
            </label>
            <div id="membership-payment-preview" class="mt-3 hidden items-center gap-3 rounded-xl bg-slate-50 p-3">
              <img id="membership-payment-image" class="h-16 w-16 rounded-lg border border-slate-200 bg-white object-contain p-1" alt="Payment proof preview">
              <span id="membership-payment-name" class="min-w-0 break-all text-xs font-semibold text-slate-700"></span>
            </div>
          </div>
        </section>

        <section data-step="5" class="membership-step hidden space-y-5"><div><h3 class="text-base font-extrabold text-slate-900">6. ${text.review}</h3><p class="mt-1 text-xs text-slate-500">${text.reviewHelp}</p></div><div id="membership-review-content" class="space-y-3"></div><div class="rounded-xl bg-blue-50 p-4 text-xs leading-5 text-blue-900"><i class="fa-solid fa-shield-halved mr-2"></i>${isAm ? "የላኩት ማመልከቻና የክፍያ ማረጋገጫ ወደ ፌዴሬሽኑ አድሚን ይደርሳል፤ አድሚኑ ከገመገመ በኋላ ሁኔታው ይዘምናል።" : "Your complete application, documents, and payment proof will be sent to the federation's administration for review."}</div></section>
      </div>
      <div class="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8"><button type="button" id="membership-back" class="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50">${text.back}</button><div class="flex items-center justify-end gap-3"><span id="membership-step-number" class="hidden text-[11px] text-slate-400 sm:inline">1 / 5</span><button type="button" id="membership-next" class="rounded-xl bg-[#00158a] px-6 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#00106e]">${text.next} <i class="fa-solid fa-arrow-right ml-2"></i></button><button type="submit" id="membership-final-submit" class="hidden rounded-xl bg-[#00158a] px-6 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#00106e]">${text.submit} <i class="fa-solid fa-paper-plane ml-2"></i></button></div></div>
    </form>`;

  const form = container.querySelector<HTMLFormElement>("#etef-modern-membership-form")!;
  const steps = Array.from(form.querySelectorAll<HTMLElement>("[data-step]"));
  const nextButton = form.querySelector<HTMLButtonElement>("#membership-next")!;
  const backButton = form.querySelector<HTMLButtonElement>("#membership-back")!;
  const submitButton = form.querySelector<HTMLButtonElement>("#membership-final-submit")!;
  const progressBar = form.querySelector<HTMLElement>("#membership-progress-bar")!;
  const stepNumber = form.querySelector<HTMLElement>("#membership-step-number")!;
  const alertBox = form.querySelector<HTMLElement>("#membership-form-alert")!;
  const signatureCanvas = form.querySelector<HTMLCanvasElement>("#membership-signature-canvas")!;
  const context = signatureCanvas.getContext("2d")!;
  context.lineWidth = 4;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "#172554";
  let drawing = false;

  const currentSection = () => steps[activeStep];
  const read = (name: string) => (form.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`)?.value || "").trim();
  const checkedSectors = () => Array.from(form.querySelectorAll<HTMLInputElement>('input[name="sectors"]:checked')).map((input) => input.value);
  const showAlert = (message: string, kind: "error" | "info" = "error") => {
    alertBox.className = `mx-5 mt-5 rounded-xl border px-4 py-3 text-xs sm:mx-8 ${kind === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-blue-200 bg-blue-50 text-blue-800"}`;
    alertBox.textContent = message;
    alertBox.classList.remove("hidden");
    alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const hideAlert = () => alertBox.classList.add("hidden");

  const drawProgress = () => {
    steps.forEach((step, index) => step.classList.toggle("hidden", index !== activeStep));
    progressBar.style.width = `${((activeStep + 1) / steps.length) * 100}%`;
    stepNumber.textContent = `${activeStep + 1} / ${steps.length}`;
    form.querySelectorAll<HTMLElement>("[data-step-dot]").forEach((dot) => {
      const index = Number(dot.dataset.stepDot);
      const complete = index < activeStep;
      const current = index === activeStep;
      dot.className = `mx-auto flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-bold ${complete || current ? "border-[#00158a] bg-[#00158a] text-white" : "border-slate-200 bg-white text-slate-400"}`;
      const label = dot.nextElementSibling as HTMLElement | null;
      if (label) label.className = `mt-1.5 block text-center text-[9px] font-semibold leading-tight ${current ? "text-[#00158a]" : complete ? "text-slate-600" : "text-slate-400"}`;
    });
    backButton.disabled = activeStep === 0;
    backButton.classList.toggle("opacity-40", activeStep === 0);
    nextButton.classList.toggle("hidden", activeStep === steps.length - 1);
    submitButton.classList.toggle("hidden", activeStep !== steps.length - 1);
  };

  const validateStep = () => {
    const required = Array.from(currentSection().querySelectorAll<HTMLInputElement | HTMLSelectElement>("input[required],select[required]"));
    for (const input of required) {
      if (input.type === "checkbox" && input.name === "sectors") continue;
      if (!input.checkValidity()) {
        input.reportValidity();
        input.focus();
        return false;
      }
    }
    if (activeStep === 1) {
      const sel = checkedSectors();
      if (sel.length === 0) {
        showAlert(isAm ? "ቢያንስ አንድ የትራንስፖርት ዘርፍ ይምረጡ።" : "Select at least one transport sector.");
        return false;
      }
      const otherChecked = sel.some((s) => s === "Other" || s === "ሌላ");
      if (otherChecked && read("sectorOther").length < 2) {
        showAlert(isAm ? "እባክዎ ሌላውን የትራንስፖርት ዘርፍ ይግለጹ።" : "Please specify the other transport sector.");
        return false;
      }
      for (let i = 1; i <= 7; i += 1) {
        const row = form.querySelector<HTMLElement>(`[data-membership-board-row="${i}"]`);
        const isAdded = row && !row.classList.contains("hidden");
        const n = read(`board_name_${i}`);
        const r = read(`board_role_${i}`);
        const p = read(`board_phone_${i}`);
        if (i === 1 && (!n || !r || !p || !isValidPhone(p))) {
          showAlert(isAm ? "ቢያንስ የቦርድ አባል 4.1 ስም፣ የሥራ ድርሻና ትክክለኛ ስልክ መሞላት አለባቸው።" : "Board member 4.1 (Full name, role, and valid phone) is required.");
          return false;
        }
        if ((isAdded && i > 1) || (i > 1 && (n || r || p))) {
          if (!n || !r || !p || !isValidPhone(p)) {
            showAlert(isAm ? `የቦርድ አባል 4.${i} መረጃ የተሟላና ትክክለኛ ስልክ ያለው መሆን አለበት (ወይም ረድፉን ያስወግዱ)።` : `Board row 4.${i} must have Full name, Role, and a valid Phone number (or remove the row).`);
            return false;
          }
        }
      }
    }
    if (activeStep === 2) {
      for (const phoneField of ["generalManagerPhone", "generalManagerAltPhone", "representativePhone", "representativeAltPhone"]) {
        const val = read(phoneField);
        if (val && !isValidPhone(val)) {
          showAlert(isAm ? "እባክዎ ትክክለኛ የስልክ ቁጥር ያስገቡ።" : "Please enter a valid phone number.");
          return false;
        }
      }
    }
    if (activeStep === 3) {
      const hasValidSig = sigMode === "draw" ? signatureDrawn : Boolean(sigUploadFile);
      if (!hasValidSig) {
        showAlert(sigMode === "draw" ? text.signatureError : (isAm ? "እባክዎ የተረጋገጠ የፊርማ ምስል ይጫኑ።" : "Please upload an authorized signature image."));
        return false;
      }
      if (!licenseFile) {
        showAlert(isAm ? "እባክዎ የንግድ ፈቃድ ያስገቡ።" : "Please upload the commercial trade license.");
        return false;
      }
      if (!sealFile) {
        showAlert(text.fileError);
        return false;
      }
    }
    if (activeStep === 4) {
      if (!selectedChannelCode) {
        showAlert(isAm ? "እባክዎ የክፍያ መንገድ ይምረጡ።" : "Please select a payment method channel.");
        return false;
      }
      if (!read("paymentReference")) {
        showAlert(isAm ? "እባክዎ የክፍያ ማጣቀሻ ቁጥር ያስገቡ።" : "Please enter your payment transaction reference.");
        return false;
      }
      if (!paymentProofFile) {
        showAlert(isAm ? "እባክዎ የክፍያ ማረጋገጫ ፎቶ ወይም ምስል ያያይዙ።" : "Please attach your payment proof image or photo before continuing.");
        return false;
      }
    }
    hideAlert();
    return true;
  };

  const collectApplication = () => {
    const boardMembers = Array.from({ length: 7 }, (_, index) => ({
      index: `4.${index + 1}`,
      name: read(`board_name_${index + 1}`),
      role: read(`board_role_${index + 1}`),
      phone: read(`board_phone_${index + 1}`),
    })).filter((member) => member.name || member.role || member.phone);
    const sectorOther = read("sectorOther");
    const resolvedSectors = checkedSectors().map((s) => ((s === "Other" || s === "ሌላ") && sectorOther ? `${s}: ${sectorOther}` : s));
    const activeCh = paymentChannels.find((c) => c.code === selectedChannelCode) || paymentChannels[0];
    const payChannelLabel = activeCh?.name_en || selectedChannelCode;
    const payAmountStr = `ETB ${Number(activeCh?.fee_amount_etb || 2500).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return {
      organizationName: user.organizationName || read("organizationName"),
      registeredOrganizationName: user.organizationName || read("organizationName"),
      registeredOrganizationEmail: user.email || read("email"),
      commercialRegNo: read("commercialRegNo"),
      organizationType: read("organizationType"),
      phone: read("phone"),
      email: user.email || read("email"),
      region: read("region"), city: read("city"), subCity: read("subCity"), woreda: read("woreda"), address: read("address"), landmark: read("landmark"),
      sectors: resolvedSectors, sectorOther, members: Math.max(1, Number(read("members")) || 1), vehicles: Math.max(1, Number(read("vehicles")) || 1), boardMembers,
      generalManagerName: read("generalManagerName"), generalManagerPhone: read("generalManagerPhone"), generalManagerAltPhone: read("generalManagerAltPhone"), generalManagerEmail: read("generalManagerEmail"),
      representativeName: read("representativeName"), representativePhone: read("representativePhone"), representativeAltPhone: read("representativeAltPhone"), representativeEmail: read("representativeEmail"),
      signatoryName: read("signatoryName"), applicationDate: read("applicationDate"), declarationAccepted: form.querySelector<HTMLInputElement>('[name="declarationAccepted"]')?.checked === true,
      signatureMode: sigMode,
      tradeLicenseName: licenseFile?.name || "",
      paymentChannel: payChannelLabel,
      paymentReference: read("paymentReference"),
      paymentAmount: payAmountStr,
      paymentProofName: paymentProofFile?.name || "",
    };
  };

  const renderReview = () => {
    const data = collectApplication();
    const review = form.querySelector<HTMLElement>("#membership-review-content")!;
    const items: Array<[string, unknown]> = [
      [text.name, data.organizationName], [text.commercialRegNo, data.commercialRegNo], [text.legal, data.organizationType], [text.phone, data.phone], [text.email, data.email],
      [text.region, data.region], [text.city, `${data.city}${data.subCity ? `, ${data.subCity}` : ""}${data.woreda ? `, Woreda ${data.woreda}` : ""}`], [text.address, `${data.address}${data.landmark ? ` (${data.landmark})` : ""}`], [text.sectors, data.sectors.join(", ")],
      [text.members, data.members], [text.vehicles, data.vehicles], [text.manager, data.generalManagerName], [text.managerPhone, data.generalManagerPhone], [text.altPhone, data.generalManagerAltPhone],
      [text.rep, data.representativeName], [text.repPhone, data.representativePhone], [text.altPhone, data.representativeAltPhone], [text.signatory, data.signatoryName], [text.date, data.applicationDate],
      [isAm ? "የክፍያ መንገድ" : "Payment channel", data.paymentChannel], [isAm ? "የክፍያ ማጣቀሻ" : "Payment reference", data.paymentReference],
    ];
    review.innerHTML = `<div class="grid gap-2 sm:grid-cols-2">${items.map(([label, value]) => `<div class="rounded-xl border border-slate-100 bg-slate-50 p-3"><span class="block text-[10px] text-slate-500">${escapeHtml(label)}</span><strong class="mt-1 block break-words text-xs text-slate-900">${escapeHtml(value || "—")}</strong></div>`).join("")}</div><div class="mt-3 flex flex-wrap gap-2"><span class="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700"><i class="fa-solid fa-signature mr-1"></i>${isAm ? "ፊርማ ተዘጋጅቷል" : "Signature attached"}</span><span class="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700"><i class="fa-solid fa-stamp mr-1"></i>${isAm ? "ማህተም ተዘጋጅቷል" : "Seal attached"}</span><span class="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700"><i class="fa-solid fa-receipt mr-1"></i>${escapeHtml(data.paymentProofName || "Payment Proof")}</span><span class="rounded-full bg-slate-100 px-3 py-1.5 text-[11px] text-slate-600">${data.boardMembers.length} ${isAm ? "የቦርድ አባላት" : "board members"}</span></div>`;
  };

  nextButton.addEventListener("click", () => {
    if (!validateStep()) return;
    if (activeStep === 4) renderReview();
    activeStep = Math.min(activeStep + 1, steps.length - 1);
    drawProgress();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  backButton.addEventListener("click", () => {
    activeStep = Math.max(0, activeStep - 1);
    hideAlert();
    drawProgress();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  form.querySelector<HTMLButtonElement>("#clear-membership-signature")?.addEventListener("click", () => {
    context.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
    signatureDrawn = false;
    form.querySelector<HTMLElement>("#membership-signature-state")!.textContent = isAm ? "ፊርማ አልተሳለም" : "No signature drawn yet";
  });

  const sigTabDraw = form.querySelector<HTMLButtonElement>("#membership-sig-tab-draw");
  const sigTabUpload = form.querySelector<HTMLButtonElement>("#membership-sig-tab-upload");
  const sigDrawPanel = form.querySelector<HTMLElement>("#membership-sig-draw-panel");
  const sigUploadPanel = form.querySelector<HTMLElement>("#membership-sig-upload-panel");
  const switchSigMode = (mode: "draw" | "upload") => {
    sigMode = mode;
    hideAlert();
    if (mode === "draw") {
      sigTabDraw?.classList.add("bg-[#00158a]", "text-white");
      sigTabDraw?.classList.remove("text-slate-700");
      sigTabUpload?.classList.remove("bg-[#00158a]", "text-white");
      sigTabUpload?.classList.add("text-slate-700");
      sigDrawPanel?.classList.remove("hidden");
      sigUploadPanel?.classList.add("hidden");
    } else {
      sigTabUpload?.classList.add("bg-[#00158a]", "text-white");
      sigTabUpload?.classList.remove("text-slate-700");
      sigTabDraw?.classList.remove("bg-[#00158a]", "text-white");
      sigTabDraw?.classList.add("text-slate-700");
      sigUploadPanel?.classList.remove("hidden");
      sigDrawPanel?.classList.add("hidden");
    }
  };
  sigTabDraw?.addEventListener("click", () => switchSigMode("draw"));
  sigTabUpload?.addEventListener("click", () => switchSigMode("upload"));

  form.querySelector<HTMLInputElement>("#membership-signature-file")?.addEventListener("change", (event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0] || null;
    if (sigPreviewUrl) URL.revokeObjectURL(sigPreviewUrl);
    sigUploadFile = null;
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 4 * 1024 * 1024) {
      input.value = "";
      showAlert(isAm ? "የፊርማ ምስሉ PNG/JPG/WebP እና ከ4 MB ያነሰ መሆን አለበት።" : "Signature image must be PNG, JPG, or WebP (max 4 MB).");
      return;
    }
    sigUploadFile = file;
    sigPreviewUrl = URL.createObjectURL(file);
    form.querySelector<HTMLImageElement>("#membership-signature-image")!.src = sigPreviewUrl;
    form.querySelector<HTMLElement>("#membership-signature-name")!.textContent = file.name;
    form.querySelector<HTMLElement>("#membership-signature-preview")!.classList.remove("hidden");
    form.querySelector<HTMLElement>("#membership-signature-preview")!.classList.add("flex");
    hideAlert();
  });

  const point = (event: PointerEvent) => {
    const rect = signatureCanvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (signatureCanvas.width / rect.width),
      y: (event.clientY - rect.top) * (signatureCanvas.height / rect.height),
    };
  };
  signatureCanvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    drawing = true;
    signatureCanvas.setPointerCapture(event.pointerId);
    const p = point(event);
    context.beginPath();
    context.moveTo(p.x, p.y);
  });
  signatureCanvas.addEventListener("pointermove", (event) => {
    if (!drawing) return;
    event.preventDefault();
    const p = point(event);
    context.lineTo(p.x, p.y);
    context.stroke();
    signatureDrawn = true;
    form.querySelector<HTMLElement>("#membership-signature-state")!.textContent = isAm ? "ፊርማው ተሳልቷል" : "Signature captured";
  });
  const stopDrawing = () => { drawing = false; };
  signatureCanvas.addEventListener("pointerup", stopDrawing);
  signatureCanvas.addEventListener("pointercancel", stopDrawing);
  signatureCanvas.addEventListener("pointerleave", stopDrawing);

  const sectorOtherWrap = form.querySelector<HTMLElement>("#membership-sector-other-wrap");
  const syncSectorOtherWrap = () => {
    const hasOther = checkedSectors().some((s) => s === "Other" || s === "ሌላ");
    sectorOtherWrap?.classList.toggle("hidden", !hasOther);
  };
  form.querySelectorAll<HTMLInputElement>('input[name="sectors"]').forEach((cb) => {
    cb.addEventListener("change", syncSectorOtherWrap);
  });

  const syncMembershipBoardControls = () => {
    const visibleCount = Array.from(form.querySelectorAll<HTMLElement>("[data-membership-board-row]")).filter(
      (r) => !r.classList.contains("hidden")
    ).length;
    const addBtn = form.querySelector<HTMLButtonElement>("#membership-add-board-btn");
    const countEl = form.querySelector<HTMLElement>("#membership-board-count");
    addBtn?.classList.toggle("hidden", visibleCount >= 7);
    if (countEl) countEl.textContent = `${visibleCount} / 7`;
  };
  form.querySelector<HTMLButtonElement>("#membership-add-board-btn")?.addEventListener("click", () => {
    const nextRow = Array.from(form.querySelectorAll<HTMLElement>("[data-membership-board-row]")).find((r) =>
      r.classList.contains("hidden")
    );
    if (!nextRow) return;
    nextRow.classList.remove("hidden");
    nextRow.querySelector<HTMLInputElement>("input")?.focus();
    syncMembershipBoardControls();
  });
  form.querySelectorAll<HTMLButtonElement>("[data-membership-remove-board]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = btn.getAttribute("data-membership-remove-board");
      const row = form.querySelector<HTMLElement>(`[data-membership-board-row="${idx}"]`);
      if (!row) return;
      row.querySelectorAll<HTMLInputElement>("input").forEach((inp) => { inp.value = ""; });
      row.classList.add("hidden");
      syncMembershipBoardControls();
    });
  });

  form.querySelector<HTMLInputElement>("#membership-license-file")?.addEventListener("change", (event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0] || null;
    licenseFile = null;
    if (!file) return;
    if (!(["image/png", "image/jpeg", "image/webp", "application/pdf"].includes(file.type)) || file.size > 4 * 1024 * 1024) {
      input.value = "";
      showAlert(isAm ? "የንግድ ፈቃዱ PDF/PNG/JPG/WebP እና ከ4 MB ያነሰ መሆን አለበት።" : "Trade license must be PDF, PNG, JPG, or WebP (max 4 MB).");
      return;
    }
    licenseFile = file;
    form.querySelector<HTMLElement>("#membership-license-name")!.textContent = file.name;
    form.querySelector<HTMLElement>("#membership-license-preview")!.classList.remove("hidden");
    form.querySelector<HTMLElement>("#membership-license-preview")!.classList.add("flex");
    hideAlert();
  });

  form.querySelector<HTMLInputElement>("#membership-seal-file")?.addEventListener("change", (event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0] || null;
    if (sealPreviewUrl) URL.revokeObjectURL(sealPreviewUrl);
    sealFile = null;
    if (!file) return;
    if (!(["image/png", "image/jpeg", "image/webp"].includes(file.type)) || file.size > 4 * 1024 * 1024) {
      input.value = "";
      showAlert(isAm ? "ማህተሙ PNG/JPG/WebP እና ከ4 MB ያነሰ መሆን አለበት።" : "Seal must be a PNG, JPG, or WebP image no larger than 4 MB.");
      return;
    }
    sealFile = file;
    sealPreviewUrl = URL.createObjectURL(file);
    form.querySelector<HTMLImageElement>("#membership-seal-image")!.src = sealPreviewUrl;
    form.querySelector<HTMLElement>("#membership-seal-name")!.textContent = file.name;
    form.querySelector<HTMLElement>("#membership-seal-preview")!.classList.remove("hidden");
    form.querySelector<HTMLElement>("#membership-seal-preview")!.classList.add("flex");
    hideAlert();
  });

  const renderPaymentChannels = () => {
    const channelsEl = form.querySelector<HTMLElement>("#membership-payment-channels");
    const feeBadge = form.querySelector<HTMLElement>("#membership-fee-badge");
    if (!channelsEl) return;
    if (!paymentChannels.some((c) => c.code === selectedChannelCode) && paymentChannels[0]) {
      selectedChannelCode = paymentChannels[0].code;
    }
    const active = paymentChannels.find((c) => c.code === selectedChannelCode) || paymentChannels[0];
    if (feeBadge && active) {
      feeBadge.textContent = `ETB ${Number(active.fee_amount_etb || 2500).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    channelsEl.innerHTML = paymentChannels
      .map((ch) => {
        const checked = ch.code === selectedChannelCode;
        const name = isAm ? ch.name_am || ch.name_en : ch.name_en;
        const instr = isAm ? ch.instructions_am || ch.instructions_en || "" : ch.instructions_en || "";
        return `<label class="block cursor-pointer rounded-xl border p-3.5 transition ${checked ? "border-[#00158a] bg-blue-50/60 ring-1 ring-[#00158a]" : "border-slate-200 bg-white hover:border-slate-300"}"><div class="flex items-start gap-3"><input type="radio" name="membershipPaymentChannel" value="${escapeHtml(ch.code)}" ${checked ? "checked" : ""} class="mt-1 accent-[#00158a]"><div class="min-w-0 flex-1 space-y-1"><div class="flex flex-wrap items-center justify-between gap-2"><span class="text-xs font-extrabold text-slate-900">${escapeHtml(name)}</span><span class="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#00158a] border border-blue-200">${escapeHtml(ch.account_number)}</span></div><div class="text-[11px] text-slate-700">${isAm ? "የሂሳብ ስም፦" : "Account Name:"} <strong>${escapeHtml(ch.account_name)}</strong></div>${instr ? `<p class="text-[11px] text-slate-500">${escapeHtml(instr)}</p>` : ""}</div></div></label>`;
      })
      .join("");
    channelsEl.querySelectorAll<HTMLInputElement>('input[name="membershipPaymentChannel"]').forEach((r) => {
      r.addEventListener("change", () => {
        selectedChannelCode = r.value;
        renderPaymentChannels();
      });
    });
  };
  renderPaymentChannels();
  void fetch(`${(import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "")}/public/payment-methods`)
    .then((r) => (r.ok ? r.json() : null))
    .then((res) => {
      if (Array.isArray(res?.items) && res.items.length > 0) {
        paymentChannels = res.items;
        renderPaymentChannels();
      }
    })
    .catch(() => {});

  form.querySelector<HTMLInputElement>("#membership-payment-proof-file")?.addEventListener("change", (event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0] || null;
    if (paymentProofUrl) URL.revokeObjectURL(paymentProofUrl);
    paymentProofFile = null;
    if (!file) return;
    if (!(["image/png", "image/jpeg", "image/webp", "application/pdf"].includes(file.type)) || file.size > 4 * 1024 * 1024) {
      input.value = "";
      showAlert(isAm ? "የክፍያ ማረጋገጫው PNG/JPG/WebP/PDF እና ከ4 MB ያነሰ መሆን አለበት።" : "Payment proof must be PNG, JPG, WebP, or PDF (max 4 MB).");
      return;
    }
    paymentProofFile = file;
    const prevWrap = form.querySelector<HTMLElement>("#membership-payment-preview")!;
    const prevImg = form.querySelector<HTMLImageElement>("#membership-payment-image")!;
    form.querySelector<HTMLElement>("#membership-payment-name")!.textContent = file.name;
    if (file.type.startsWith("image/")) {
      paymentProofUrl = URL.createObjectURL(file);
      prevImg.src = paymentProofUrl;
      prevImg.classList.remove("hidden");
    } else {
      prevImg.classList.add("hidden");
    }
    prevWrap.classList.remove("hidden");
    prevWrap.classList.add("flex");
    hideAlert();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateStep()) return;
    if (!form.querySelector<HTMLInputElement>('[name="declarationAccepted"]')?.checked) {
      showAlert(isAm ? "ከመላክዎ በፊት ማረጋገጫውን ይቀበሉ።" : "Accept the declaration before submitting.");
      return;
    }
    submitButton.disabled = true;
    submitButton.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i>${isAm ? "በመላክ ላይ..." : "Submitting securely..."}`;
    try {
      const data = collectApplication();
      const signatureBlob = sigMode === "draw" ? await canvasAsPng(signatureCanvas) : sigUploadFile;
      if (!signatureBlob) throw new Error(text.signatureError);
      if (!licenseFile) throw new Error(isAm ? "እባክዎ የንግድ ፈቃድ ያስገቡ።" : "Please upload the trade license.");
      if (!sealFile) throw new Error(text.fileError);
      if (!paymentProofFile) throw new Error(isAm ? "እባክዎ የክፍያ ማረጋገጫ ምስል ያያይዙ።" : "Please attach payment proof.");
      const signatureDataUrl = sigMode === "draw" ? signatureCanvas.toDataURL("image/png") : await readFileAsDataUrl(sigUploadFile!);
      const sealDataUrl = await readFileAsDataUrl(sealFile);
      const payload = new FormData();
      payload.append("application", JSON.stringify(data));
      payload.append("signature", signatureBlob, sigMode === "draw" ? "digital-signature.png" : (sigUploadFile?.name || "signature.png"));
      payload.append("seal", sealFile, sealFile.name);
      payload.append("tradeLicense", licenseFile, licenseFile.name);
      payload.append("paymentProof", paymentProofFile, paymentProofFile.name);
      const response = await fetch(`${MEMBER_API_BASE}/membership/applications`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.message || text.submitError);
      printableHtml = printableApplication(data, result.reference, signatureDataUrl, sealDataUrl);
      const emailMessage = result.notification?.emailSent ? text.emailSent : result.notification?.emailConfigured ? (isAm ? "ማመልከቻው ተቀምጧል፤ የኢሜይል ማረጋገጫው ግን አልተላከም።" : "Application saved, but the receipt email could not be sent.") : text.emailNotConfigured;
      container.innerHTML = `<section class="mx-auto max-w-3xl rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-9"><div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-2xl text-emerald-600"><i class="fa-solid fa-check"></i></div><span class="mt-5 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">${isAm ? "ተልኳል" : "Successfully submitted"}</span><h2 class="mt-2 text-2xl font-extrabold text-slate-900">${text.pending}</h2><p class="mt-2 text-sm leading-6 text-slate-600">${text.pendingInfo}</p><div class="mt-6 rounded-2xl bg-slate-50 p-5"><span class="text-xs text-slate-500">${text.ref}</span><p class="mt-1 font-mono text-xl font-extrabold tracking-wide text-[#00158a]">${escapeHtml(result.reference)}</p></div><p class="mt-4 text-xs text-slate-500">${escapeHtml(emailMessage)}</p><div class="mt-6 flex flex-col gap-3 sm:flex-row"><button type="button" id="download-membership-copy" class="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"><i class="fa-solid fa-download"></i>${text.download}</button><button type="button" id="print-membership-copy" class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00158a] px-5 py-3 text-xs font-bold text-white hover:bg-[#00106e]"><i class="fa-solid fa-print"></i>${text.print}</button><a href="/signin" class="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-slate-800">${text.portal}<i class="fa-solid fa-arrow-right"></i></a></div><p class="mt-5 text-[10px] leading-5 text-slate-400">${isAm ? "ማሳሰቢያ፦ ይህ የማመልከቻ መድረሻ ማረጋገጫ ነው፤ የአባልነት ፈቃድ አይደለም።" : "Receipt only. This is not an official membership approval or certificate."}</p></section>`;
      container.querySelector<HTMLButtonElement>("#download-membership-copy")?.addEventListener("click", () => {
        const blob = new Blob([printableHtml], { type: "text/html;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `ETEF-${result.reference}-application.html`;
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
      container.querySelector<HTMLButtonElement>("#print-membership-copy")?.addEventListener("click", () => {
        const printWindow = window.open("", "_blank");
        if (!printWindow) return;
        printWindow.document.open();
        printWindow.document.write(printableHtml);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => printWindow.print(), 350);
      });
    } catch (error) {
      showAlert((error as Error).message || text.submitError);
      submitButton.disabled = false;
      submitButton.innerHTML = `${text.submit} <i class="fa-solid fa-paper-plane ml-2"></i>`;
    }
  });

  const orgInput = form.querySelector<HTMLInputElement>('[name="organizationName"]');
  const emailInput = form.querySelector<HTMLInputElement>('[name="email"]');
  const phoneInput = form.querySelector<HTMLInputElement>('[name="phone"]');
  if (orgInput && user.organizationName) {
    orgInput.value = user.organizationName;
    orgInput.readOnly = true;
    orgInput.classList.add("bg-slate-50", "font-semibold");
  }
  if (emailInput && user.email) {
    emailInput.value = user.email;
    emailInput.readOnly = true;
    emailInput.classList.add("bg-slate-50", "font-semibold");
  }
  if (phoneInput && user.phone) phoneInput.value = user.phone;
  const signatoryInput = form.querySelector<HTMLInputElement>('[name="signatoryName"]');
  if (signatoryInput) signatoryInput.value = user.fullName;
  const dateInput = form.querySelector<HTMLInputElement>('[name="applicationDate"]');
  if (dateInput) dateInput.value = today;
  drawProgress();
}
