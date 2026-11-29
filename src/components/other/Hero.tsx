import React from 'react';
import { Language } from '../../types';

interface HeroProps {
  language: Language;
  onOpenRegistration: () => void;
}

export default function Hero({ language, onOpenRegistration }: HeroProps) {
  const isAm = language === 'am';

  return (
    <section className="relative bg-[#0f2b5c] text-white overflow-hidden py-16 lg:py-24 border-b border-blue-900">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-900/80 border border-blue-700 text-amber-300 text-xs font-semibold uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              {isAm ? "የኢትዮጵያ መሪ የትራንስፖርት አሠሪዎች ድርጅት" : "Ethiopian Apex Transport Employer Body"}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {isAm ? (
                <>የኢትዮጵያ ትራንስፖርት አሠሪዎች <span className="text-amber-400">ፌዴሬရှင်</span></>
              ) : (
                <>Advancing Ethiopia's Transport Sector Through <span className="text-amber-400">Strong Employer Representation</span></>
              )}
            </h1>

            <p className="text-slate-200 text-base sm:text-lg max-w-2xl font-normal leading-relaxed">
              {isAm ? (
                "የአባል ድርጅቶችን መብትና ጥቅም በማስከበር፣ ከአለም አቀፍ የሰራተኞች ድርጅት (ILO) እና ከመንግስት ጋር በመተባበር ዘመናዊ፣ ደህንነቱ የተጠበቀና ቀጣይነት ያለው የትራንስፖርት ኢንዱስትሪ እንገነባለን።"
              ) : (
                "Representing commercial transport sector employers across dry freight, liquid, passenger, and urban transit sectors in policy dialogue, international labor standards, and sector growth."
              )}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onOpenRegistration}
                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-7 py-3.5 rounded shadow-lg transition-all flex items-center justify-center gap-2.5 text-base"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>{isAm ? "የአባልነት ቅጽ ያውርዱ / ያትሙ" : "Download / Print Membership Form"}</span>
              </button>

              <button
                onClick={() => document.getElementById('board-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto bg-blue-900/60 hover:bg-blue-800 text-white font-medium px-6 py-3.5 rounded border border-blue-700/80 transition-colors text-base"
              >
                {isAm ? "የዳይሬክተሮች ቦርድ አባላት" : "Governance & Board"}
              </button>
            </div>

            <div className="pt-6 border-t border-blue-800/80 grid grid-cols-3 gap-4 text-center lg:text-left">
              <div>
                <p className="text-2xl lg:text-3xl font-extrabold text-amber-400">120+</p>
                <p className="text-xs text-slate-300 uppercase tracking-wider mt-0.5">{isAm ? "አባል ድርጅቶች" : "Member Fleet Companies"}</p>
              </div>
              <div>
                <p className="text-2xl lg:text-3xl font-extrabold text-amber-400">15,000+</p>
                <p className="text-xs text-slate-300 uppercase tracking-wider mt-0.5">{isAm ? "የተሸከርካሪዎች ብዛት" : "Commercial Vehicles"}</p>
              </div>
              <div>
                <p className="text-2xl lg:text-3xl font-extrabold text-amber-400">6</p>
                <p className="text-xs text-slate-300 uppercase tracking-wider mt-0.5">{isAm ? "የትራንስፖርት ዘርፎች" : "Federated Sectors"}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#123673] border border-blue-700/60 rounded-lg p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-blue-800 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Institutional Governance</span>
                <span className="text-xs text-blue-200">Official Portal</span>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3 bg-[#0f2b5c] p-3.5 rounded border border-blue-800">
                  <div className="p-2 bg-amber-500/20 text-amber-400 rounded mt-0.5">📜</div>
                  <div>
                    <h4 className="font-semibold text-white">{isAm ? "የአባልነት መሙያ ቅጽ" : "Official Membership Form"}</h4>
                    <p className="text-xs text-slate-300 mt-1">
                      {isAm ? "የተዘጋጀውን የአባልነት ቅጽ በቀጥታ በማውረድና በማተም ማመልከት ይችላሉ።" : "Download and print the official form directly. No online registration steps required."}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-[#0f2b5c] p-3.5 rounded border border-blue-800">
                  <div className="p-2 bg-blue-500/20 text-blue-300 rounded mt-0.5">🏛️</div>
                  <div>
                    <h4 className="font-semibold text-white">{isAm ? "የሥራ ሶስትዮሽ ውይይት" : "Tripartite Social Dialogue"}</h4>
                    <p className="text-xs text-slate-300 mt-1">
                      {isAm ? "ከመንግሥትና ከሠራተኞች ማኅበራት ጋር በአገር አቀፍና በዓለም አቀፍ ደረጃ የፖሊሲ ውይይት።" : "Partnering with MoLS, Ministry of Transport, and ILO on employer rights and transport policy."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={onOpenRegistration}
                  className="w-full text-center text-xs text-amber-300 hover:text-amber-200 font-semibold underline underline-offset-4"
                >
                  {isAm ? "→ የትራንስፖርት ድርጅቶች የአባልነት መሙያ ቅጽን ይመልከቱ" : "→ View & Print ETEF Membership Application Form"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}