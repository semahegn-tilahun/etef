import React from 'react';
import { Language } from '../types';

interface AboutSectionProps {
  language: Language;
}

export default function AboutSection({ language }: AboutSectionProps) {
  const isAm = language === 'am';

  return (
    <section id="about-section" className="py-16 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-bold tracking-widest text-[#0f2b5c] uppercase bg-blue-100 px-3 py-1 rounded border border-blue-200">
              {isAm ? "ስለ ፌዴሬሽኑ" : "About ETEF Organization"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isAm ? "የትራንስፖርት አሠሪዎችን መብትና ኢኮኖሚያዊ ዕድገት ማስጠበቅ" : "Safeguarding Transport Employers & Driving Sector Excellence"}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              {isAm ? (
                "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬရှင် በኢትዮጵያ የትራንስፖርት ዘርፍ የተሰማሩ የጭነት፣ የሕዝብና የከተማ ትራንስፖርት ድርጅቶችን በመወከል ከአለም አቀፍ የሰራተኞች ድርጅት (ILO) መመሪያዎች ጋር በተጣጣመ መልኩ የሚሰራ ተቋም ነው።"
              ) : (
                "The Ethiopian Transport Employer Federation (ETEF) represents transport sector employers in tripartite consultations with government ministries, national employer federations, and international labor organizations."
              )}
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
              <div className="p-3 bg-white rounded border border-slate-200">
                <h4 className="font-bold text-[#0f2b5c] mb-1">🏛️ ILO Strategic Alignment</h4>
                <p className="text-slate-500">Promoting decent work, employer social security standards, and safety compliance.</p>
              </div>
              <div className="p-3 bg-white rounded border border-slate-200">
                <h4 className="font-bold text-[#0f2b5c] mb-1">🚚 Fleet Modernization</h4>
                <p className="text-slate-500">Advocating for cross-border logistics efficiency and fleet infrastructure support.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white p-6 rounded-xl border border-slate-200 shadow-md space-y-4">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
              {isAm ? "ዋና ዋና ዓላማዎች" : "Core Institutional Pillars"}
            </h3>
            <ul className="space-y-3 text-xs text-slate-700">
              <li className="flex items-start gap-2.5">
                <span className="text-amber-500 font-bold">✓</span>
                <span><strong>Policy Advocacy:</strong> Representing transport share companies in tax, border tariff, and labor legal framework reviews.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-amber-500 font-bold">✓</span>
                <span><strong>Capacity Building:</strong> Driver training programs, safety protocols, and digital dispatch standardization.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-amber-500 font-bold">✓</span>
                <span><strong>Tripartite Representation:</strong> Active seat at the national employer council and ILO consultative forum.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}