import React, { useState } from 'react';
import { Language, CurrentView } from '../../types';

interface NavbarProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  onOpenRegistration: () => void;
  currentView: CurrentView;
  setCurrentView: (view: CurrentView) => void;
}

export default function Navbar({
  language,
  setLanguage,
  onOpenRegistration,
  currentView,
  setCurrentView
}: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const t = {
    en: {
      brand: "ETHIOPIAN TRANSPORT EMPLOYER FEDERATION",
      subTitle: "Recognized Employer Organization • ILO Partner",
      home: "Home",
      about: "About ETEF",
      board: "Board of Directors",
      sectors: "Sectors",
      admin: "Admin Portal",
      downloadForm: "Membership Form",
    },
    am: {
      brand: "የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬရှင်",
      subTitle: "ሕጋዊ የትራንስፖርት አሠሪዎች ፌዴሬရှင်",
      home: "ዋና ገጽ",
      about: "ስለ ፌዴሬሽኑ",
      board: "የዳይሬክተሮች ቦርድ",
      sectors: "የትራንስፖርት ዘርፎች",
      admin: "አድሚን ገጽ",
      downloadForm: "የአባልነት ቅጽ",
    }
  }[language];

  return (
    <header className="sticky top-0 z-40 w-full shadow-md">
      <div className="bg-[#0a1c3d] text-white text-xs py-1.5 px-4 sm:px-8 border-b border-blue-900/50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4 text-slate-300">
            <span>Addis Ababa, Ethiopia</span>
            <span className="hidden md:inline">•</span>
            <span className="hidden md:inline">Member of Ethiopian Employers Federation & ILO Representative Body</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 text-[11px]">Language / ቋንቋ:</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-[#0f2b5c] text-white text-xs rounded border border-blue-700/60 px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-amber-400 cursor-pointer"
              >
                <option value="en">English (INT)</option>
                <option value="am">አማርኛ (Amharic)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <nav className="bg-[#0f2b5c] text-white border-b-4 border-amber-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div 
              onClick={() => setCurrentView('home')} 
              className="flex items-center gap-3.5 cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-full bg-white p-1 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <img 
                  src="/etef-logo.jpg" 
                  alt="ETEF Logo" 
                  className="w-full h-full object-contain rounded-full"
                  onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                    const target = e.currentTarget;
                    target.style.display = 'none';
                    if (target.parentElement) {
                      target.parentElement.innerHTML = '<span class="font-bold text-[#0f2b5c] text-lg">ETEF</span>';
                    }
                  }}
                />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base md:text-lg tracking-wide text-white group-hover:text-amber-300 transition-colors">
                  {t.brand}
                </span>
                <span className="text-xs text-blue-200 font-medium tracking-normal">
                  {t.subTitle}
                </span>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-6 font-medium text-sm">
              <button
                onClick={() => setCurrentView('home')}
                className={`transition-colors py-1 border-b-2 ${currentView === 'home' ? 'text-amber-400 border-amber-400 font-semibold' : 'text-white hover:text-amber-300 border-transparent'}`}
              >
                {t.home}
              </button>
              
              <button
                onClick={() => {
                  setCurrentView('home');
                  setTimeout(() => document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
                }}
                className="text-white hover:text-amber-300 transition-colors py-1"
              >
                {t.about}
              </button>

              <button
                onClick={() => {
                  setCurrentView('home');
                  setTimeout(() => document.getElementById('board-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
                }}
                className="text-white hover:text-amber-300 transition-colors py-1"
              >
                {t.board}
              </button>

              <button
                onClick={() => setCurrentView('admin')}
                className={`transition-colors py-1 px-2.5 rounded text-xs font-semibold uppercase tracking-wider ${currentView === 'admin' ? 'bg-amber-500 text-slate-950' : 'bg-blue-900/60 text-blue-100 hover:bg-blue-800 hover:text-white border border-blue-700/50'}`}
              >
                ⚙️ {t.admin}
              </button>

              <button
                onClick={onOpenRegistration}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>{t.downloadForm}</span>
              </button>
            </div>

            <div className="lg:hidden flex items-center gap-3">
              <button
                onClick={onOpenRegistration}
                className="bg-amber-500 text-slate-950 font-bold text-xs px-3 py-2 rounded"
              >
                {t.downloadForm}
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-white p-2 focus:outline-none"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {isMobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="lg:hidden bg-[#0a1c3d] px-4 pt-2 pb-6 space-y-3 border-t border-blue-900">
            <button
              onClick={() => { setCurrentView('home'); setIsMobileMenuOpen(false); }}
              className="block w-full text-left py-2 text-white font-medium hover:text-amber-300"
            >
              {t.home}
            </button>
            <button
              onClick={() => { 
                setCurrentView('home'); 
                setIsMobileMenuOpen(false);
                setTimeout(() => document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
              }}
              className="block w-full text-left py-2 text-white font-medium hover:text-amber-300"
            >
              {t.about}
            </button>
            <button
              onClick={() => { 
                setCurrentView('home'); 
                setIsMobileMenuOpen(false);
                setTimeout(() => document.getElementById('board-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
              }}
              className="block w-full text-left py-2 text-white font-medium hover:text-amber-300"
            >
              {t.board}
            </button>
            <button
              onClick={() => { setCurrentView('admin'); setIsMobileMenuOpen(false); }}
              className="block w-full text-left py-2 text-amber-400 font-semibold"
            >
              ⚙️ {t.admin}
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}