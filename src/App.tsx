import React, { useEffect, useState, type ReactNode } from "react";
import {
  Link,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  ChevronRight,
  Download,
  Phone,
  Mail,
  MapPin,
  Building2,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Calendar,
  Briefcase,
  Users,
  Compass,
  ArrowUpRight,
  Plus,
  Minus
} from "lucide-react";

import Navigation from './components/Navigation';
import HeroSection from './components/HeroSection';
import BoardOfDirectors from './components/BoardOfDirectors';

import MembershipRegister from "./pages/MembershipRegister";
import Admin from "./admin/Admin";
import { api, API_ORIGIN } from "./api";
import AdminLogin from "./auth/AdminLogin";
import ForgotPassword from "./auth/ForgotPassword";
import ResetPassword from "./auth/ResetPassword";
import ProtectedAdmin from "./auth/ProtectedAdmin";
import logo from "./asset/etelogo.jpg";

function Brand() {
  return (
    <Link className="flex items-center gap-3.5 group" to="/">
      <div className="w-12 h-12 rounded-xl bg-white p-1.5 shadow flex items-center justify-center shrink-0 border border-slate-200 group-hover:scale-105 transition-transform">
        <img src={logo} alt="ETEF logo" className="max-w-full max-h-full object-contain" />
      </div>
      <div className="flex flex-col">
        <strong className="text-base font-extrabold tracking-wider text-[#0F2B5C] leading-tight">
          ETHIOPIAN TRANSPORT
        </strong>
        <small className="text-[10px] tracking-widest text-slate-500 font-bold uppercase mt-0.5">
          EMPLOYERS' FEDERATION
        </small>
      </div>
    </Link>
  );
}

function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  align?: "left" | "center";
}) {
  const isCenter = align === "center";
  return (
    <div className={`mb-12 ${isCenter ? "text-center max-w-3xl mx-auto" : "max-w-2xl"}`}>
      {eyebrow && (
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-[#0F2B5C] border border-blue-200 mb-3 ${isCenter ? "mx-auto" : ""}`}>
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{eyebrow}</span>
        </div>
      )}
      <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F2B5C] tracking-tight mb-4">
        {title}
      </h2>
      {isCenter && <div className="h-1 w-16 bg-[#0F2B5C] rounded-full mx-auto mb-4" />}
      {text && <p className="text-slate-600 text-base leading-relaxed">{text}</p>}
    </div>
  );
}

