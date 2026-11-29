// src/components/NavbarAndHero.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const HERO_SLIDES = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1920&q=85',
    badge: 'የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን',
    title: 'ዘመናዊና ተወዳዳሪ የትራንስፖርት ዘርፍ ለኢትዮጵያ ብልጽግና',
    subtitle: 'በሀገር አቀፍና በድንበር ተሻጋሪ የትራንስፖርት ዘርፍ የተሰማሩ አሠሪዎችን መብትና ጥቅም በማስጠበቅ ዘላቂ የኢንዱስትሪ ሰላም እንገነባለን።',
    primaryCta: { label: 'አባል ይሁኑ (Become a Member)', to: '/membership-apply' },
    secondaryCta: { label: 'ስለ ፌዴሬሽኑ', to: '/about' },
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1920&q=85',
    badge: 'የአሠሪዎች ይፋዊ ተወካይ',
    title: 'የፖሊሲ ውክልና እና የሶስትዮሽ የሥራ ግንኙነት መድረክ',
    subtitle: 'ከመንግሥት አካላት፣ ከሠራተኛ ማኅበራትና ከዓለም አቀፍ ተቋማት ጋር በመተባበር ለትራንስፖርት አሠሪዎች ምቹ የሥራ ምኅዳር እንፈጥራለን።',
    primaryCta: { label: 'ኦንላይን ይመዝገቡ', to: '/membership-apply' },
    secondaryCta: { label: 'አገልግሎቶቻችን', to: '/services' },
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1920&q=85',
    badge: 'ዲጂታል የአባልነት አገልግሎት',
    title: 'ቢሮ ድረስ መምጣት ሳይጠበቅብዎ በኦንላይን አባል ይሁኑ',
    subtitle: 'አንድና ከዚያ በላይ ተሽከርካሪና ሾፌር ያለው ማንኛውም የትራንስፖርት አሠሪ ቅጹን በኦንላይን ሞልቶ፣ በዲጂታል ፊርማና ማህተም አረጋግጦ ወዲያውኑ ማመልከት ይችላል።',
    primaryCta: { label: 'የአባልነት ቅጽ ይሙሉ', to: '/membership-apply' },
    secondaryCta: { label: 'ያግኙን', to: '/contact' },
  },
];

const NAV_LINKS = [
  { label: 'መነሻ (Home)', to: '/' },
  { label: 'ስለ እኛ (About)', to: '/about' },
  { label: 'አገልግሎቶች (Services)', to: '/services' },
  { label: 'ዜና እና መረጃ (News)', to: '/news' },
  { label: 'አድራሻ (Contact)', to: '/contact' },
];

export function CleanNavbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#0c2340] text-white shadow-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* ሎጎ እና የፌዴሬሽኑ ስም */}
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/etef-logo.jpg"
            alt="ETEF Logo"
            className="h-12 w-12 rounded-full object-cover border-2 border-sky-400"
          />
          <div>
            <span className="block text-base sm:text-lg font-bold tracking-tight leading-snug">
              የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን
            </span>
            <span className="block text-xs text-sky-200 tracking-wide">
              Ethiopian Transport Employers&apos; Federation
            </span>
          </div>
        </Link>

        {/* ዋና የNavigation ሊንኮች (ያለ ምንም የኮሪደር ዝርዝር) */}
        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm font-medium transition-colors py-2 border-b-2 ${
                  isActive
                    ? 'border-sky-400 text-sky-300'
                    : 'border-transparent text-slate-200 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            to="/membership-apply"
            className="ml-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-5 py-2.5 rounded-md text-sm transition shadow-sm"
          >
            አባል ይሁኑ
          </Link>
        </nav>

        {/* የሞባይል ሜኑ ቁልፍ */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-md text-slate-200 hover:bg-white/10"
          aria-label="Toggle Menu"
        >
          <span className="text-xl">{mobileOpen ? '✕' : '☰'}</span>
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#091b32] px-4 pt-2 pb-5 space-y-2 border-t border-white/10">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm text-slate-200 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/membership-apply"
            onClick={() => setMobileOpen(false)}
            className="block text-center bg-sky-500 text-slate-950 font-bold py-2.5 rounded-md text-sm mt-3"
          >
            አባል ይሁኑ (Become a Member)
          </Link>
        </div>
      )}
    </header>
  );
}

export function CorporateHero() {
  const [currentSlide, setCurrentSlide] = useState(0);

  // በየ10 ሰከንዱ (10000ms) ምስሉንና ጽሑፉን አንድ ላይ ይቀያይራል
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[currentSlide];

  return (
    <section className="relative h-[580px] sm:h-[640px] w-full overflow-hidden bg-slate-900">
      {/* የሚቀያየሩ የጀርባ ምስሎች ከቀስታ እንቅስቃሴ (Scale Effect) ጋር */}
      {HERO_SLIDES.map((item, idx) => (
        <div
          key={item.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          <img
            src={item.image}
            alt={item.title}
            className={`w-full h-full object-cover transform transition-transform duration-[10000ms] ease-linear ${
              idx === currentSlide ? 'scale-110' : 'scale-100'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0c2340]/95 via-[#0c2340]/80 to-slate-900/40" />
        </div>
      ))}

      {/* ከጀርባ ምስሉ ጋር አብሮ የሚቀያየር ጥርት ያለ የሽፋን መልዕክት */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
        <div className="max-w-2xl text-white space-y-6 transition-all duration-700">
          <span className="inline-block bg-sky-500/20 border border-sky-400/40 text-sky-300 text-xs sm:text-sm font-semibold px-3.5 py-1.5 rounded-full">
            {slide.badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight">
            {slide.title}
          </h1>
          <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-normal">
            {slide.subtitle}
          </p>
          <div className="pt-2 flex flex-wrap gap-4">
            <Link
              to={slide.primaryCta.to}
              className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-7 py-3.5 rounded-md text-sm sm:text-base shadow-lg transition"
            >
              {slide.primaryCta.label}
            </Link>
            <Link
              to={slide.secondaryCta.to}
              className="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold px-7 py-3.5 rounded-md text-sm sm:text-base backdrop-blur-sm transition"
            >
              {slide.secondaryCta.label}
            </Link>
          </div>
        </div>
      </div>

      {/* የስላይድ መቆጣጠሪያ ነጥቦች */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
        {HERO_SLIDES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-2.5 rounded-full transition-all ${
              idx === currentSlide ? 'w-10 bg-sky-400' : 'w-2.5 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </section>
  );
}