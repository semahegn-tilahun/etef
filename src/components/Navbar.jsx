// src/components/Navbar.jsx
import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Navbar({ lang = 'am', setLang }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { path: '/', labelAm: 'ዋና ገጽ', labelEn: 'Home' },
    { path: '/about', labelAm: 'ስለ ፌዴሬሽኑ', labelEn: 'About ETEF' },
    { path: '/services', labelAm: 'ዋና ተግባራት', labelEn: 'Mandates & Services' },
    { path: '/leadership', labelAm: 'የቦርድ አመራሮች', labelEn: 'Board Leadership' },
    { path: '/news', labelAm: 'ዜና እና ሁነቶች', labelEn: 'News & Events' },
    { path: '/contact', labelAm: 'ያግኙን', labelEn: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      {/* Top Institutional Bar - ILO Style */}
      <div className="bg-[#0f2942] text-white text-xs py-2 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <span className="font-medium tracking-wide">
            {lang === 'am'
              ? 'የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን ይፋዊ ድረ-ገጽ'
              : "Official Portal — Ethiopian Transport Employers' Federation"}
          </span>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setLang(lang === 'am' ? 'en' : 'am')}
              className="px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/20 transition font-semibold"
            >
              {lang === 'am' ? 'English' : 'አማርኛ'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3.5">
          <img
            src="/etef-logo.jpg"
            alt="ETEF Logo"
            className="h-13 w-13 rounded-full object-cover border border-slate-200"
          />
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#0f2942] leading-tight">
              {lang === 'am'
                ? 'የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን'
                : "Ethiopian Transport Employers' Federation"}
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              {lang === 'am' ? 'የትራንስፖርት ዘርፍ አሠሪዎች ድምፅ' : 'Voice of Transport Sector Employers'}
            </p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'text-[#0284c7] border-[#0284c7]'
                    : 'text-slate-700 border-transparent hover:text-[#0284c7]'
                }`
              }
            >
              {lang === 'am' ? item.labelAm : item.labelEn}
            </NavLink>
          ))}

          <Link
            to="/membership-apply"
            className="ml-2 bg-[#0284c7] hover:bg-[#0369a1] text-white text-sm font-semibold px-5 py-2.5 rounded-md shadow-sm transition"
          >
            {lang === 'am' ? 'አባል ይሁኑ (Apply Online)' : 'Become a Member'}
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 text-slate-700"
          aria-label="Toggle Menu"
        >
          <span className="text-2xl">{mobileOpen ? '✕' : '☰'}</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-6 py-4 space-y-3">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-semibold text-slate-800 hover:text-[#0284c7]"
            >
              {lang === 'am' ? item.labelAm : item.labelEn}
            </NavLink>
          ))}
          <Link
            to="/membership-apply"
            onClick={() => setMobileOpen(false)}
            className="block text-center bg-[#0284c7] text-white py-2.5 rounded-md font-semibold text-sm"
          >
            {lang === 'am' ? 'አባል ይሁኑ' : 'Become a Member'}
          </Link>
        </div>
      )}
    </header>
  );
}