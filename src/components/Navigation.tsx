import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, ChevronDown, Download, Phone, ShieldCheck } from 'lucide-react';

export default function Navigation() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const am = i18n.language?.startsWith('am');

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    document.documentElement.lang = lng;
    setIsLangOpen(false);
  };

  const navLinks = [
    { name: t('nav.home', 'Home'), href: '/' },
    { name: t('nav.about', 'About Us'), href: '/about' },
    { name: t('nav.membership', 'Membership'), href: '/membership' },
    { name: t('nav.news', 'News & Events'), href: '/news' },
    { name: t('nav.gallery', 'Gallery'), href: '/gallery' },
    { name: t('nav.vacancies', 'Vacancies'), href: '/vacancies' },
    { name: t('nav.partners', 'Partners'), href: '/partners' },
    { name: t('nav.contact', 'Contact'), href: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-50 shadow-md">
      {/* Institutional Top Utility Bar (ILO Style) */}
      <div className="bg-[#0A1C3D] text-slate-200 text-[11px] py-1.5 px-4 sm:px-6 lg:px-8 border-b border-white/10 hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
            <span className="font-medium tracking-wide">
              {am ? 'የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን — ይፋዊ ተቋማዊ መድረክ' : 'Ethiopian Transport Employers’ Federation — Official Apex Organization'}
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a href="tel:+251115504880" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <Phone className="w-3 h-3 text-blue-300" />
              <span>+251 (0) 11 550 4880</span>
            </a>
            <Link to="/admin" className="text-slate-300 hover:text-white transition-colors">
              {am ? 'የአስተዳዳሪ መግቢያ' : 'Admin Portal'}
            </Link>
          </div>
        </div>
      </div>

      {/* Main ILO Blue Navigation Bar */}
      <nav className="bg-[#0F2B5C] border-b border-blue-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo & Brand */}
            <Link to="/" className="flex items-center gap-3.5 group">
              <div className="h-12 w-12 bg-white rounded-lg p-1.5 shadow flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                <img
                  src="/etef-logo.jpg"
                  alt="ETEF Logo"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-xl tracking-wider text-white leading-none">ETEF</span>
                <span className="text-[10px] tracking-wider text-blue-200 uppercase font-semibold mt-1">
                  {am ? 'የትራንስፖርት አሠሪዎች ፌዴሬሽን' : 'Transport Employers’ Federation'}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center space-x-4 xl:space-x-6">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    className={`font-semibold text-xs tracking-wide uppercase px-2.5 py-1.5 rounded-md transition-colors ${
                      isActive
                        ? 'text-white bg-white/15'
                        : 'text-slate-100 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}

              {/* Language Switcher */}
              <div className="relative">
                <button
                  onClick={() => setIsLangOpen(!isLangOpen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs font-semibold tracking-wide border border-white/20 transition-all cursor-pointer"
                  aria-label="Select Language"
                >
                  <span>{i18n.language === 'am' ? 'አማርኛ' : 'English'}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-80" />
                </button>
                {isLangOpen && (
                  <div className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-xl py-1.5 z-50 border border-slate-200 animate-in fade-in">
                    <button
                      onClick={() => changeLanguage('en')}
                      className="block w-full text-left px-4 py-2 text-xs font-bold hover:bg-blue-50 transition-colors text-[#0F2B5C]"
                      style={{ color: '#0F2B5C' }}
                    >
                      English
                    </button>
                    <button
                      onClick={() => changeLanguage('am')}
                      className="block w-full text-left px-4 py-2 text-xs font-bold hover:bg-blue-50 transition-colors text-[#0F2B5C]"
                      style={{ color: '#0F2B5C' }}
                    >
                      አማርኛ
                    </button>
                  </div>
                )}
              </div>

              {/* Registration CTA Button: Solid Pure White with Deep ILO Blue Text */}
              <a
                href="/form.docx"
                download="ETEF_Registration_Form.docx"
                className="bg-white hover:bg-slate-100 font-extrabold px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-all transform hover:-translate-y-0.5 text-xs uppercase tracking-wider cursor-pointer"
                style={{ color: '#0F2B5C' }}
              >
                <Download className="h-4 w-4" style={{ color: '#0F2B5C' }} />
                <span style={{ color: '#0F2B5C' }}>{t('nav.register', 'Registration')}</span>
              </a>
            </div>

            {/* Mobile Menu Actions */}
            <div className="lg:hidden flex items-center gap-2.5">
              <a
                href="/form.docx"
                download="ETEF_Registration_Form.docx"
                className="bg-white hover:bg-slate-100 font-bold px-3 py-1.5 rounded-md text-xs flex items-center gap-1 shadow-sm"
                style={{ color: '#0F2B5C' }}
              >
                <Download className="h-3.5 w-3.5" style={{ color: '#0F2B5C' }} />
                <span style={{ color: '#0F2B5C' }}>{t('nav.register', 'Register')}</span>
              </a>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-md text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Toggle navigation"
              >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {isOpen && (
          <div className="lg:hidden bg-[#0A1C3D] border-t border-white/10 px-4 py-5 shadow-2xl">
            <div className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setIsOpen(false)}
                  className="text-white hover:bg-white/10 font-semibold py-2.5 px-3 rounded text-sm transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              <div className="border-t border-white/10 pt-4 mt-2">
                <span className="block text-xs uppercase tracking-wider text-blue-200 mb-2 font-medium">Language</span>
                <div className="flex gap-2.5">
                  <button
                    onClick={() => changeLanguage('en')}
                    className={`px-4 py-1.5 rounded text-xs font-bold ${
                      i18n.language === 'en' ? 'bg-white text-[#0F2B5C]' : 'bg-white/10 text-white'
                    }`}
                    style={i18n.language === 'en' ? { color: '#0F2B5C' } : {}}
                  >
                    English
                  </button>
                  <button
                    onClick={() => changeLanguage('am')}
                    className={`px-4 py-1.5 rounded text-xs font-bold ${
                      i18n.language === 'am' ? 'bg-white text-[#0F2B5C]' : 'bg-white/10 text-white'
                    }`}
                    style={i18n.language === 'am' ? { color: '#0F2B5C' } : {}}
                  >
                    አማርኛ
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}