function Home() {
  const { t, i18n } = useTranslation();
  const am = i18n.language.startsWith("am");

  return (
    <>
      <HeroSection />
      <BoardOfDirectors />

      {/* Institutional Overview / About Section */}
      <section className="py-20 lg:py-24 bg-white border-t border-slate-200" id="about-intro">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Institutional Statement */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-[#0F2B5C] border border-blue-200 mb-4">
                <span>01 / ABOUT ETEF</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F2B5C] tracking-tight leading-tight mb-6">
                {am
                  ? 'የትራንስፖርት አሠሪዎችን በመወከልና በማስተባበር ለዘርፉ ዕድገት እንሰራለን'
                  : 'Connecting transport employers through representation, dialogue and practical federation services.'}
              </h2>
              <p className="text-slate-600 text-base leading-relaxed mb-6">
                {am
                  ? 'የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን (ETEF) በአገር አቀፍ ደረጃ በጭነት፣ በሕዝብ ማመላለሻ፣ በፈሳሽ ጭነት እና በልዩ ልዩ የትራንስፖርት ንዑሳን ዘርፎች የተሰማሩ አሠሪዎችን፣ ማህበራትንና ድርጅቶችን የሚያስተባብር ይፋዊ ተቋም ነው።'
                  : 'ETEF provides a unified institutional platform for transport employers, members and partners. The federation brings together information about membership, advocacy, industry dialogue, member interests and opportunities in one accessible digital home.'}
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-white bg-[#0F2B5C] hover:bg-blue-900 px-6 py-3 rounded-xl transition-all shadow-sm"
                >
                  <span>{am ? 'ስለ ፌዴሬሽኑ ተጨማሪ ይመልከቱ' : 'Explore ETEF Mandate'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Column: 4 Interactive Pillars */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                to="/membership"
                className="bg-slate-50 hover:bg-white border border-slate-200 hover:border-[#0F2B5C] p-6 rounded-2xl transition-all shadow-sm hover:shadow-md flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black text-[#0F2B5C] bg-blue-100/70 group-hover:bg-[#0F2B5C] group-hover:text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors">
                    01
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0F2B5C] transition-colors" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F2B5C] mb-1">
                    {am ? 'የአባልነት ምዝገባ' : 'Membership'}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {am ? 'የአባልነት ምዝገባ፣ መረጃና የፌዴሬሽን አገልግሎቶች።' : 'Registration, member information and federation access.'}
                  </p>
                </div>
              </Link>

              <Link
                to="/about"
                className="bg-slate-50 hover:bg-white border border-slate-200 hover:border-[#0F2B5C] p-6 rounded-2xl transition-all shadow-sm hover:shadow-md flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black text-[#0F2B5C] bg-blue-100/70 group-hover:bg-[#0F2B5C] group-hover:text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors">
                    02
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0F2B5C] transition-colors" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F2B5C] mb-1">
                    {am ? 'ተቋማዊ ውክልና' : 'Representation'}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {am ? 'የትራንስፖርት አሠሪዎችን መብትና ጥቅም ማስጠበቅ።' : 'Advocacy and engagement around transport employers\' interests.'}
                  </p>
                </div>
              </Link>

              <Link
                to="/contact"
                className="bg-slate-50 hover:bg-white border border-slate-200 hover:border-[#0F2B5C] p-6 rounded-2xl transition-all shadow-sm hover:shadow-md flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black text-[#0F2B5C] bg-blue-100/70 group-hover:bg-[#0F2B5C] group-hover:text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors">
                    03
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0F2B5C] transition-colors" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F2B5C] mb-1">
                    {am ? 'የዘርፍ ምክክር' : 'Industry Dialogue'}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {am ? 'ከመንግሥትና ከሠራተኞች ማህበራት ጋር ሶስትዮሽ ምክክር።' : 'Tripartite connections among employers, associations and government.'}
                  </p>
                </div>
              </Link>

              <Link
                to="/news"
                className="bg-slate-50 hover:bg-white border border-slate-200 hover:border-[#0F2B5C] p-6 rounded-2xl transition-all shadow-sm hover:shadow-md flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black text-[#0F2B5C] bg-blue-100/70 group-hover:bg-[#0F2B5C] group-hover:text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors">
                    04
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0F2B5C] transition-colors" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F2B5C] mb-1">
                    {am ? 'መረጃና ዜናዎች' : 'News & Publications'}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {am ? 'ወቅታዊ የፌዴሬሽኑ መግለጫዎች፣ ፖሊሲዎችና ዜናዎች።' : 'News, policy updates and current federation communiqués.'}
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Principles Section: Mission, Vision, and Values */}
      <section className="py-20 lg:py-24 bg-slate-50/70 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow={am ? "ተልዕኮና ራዕይ" : "STRATEGIC FOUNDATION"}
            title={am ? "ተልዕኳችንና የወደፊት ራዕያችን" : "Our Institutional Mission & Vision"}
            text={am ? "የኢትዮጵያን የትራንስፖርት ዘርፍ በጠንካራ መርሆችና በዘመናዊ አሠራር እንመራለን።" : "Guided by international labor standards, social dialogue principles, and high-quality commercial transit stewardship."}
          />

          {/* Side-by-Side Mission & Vision Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {/* Mission Card (Deep ILO Navy Surface: White Text on Blue) */}
            <div className="bg-[#0F2B5C] text-white rounded-3xl p-8 sm:p-10 shadow-xl border border-blue-900 flex flex-col justify-between relative overflow-hidden">
              <div>
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 text-white border border-white/20 mb-4">
                  {t("missionTag")}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-4 leading-tight">
                  {t("missionTitle")}
                </h3>
                <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
                  {t("missionText")}
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-white/15 flex items-center gap-2 text-xs text-blue-200 font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-blue-300" />
                <span>ETEF Core Mandate</span>
              </div>
            </div>

            {/* Vision Card (Pure White Surface: Deep Blue Text on White) */}
            <div className="bg-white text-[#0F2B5C] rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-200 flex flex-col justify-between relative overflow-hidden">
              <div>
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-[#0F2B5C] border border-blue-200 mb-4">
                  {t("visionTag")}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F2B5C] mb-4 leading-tight">
                  {t("visionTitle")}
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  {t("visionText")}
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center gap-2 text-xs text-[#0F2B5C] font-semibold uppercase tracking-wider">
                <Compass className="w-4 h-4 text-[#0F2B5C]" />
                <span>Strategic Horizon 2030</span>
              </div>
            </div>
          </div>

          {/* Core Values Panel */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm text-center">
            <h4 className="text-xl font-bold text-[#0F2B5C] mb-2">
              {t("valuesTitle")}
            </h4>
            <p className="text-slate-600 text-sm max-w-2xl mx-auto mb-8">
              {t("valuesText")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {[t("value1"), t("value2"), t("value3"), t("value4"), t("value5"), t("value6")].map((val, idx) => (
                <span
                  key={idx}
                  className="px-5 py-2.5 rounded-full text-xs font-bold bg-blue-50 text-[#0F2B5C] border border-blue-200 shadow-sm hover:border-[#0F2B5C] hover:bg-[#0F2B5C] hover:text-white transition-all cursor-default"
                >
                  {val}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 lg:py-24 bg-white border-t border-slate-200" id="services">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow={t("servicesTag")}
            title={t("servicesTitle")}
            text={t("servicesText")}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              number="01"
              title={t("advocacy")}
              text={t("advocacyText")}
              to="/about"
            />
            <FeatureCard
              number="02"
              title={t("dialogue")}
              text={t("dialogueText")}
              to="/contact"
            />
            <FeatureCard
              number="03"
              title={t("rights")}
              text={t("rightsText")}
              to="/membership"
            />
            <FeatureCard
              number="04"
              title={t("training")}
              text={t("trainingText")}
              to="/about"
            />
          </div>
        </div>
      </section>

      {/* Previews */}
      <NewsPreview />
      <GalleryPreview />
      <VacanciesPreview />
      <ContactPreview />
      <FAQPreview />
      <PartnersPreview />

      {/* Final Call to Action Banner (ILO Navy Surface: White Text + Solid Pure White Button) */}
      <section className="py-16 sm:py-20 bg-[#0F2B5C] text-white border-t border-blue-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 text-white border border-white/20 mb-3">
              OFFICIAL ETEF PLATFORM
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {am ? "አንድ ፌዴሬሽን፤ የታመነ ይፋዊ መድረክ" : "One Federation. One Trusted Digital Home."}
            </h2>
            <p className="text-blue-100 text-sm mt-2 max-w-xl">
              {am
                ? "የትራንስፖርት ዘርፉን አሠሪዎች በጋራ በማስተባበር የተሻለ የንግድና የሥራ ዕድል እንፈጥራለን።"
                : "Join the national federation today to strengthen commercial transport representation and cross-border mobility."}
            </p>
          </div>
          <Link
            to="/contact"
            className="shrink-0 bg-white hover:bg-slate-100 font-bold px-8 py-4 rounded-xl shadow-xl text-xs uppercase tracking-wider transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
            style={{ color: '#0F2B5C' }}
          >
            <span style={{ color: '#0F2B5C' }}>{am ? "ከETEF ጋር ይገናኙ" : "Connect with ETEF"}</span>
            <ArrowUpRight className="w-4 h-4" style={{ color: '#0F2B5C' }} />
          </Link>
        </div>
      </section>
    </>
  );
}

function FeatureCard({
  number,
  title,
  text,
  to,
}: {
  number: string;
  title: string;
  text: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm hover:shadow-xl hover:border-[#0F2B5C] transition-all flex flex-col justify-between group"
    >
      <div>
        <div className="flex items-center justify-between mb-5">
          <span className="w-10 h-10 rounded-xl bg-blue-50 text-[#0F2B5C] font-black text-sm flex items-center justify-center border border-blue-100 group-hover:bg-[#0F2B5C] group-hover:text-white transition-colors">
            {number}
          </span>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0F2B5C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </div>
        <h3 className="text-xl font-bold text-[#0F2B5C] group-hover:text-blue-700 transition-colors mb-3">
          {title}
        </h3>
        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6">
          {text}
        </p>
      </div>
      <div className="h-1 w-8 bg-[#0F2B5C] group-hover:w-16 transition-all rounded-full" />
    </Link>
  );
}

function PreviewShell({
  eyebrow,
  title,
  text,
  to,
  label,
  children,
  className = "",
}: {
  eyebrow: string;
  title: string;
  text: string;
  to: string;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`py-20 lg:py-24 border-t border-slate-200 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading align="center" eyebrow={eyebrow} title={title} text={text} />
        <div className="mb-12">{children}</div>
        <div className="text-center">
          <Link
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-[#0F2B5C] hover:bg-[#0F2B5C] hover:text-white font-bold text-xs uppercase tracking-wider rounded-xl border border-slate-300 hover:border-[#0F2B5C] shadow-sm transition-all"
            to={to}
          >
            <span>{label}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function NewsPreview() {
  const { i18n } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ items: any[] }>("/news")
      .then((r) => setItems(r.items.slice(0, 3)))
      .catch(() => setItems([]));
  }, []);

  return (
    <PreviewShell
      eyebrow="NEWS & EVENTS"
      title={am ? "የፌዴሬሽኑ ወቅታዊ ዜናዎች" : "Latest Federation News"}
      text={
        am
          ? "የፌዴሬሽኑን የቅርብ ጊዜ ዜናዎች፣ ይፋዊ መግለጫዎችና ዝግጅቶች ይከታተሉ።"
          : "Follow the latest policy statements, industry updates, and federation activities."
      }
      to="/news"
      label={am ? "ሁሉንም ዜናዎች ይመልከቱ" : "Explore All News"}
      className="bg-slate-50/70"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {items.map((x) => (
          <article
            key={x.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl overflow-hidden flex flex-col justify-between transition-all group"
          >
            <div>
              <div className="h-52 bg-slate-100 overflow-hidden relative border-b border-slate-100">
                {x.image_url ? (
                  <img
                    src={`${API_ORIGIN}${x.image_url}`}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-blue-50 text-[#0F2B5C] gap-1">
                    <span className="text-3xl font-black">ETEF</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Official Communiqué</span>
                  </div>
                )}
                <div className="absolute top-3 left-3 bg-[#0F2B5C] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-sm">
                  {am ? 'ይፋዊ ዜና' : 'Official Update'}
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                  <Calendar className="w-3.5 h-3.5 text-blue-700" />
                  <span>{x.published_at ? new Date(x.published_at).toLocaleDateString() : "ETEF Release"}</span>
                </div>
                <h3 className="text-lg font-bold text-[#0F2B5C] group-hover:text-blue-700 transition-colors line-clamp-2 mb-2 leading-snug">
                  {am ? x.title_am || x.title_en : x.title_en || x.title_am}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm line-clamp-3 leading-relaxed">
                  {am ? x.excerpt_am || x.excerpt_en : x.excerpt_en || x.excerpt_am}
                </p>
              </div>
            </div>
            <div className="px-6 pb-6 pt-0">
              <Link
                to="/news"
                className="text-xs font-bold text-[#0F2B5C] hover:text-blue-800 flex items-center gap-1.5 transition-all"
              >
                <span>{am ? "ሙሉውን ያንብቡ" : "Read Full Article"}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="text-center py-12 text-slate-400 font-medium">
          <p>{am ? "እስካሁን የታተመ ዜና የለም" : "No news published yet"}</p>
        </div>
      )}
    </PreviewShell>
  );
}

function GalleryPreview() {
  const { i18n } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ items: any[] }>("/gallery/albums")
      .then((r) => setItems(r.items.slice(0, 3)))
      .catch(() => setItems([]));
  }, []);

  return (
    <PreviewShell
      eyebrow="EVENT GALLERY"
      title={am ? "የETEF ዝግጅቶች የፎቶ ማዕከል" : "ETEF Activity & Event Gallery"}
      text={
        am
          ? "የፌዴሬሽኑን ጉባኤዎች፣ የሥራ ስብሰባዎችና አውደ ጥናቶች በፎቶ ይመልከቱ።"
          : "Selected photographic highlights from national transport forums and federation milestones."
      }
      to="/gallery"
      label={am ? "ሁሉንም ፎቶዎች ይመልከቱ" : "Explore Media Gallery"}
      className="bg-white"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {items.map((album: any) => (
          <article
            key={album.id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all group"
          >
            <div className="h-60 bg-slate-100 overflow-hidden relative">
              {album.cover_image_url ? (
                <img
                  src={`${API_ORIGIN}${album.cover_image_url}`}
                  alt=""
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-50 text-[#0F2B5C] font-black text-2xl">
                  ETEF GALLERY
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1C3D]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="p-6">
              <span className="text-[10px] font-bold text-[#0F2B5C] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded uppercase tracking-wider">
                {am ? "የፎቶ አልበም" : "Official Album"}
              </span>
              <h3 className="text-base font-bold text-[#0F2B5C] group-hover:text-blue-700 transition-colors mt-2 mb-3">
                {am ? album.title_am || album.title_en : album.title_en || album.title_am}
              </h3>
              <span className="text-xs font-semibold text-blue-700 flex items-center gap-1">
                {am ? "አልበም ይመልከቱ" : "View Album"} <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="text-center py-12 text-slate-400 font-medium">
          <p>{am ? "የፎቶ አልበሞች የሉም" : "No gallery albums published yet"}</p>
        </div>
      )}
    </PreviewShell>
  );
}

function VacanciesPreview() {
  const { i18n } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ items: any[] }>("/vacancies")
      .then((r) => setItems(r.items.slice(0, 3)))
      .catch(() => setItems([]));
  }, []);

  return (
    <PreviewShell
      eyebrow="CAREERS & OPPORTUNITIES"
      title={am ? "የሥራ ዕድሎች" : "Careers & Federation Vacancies"}
      text={
        am
          ? "በኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን የታተሙ ክፍት የሥራ ቦታዎችን ይመልከቱ።"
          : "Discover professional opportunities to advance the commercial transport sector."
      }
      to="/vacancies"
      label={am ? "ተጨማሪ የሥራ ዕድሎች" : "View All Vacancies"}
      className="bg-slate-50/70"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map((x) => (
          <article
            key={x.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <span className="inline-block px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-[#0F2B5C] border border-blue-200 mb-3">
                {x.employment_type || "OPPORTUNITY"}
              </span>
              <h3 className="text-lg font-bold text-[#0F2B5C] mb-2 leading-snug">
                {am ? x.title_am || x.title_en : x.title_en || x.title_am}
              </h3>
              <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mb-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{x.location || "Addis Ababa, Ethiopia"}</span>
              </p>
            </div>
            {x.closing_date && (
              <div className="pt-4 mt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-700" />
                <span>{am ? "የመጨረሻ ቀን" : "Deadline"}: {new Date(x.closing_date).toLocaleDateString()}</span>
              </div>
            )}
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="text-center py-12 text-slate-400 font-medium">
          <p>{am ? "አሁን የታተመ የሥራ ዕድል የለም" : "No current vacancies at this time."}</p>
        </div>
      )}
    </PreviewShell>
  );
}

function ContactPreview() {
  const { i18n } = useTranslation();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ settings: Record<string, string> }>("/settings")
      .then((r) => setSettings(r.settings))
      .catch(() => setSettings({}));
  }, []);

  return (
    <PreviewShell
      eyebrow="SECRETARIAT & CONTACT"
      title={am ? "ከETEF ጋር ይገናኙ" : "Official Contact & Secretariat"}
      text={
        am
          ? "የፌዴሬሽኑን የተረጋገጡ የግንኙነት መስመሮችና ቢሮ ይጠቀሙ።"
          : "Connect directly with the Ethiopian Transport Employers’ Federation headquarters."
      }
      to="/contact"
      label={am ? "የተሟላ የግንኙነት መረጃ" : "Contact Details"}
      className="bg-white"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-7 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-[#0F2B5C] flex items-center justify-center mb-4">
            <MapPin className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold text-[#0F2B5C] uppercase tracking-wider mb-1">HEADQUARTERS</span>
          <h3 className="text-base font-bold text-[#0F2B5C] mb-1">
            {am ? "አዲስ አበባ፣ ኢትዮጵያ" : "Addis Ababa, Ethiopia"}
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Kirkos Sub-City, Addis Ababa, Ethiopia
          </p>
        </div>

        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-7 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-[#0F2B5C] flex items-center justify-center mb-4">
            <Mail className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold text-[#0F2B5C] uppercase tracking-wider mb-1">OFFICIAL EMAIL</span>
          <a
            href={`mailto:${settings.organization_email || "info@etef.org.et"}`}
            className="text-base font-bold text-[#0F2B5C] hover:underline mb-1"
          >
            {settings.organization_email || "info@etef.org.et"}
          </a>
          <p className="text-xs text-slate-500 leading-relaxed">
            {am ? "ለጥያቄዎችና ይፋዊ ደብዳቤዎች" : "General inquiries and membership submissions"}
          </p>
        </div>

        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-7 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-[#0F2B5C] flex items-center justify-center mb-4">
            <Phone className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold text-[#0F2B5C] uppercase tracking-wider mb-1">DIRECT TELEPHONE</span>
          <a
            href="tel:+251115504880"
            className="text-base font-bold text-[#0F2B5C] hover:underline mb-1"
          >
            +251 (0) 11 550 4880
          </a>
          <p className="text-xs text-slate-500 leading-relaxed">
            Monday – Friday: 8:30 AM – 5:30 PM (EAT)
          </p>
        </div>
      </div>
    </PreviewShell>
  );
}

function FAQPreview() {
  const { i18n } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ items: any[] }>("/faqs")
      .then((r) => setItems(r.items.slice(0, 4)))
      .catch(() => setItems([]));
  }, []);

  return (
    <PreviewShell
      eyebrow="FREQUENTLY ASKED QUESTIONS"
      title={am ? "ተደጋጋሚ ጥያቄዎች" : "Frequently Asked Questions"}
      text={
        am
          ? "ስለ ፌዴሬሽኑ አባልነትና አገልግሎቶች የሚነሱ የተለመዱ ጥያቄዎች።"
          : "Clear answers regarding federation affiliation, representation and statutory mandates."
      }
      to="/faq"
      label={am ? "ሁሉንም ጥያቄዎች ይመልከቱ" : "View All FAQs"}
      className="bg-slate-50/70"
    >
      <div className="max-w-3xl mx-auto space-y-4">
        {items.map((x, idx) => (
          <FaqRow
            key={x.id}
            index={idx}
            question={am ? x.question_am || x.question_en : x.question_en || x.question_am}
            answer={am ? x.answer_am || x.answer_en : x.answer_en || x.answer_am}
          />
        ))}
      </div>
      {!items.length && (
        <div className="text-center py-12 text-slate-400 font-medium">
          <p>{am ? "ጥያቄዎች እስካሁን አልታተሙም" : "No FAQs published yet."}</p>
        </div>
      )}
    </PreviewShell>
  );
}

function FaqRow({
  question,
  answer,
  index,
}: {
  question: string;
  answer: string;
  index: number;
}) {
  const [open, setOpen] = useState(index === 0);

  return (
    <article className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
      <button
        type="button"
        className="w-full text-left py-4 px-6 bg-white hover:bg-slate-50 font-bold text-sm sm:text-base text-[#0F2B5C] flex items-center justify-between gap-4 transition-colors cursor-pointer"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex items-center gap-3">
          <span className="w-6 h-6 rounded-md bg-blue-50 text-[#0F2B5C] text-xs font-black flex items-center justify-center shrink-0">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span>{question}</span>
        </span>
        <span className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-slate-600">
          {open ? <Minus className="w-4 h-4 text-[#0F2B5C]" /> : <Plus className="w-4 h-4" />}
        </span>
      </button>
      {open && (
        <div className="p-6 bg-slate-50/80 border-t border-slate-100 text-slate-600 text-sm leading-relaxed">
          <p>{answer}</p>
        </div>
      )}
    </article>
  );
}

function PartnersPreview() {
  const { i18n } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ items: any[] }>("/partners")
      .then((r) => setItems(r.items.slice(0, 4)))
      .catch(() => setItems([]));
  }, []);

  if (!items.length) return null;

  return (
    <PreviewShell
      eyebrow="PARTNERS & STAKEHOLDERS"
      title={
        am
          ? "ከETEF ጋር አብረው የሚሰሩ አጋሮች"
          : "Institutional Partners & Stakeholders"
      }
      text={
        am
          ? "ETEF ከፌዴራል ሚኒስቴሮች፣ ከአለም አቀፍ ድርጅቶችና ከአሠሪዎች ማህበራት ጋር ተቀራርቦ ይሰራል"
          : "Collaborating with federal authorities, international bodies, and national employers’ platforms."
      }
      to="/partners"
      label={am ? "ሁሉንም አጋሮች ይመልከቱ" : "View All Partners"}
      className="bg-white"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((x) => (
          <PartnerCard key={x.id} item={x} am={am} />
        ))}
      </div>
    </PreviewShell>
  );
}

function PartnerCard({ item, am }: { item: any; am: boolean }) {
  const name = am ? item.name_am || item.name_en : item.name_en || item.name_am;
  return (
    <article className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md flex flex-col items-center text-center gap-4 transition-all group">
      <div className="h-16 w-full flex items-center justify-center">
        {item.logo_url ? (
          <img src={`${API_ORIGIN}${item.logo_url}`} alt={name} className="max-h-14 max-w-full object-contain" />
        ) : (
          <div className="w-14 h-14 rounded-xl bg-blue-50 text-[#0F2B5C] font-black text-lg flex items-center justify-center border border-blue-200">
            {name?.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>
      <div>
        <span className="inline-block text-[10px] font-bold text-[#0F2B5C] uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded mb-1">
          {item.category || "PARTNER"}
        </span>
        <h3 className="text-sm font-bold text-[#0F2B5C] group-hover:text-blue-700 transition-colors">
          {name}
        </h3>
        {(am ? item.description_am : item.description_en) && (
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">
            {am ? item.description_am : item.description_en}
          </p>
        )}
      </div>
    </article>
  );
}

function Page({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: ReactNode;
}) {
  return (
    <div>
      {/* ILO Navy Sub-page Header */}
      <div className="bg-[#0F2B5C] text-white py-14 sm:py-16 border-b border-blue-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 text-blue-200 border border-white/20 mb-3">
            {eyebrow}
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">
            {title}
          </h1>
        </div>
      </div>

      {/* Main Page Content Body */}
      <div className="py-14 sm:py-20 bg-slate-50/60 min-h-[500px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}

function About() {
  return (
    <Page title="About ETEF" eyebrow="OFFICIAL MANDATE">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm">
          <h2 className="text-2xl font-bold text-[#0F2B5C] mb-4">
            Ethiopian Transport Employers' Federation
          </h2>
          <p className="text-slate-600 leading-relaxed mb-6">
            The Ethiopian Transport Employers' Federation (ETEF) is the apex institutional organization
            representing commercial freight, public transit, liquid cargo, and regional transport associations
            across the Federal Democratic Republic of Ethiopia.
          </p>
          <p className="text-slate-600 leading-relaxed mb-6">
            Registered and operating under the national labor and commercial legal frameworks, ETEF serves
            as the dedicated tripartite partner alongside the Ministry of Transport and Logistics, the Ministry
            of Labor and Skills, and workers' transport trade federations.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-100">
            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100">
              <strong className="block text-2xl font-black text-[#0F2B5C]">34+</strong>
              <span className="text-xs text-slate-600 font-semibold uppercase">Affiliated Associations</span>
            </div>
            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100">
              <strong className="block text-2xl font-black text-[#0F2B5C]">125,000+</strong>
              <span className="text-xs text-slate-600 font-semibold uppercase">Fleet Operations</span>
            </div>
            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100">
              <strong className="block text-2xl font-black text-[#0F2B5C]">100%</strong>
              <span className="text-xs text-slate-600 font-semibold uppercase">National Coverage</span>
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}

function Membership() {
  return (
    <Page title="Membership Portal" eyebrow="FEDERATION AFFILIATION">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#0F2B5C] flex items-center justify-center mx-auto mb-6 border border-blue-200">
            <FileText className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2B5C] mb-4">
            Join the National Federation
          </h2>
          <p className="text-slate-600 leading-relaxed max-w-xl mx-auto mb-8">
            Transport employers across freight, public transport, taxi, and towing associations can affiliate with ETEF to gain institutional legal representation, collective bargaining defense, and market networking.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/membership/register"
              className="w-full sm:w-auto px-8 py-3.5 bg-[#0F2B5C] hover:bg-blue-900 text-white font-bold rounded-xl shadow-md transition-all text-xs uppercase tracking-wider cursor-pointer"
            >
              Start Online Registration →
            </Link>
            <a
              href="/form.docx"
              download="ETEF_Registration_Form.docx"
              className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-50 text-[#0F2B5C] font-bold rounded-xl border border-slate-300 shadow-sm transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Form (.docx)</span>
            </a>
          </div>
        </div>
      </div>
    </Page>
  );
}

function News() {
  const { i18n } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ items: any[] }>("/news")
      .then((r) => setItems(r.items))
      .catch(() => setItems([]));
  }, []);

  return (
    <Page title={am ? "የፌዴሬሽኑ ዜናዎችና መግለጫዎች" : "News & Official Announcements"} eyebrow="NEWSROOM">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {items.map((x) => (
          <article
            key={x.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl overflow-hidden flex flex-col justify-between transition-all group"
          >
            <div>
              <div className="h-52 bg-slate-100 overflow-hidden relative">
                {x.image_url ? (
                  <img
                    src={`${API_ORIGIN}${x.image_url}`}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-blue-50 text-[#0F2B5C] font-black text-2xl">
                    ETEF
                  </div>
                )}
              </div>
              <div className="p-6">
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                  {x.published_at ? new Date(x.published_at).toLocaleDateString() : "News Release"}
                </span>
                <h3 className="text-lg font-bold text-[#0F2B5C] mt-2 mb-2 line-clamp-2">
                  {am ? x.title_am || x.title_en : x.title_en || x.title_am}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm line-clamp-3 leading-relaxed">
                  {am ? x.excerpt_am || x.excerpt_en : x.excerpt_en || x.excerpt_am}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="text-center py-16 text-slate-400 font-medium">
          <p>{am ? "እስካሁን የታተመ ዜና የለም" : "No news published yet."}</p>
        </div>
      )}
    </Page>
  );
}

function Gallery() {
  const { i18n } = useTranslation();
  const [albums, setAlbums] = useState<any[]>([]);
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ items: any[] }>("/gallery/albums")
      .then((r) => setAlbums(r.items))
      .catch(() => setAlbums([]));
  }, []);

  return (
    <Page title={am ? "የፎቶና ሚዲያ ማዕከል" : "Media & Photographic Archive"} eyebrow="GALLERY">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {albums.map((album: any) => (
          <article
            key={album.id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all group"
          >
            <div className="h-60 bg-slate-100 overflow-hidden relative">
              {album.cover_image_url ? (
                <img
                  src={`${API_ORIGIN}${album.cover_image_url}`}
                  alt=""
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-50 text-[#0F2B5C] font-black text-2xl">
                  ETEF
                </div>
              )}
            </div>
            <div className="p-6">
              <span className="text-[10px] font-bold text-[#0F2B5C] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded uppercase tracking-wider">
                {am ? "የፎቶ አልበም" : "Official Album"}
              </span>
              <h3 className="text-base font-bold text-[#0F2B5C] mt-2">
                {am ? album.title_am || album.title_en : album.title_en || album.title_am}
              </h3>
            </div>
          </article>
        ))}
      </div>
    </Page>
  );
}

function Vacancies() {
  const { i18n } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ items: any[] }>("/vacancies")
      .then((r) => setItems(r.items))
      .catch(() => setItems([]));
  }, []);

  return (
    <Page title={am ? "የሥራ ዕድሎች" : "Careers & Federation Vacancies"} eyebrow="VACANCIES">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map((x) => (
          <article
            key={x.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <span className="inline-block px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-[#0F2B5C] border border-blue-200 mb-3">
                {x.employment_type || "FULL TIME"}
              </span>
              <h3 className="text-lg font-bold text-[#0F2B5C] mb-2 leading-snug">
                {am ? x.title_am || x.title_en : x.title_en || x.title_am}
              </h3>
              <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mb-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{x.location || "Addis Ababa, Ethiopia"}</span>
              </p>
            </div>
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="text-center py-16 text-slate-400 font-medium">
          <p>{am ? "አሁን የታተመ የሥራ ዕድል የለም" : "No open vacancies at this time."}</p>
        </div>
      )}
    </Page>
  );
}

function Partners() {
  const { i18n } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ items: any[] }>("/partners")
      .then((r) => setItems(r.items))
      .catch(() => setItems([]));
  }, []);

  return (
    <Page title={am ? "አጋሮችና ባለድርሻ አካላት" : "Institutional Partners & Stakeholders"} eyebrow="PARTNERS">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((x) => (
          <PartnerCard key={x.id} item={x} am={am} />
        ))}
      </div>
    </Page>
  );
}

function FAQ() {
  const { i18n } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const am = i18n.language.startsWith("am");

  useEffect(() => {
    api<{ items: any[] }>("/faqs")
      .then((r) => setItems(r.items))
      .catch(() => setItems([]));
  }, []);

  return (
    <Page title={am ? "ተደጋጋሚ ጥያቄዎች" : "Frequently Asked Questions"} eyebrow="FAQ">
      <div className="max-w-3xl mx-auto space-y-4">
        {items.map((x, idx) => (
          <FaqRow
            key={x.id}
            index={idx}
            question={am ? x.question_am || x.question_en : x.question_en || x.question_am}
            answer={am ? x.answer_am || x.answer_en : x.answer_en || x.answer_am}
          />
        ))}
      </div>
    </Page>
  );
}

function Contact() {
  return (
    <Page title="Contact ETEF Headquarters" eyebrow="OFFICIAL SECRETARIAT">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center flex flex-col items-center shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#0F2B5C] flex items-center justify-center mb-5 border border-blue-200">
            <MapPin className="w-7 h-7" />
          </div>
          <span className="text-[10px] font-bold text-[#0F2B5C] uppercase tracking-wider mb-2">HEADQUARTERS</span>
          <h3 className="text-lg font-bold text-[#0F2B5C] mb-2">Addis Ababa, Ethiopia</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Shager City Building, 3rd Floor, B-No: 301, Akaki Kality, Addis Ababa Ethiopia
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center flex flex-col items-center shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#0F2B5C] flex items-center justify-center mb-5 border border-blue-200">
            <Phone className="w-7 h-7" />
          </div>
          <span className="text-[10px] font-bold text-[#0F2B5C] uppercase tracking-wider mb-2">DIRECT LINES</span>
          <a href="tel:+251980724573" className="text-lg font-bold text-[#0F2B5C] hover:underline mb-2">
            +251 980724573 / +251935986148
          </a>
          <p className="text-xs text-slate-500 leading-relaxed">
            Secretariat Executive Line
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center flex flex-col items-center shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#0F2B5C] flex items-center justify-center mb-5 border border-blue-200">
            <Mail className="w-7 h-7" />
          </div>
          <span className="text-[10px] font-bold text-[#0F2B5C] uppercase tracking-wider mb-2">OFFICIAL INBOX</span>
          <a href="mailto:info@etef.org.et" className="text-lg font-bold text-[#0F2B5C] hover:underline mb-2">
            info@etef.org.et
          </a>
          <p className="text-xs text-slate-500 leading-relaxed">
            Federation submissions and inquiries
          </p>
        </div>
      </div>
    </Page>
  );
}

function Footer() {
  const { t, i18n } = useTranslation();
  const am = i18n.language.startsWith("am");

  return (
    <footer className="bg-[#0A1C3D] text-white border-t border-blue-900 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10 text-xs">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 bg-white rounded-xl p-1.5 shadow flex items-center justify-center shrink-0">
                <img src="/etef-logo.jpg" alt="ETEF Logo" className="max-h-full max-w-full object-contain" />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-wider text-white block">ETEF</span>
                <span className="text-[9px] tracking-wider text-blue-200 uppercase font-semibold">
                  Ethiopian Transport Employers' Federation
                </span>
              </div>
            </div>
            <p className="text-slate-300 max-w-md leading-relaxed text-xs">
              {am
                ? "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን በአገር አቀፍ ደረጃ አሠሪዎችን የሚወክል፣ የሶስትዮሽ ማህበራዊ ምክክርን የሚያጎለብትና ዘመናዊ የትራንስፖርት አሠራርን የሚገነባ ይፋዊ ተቋም ነው።"
                : "The official apex federated organization for transport sector employers in Ethiopia, committed to tripartite social dialogue, decent work and commercial transit growth."}
            </p>
          </div>

          {/* Sitemaps */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-4 text-xs">
              {t("explore", "Explore")}
            </h4>
            <ul className="space-y-2.5 text-slate-300">
              <li><Link to="/about" className="hover:text-white transition-colors">{t("about", "About Us")}</Link></li>
              <li><Link to="/membership" className="hover:text-white transition-colors">{t("membership", "Membership")}</Link></li>
              <li><Link to="/news" className="hover:text-white transition-colors">{t("news", "News & Events")}</Link></li>
              <li><Link to="/gallery" className="hover:text-white transition-colors">{t("gallery", "Media Gallery")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-4 text-xs">
              {t("discover", "Discover")}
            </h4>
            <ul className="space-y-2.5 text-slate-300">
              <li><Link to="/vacancies" className="hover:text-white transition-colors">{t("vacancies", "Vacancies")}</Link></li>
              <li><Link to="/partners" className="hover:text-white transition-colors">{t("partners", "Partners")}</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">{t("faq", "FAQ")}</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">{t("contact", "Contact")}</Link></li>
            </ul>
          </div>

          {/* Secretariat Contact */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-4 text-xs">
              {t("connect", "Secretariat")}
            </h4>
            <p className="text-slate-300">Headquarters Shager City Building, 3rd Floor, B-No: 301 Akaki Kality, Addis Ababa Ethiopia</p>
            <p className="text-slate-300 mt-1">Tel: +251 980724573 / +251935986148</p>
            <p className="text-slate-300">Email: info@etef.org.et</p>
            <div className="pt-3">
              <Link
                to="/admin"
                className="inline-block px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white font-semibold text-[11px] transition-colors"
              >
                ⚙️ Admin Management
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-3">
          <p>© {new Date().getFullYear()} Ethiopian Transport Employers' Federation (ETEF). All rights reserved.</p>
          <a
            href="https://mulutilacodecomp.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition-colors font-medium"
          >
            Powered by LXD TEAM
          </a>
        </div>
      </div>
    </footer>
  );
}

function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;
  return (
    <button
      type="button"
      className="fixed bottom-6 right-6 z-40 bg-[#0F2B5C] hover:bg-blue-900 text-white p-3 rounded-full shadow-2xl transition-all cursor-pointer border border-white/20"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <span aria-hidden="true" className="font-bold">⇈</span>
    </button>
  );
}

function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800">
      <Navigation />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/forgot-password" element={<ForgotPassword />} />
      <Route path="/admin/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedAdmin />}>
        <Route path="/admin" element={<Admin />} />
      </Route>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/membership" element={<Membership />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/vacancies" element={<Vacancies />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/partners" element={<Partners />} />
        <Route path="/news" element={<News />} />
        <Route path="/membership/register" element={<MembershipRegister />} />
      </Route>
    </Routes>
  );
}

export default App;