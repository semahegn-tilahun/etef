import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Download, FileText, ChevronRight, CheckCircle2 } from 'lucide-react';
import { api, API_ORIGIN } from '../api';

interface Slide {
  id: string;
  image_url: string;
  alt_en?: string;
  alt_am?: string;
}

export default function HeroSection() {
  const { t, i18n } = useTranslation();
  const am = i18n.language?.startsWith('am');
  const [slides, setSlides] = useState<Slide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    api<{ success: boolean; items: Slide[] }>('/hero-slides')
      .then((res) => {
        if (res && res.items && res.items.length > 0) {
          setSlides(res.items);
        }
      })
      .catch((err) => {
        console.warn('Could not load hero slides, using fallback', err);
      });
  }, []);

  useEffect(() => {
    if (slides.length < 2) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [slides.length]);

  return (
    <section className="relative min-h-[600px] lg:min-h-[660px] flex items-center overflow-hidden bg-[#0A1C3D]">
      {/* Background Image Carousel (ILO Style) */}
      <div className="absolute inset-0 z-0">
        {slides.length > 0 ? (
          slides.map((slide, idx) => (
            <img
              key={slide.id}
              src={`${API_ORIGIN}${slide.image_url}`}
              alt={slide.alt_en || 'ETEF Transport Federation'}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
                idx === currentIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
              }`}
              style={{ transition: 'opacity 1s ease-in-out, transform 8s ease' }}
            />
          ))
        ) : (
          <img
            src="/etef-logo.jpg"
            alt="Hero fallback"
            className="absolute inset-0 w-full h-full object-cover opacity-20 filter blur-sm"
          />
        )}

        {/* Clean Transparent ILO Gradient Overlay:
            Rich dark-blue scrim on the left for crisp typography readability,
            gracefully fading across so the photographic context stays clearly visible */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(10, 28, 61, 0.94) 0%, rgba(15, 43, 92, 0.82) 45%, rgba(15, 43, 92, 0.45) 75%, rgba(10, 28, 61, 0.22) 100%)',
          }}
        />

        {/* Bottom fade into the next section */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A1C3D]/50 to-transparent pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 w-full flex flex-col lg:flex-row items-center justify-between gap-12">
        {/* Left Column: Institutional Headline, Mandate, & Actions */}
        <div className="lg:w-3/5 text-center lg:text-left">
          {/* Institutional Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-white/15 text-white border border-white/25 backdrop-blur-md mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-blue-300 animate-pulse" />
            <span>{am ? 'የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን' : 'ETHIOPIAN TRANSPORT EMPLOYERS’ FEDERATION'}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.12] mb-6 drop-shadow-md">
            {am
              ? 'ለኢትዮጵያ ትራንስፖርት አሠሪዎች ጠንካራ ተቋማዊ ድምፅ'
              : 'The Apex Voice for Ethiopia’s Transport Employers'}
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-blue-100 font-normal leading-relaxed max-w-2xl mx-auto lg:mx-0 mb-9 drop-shadow-sm">
            {am
              ? 'የትራንስፖርት ዘርፉን አሠሪዎች በመወከል፣ በማስተባበርና ዘመናዊ የሙያ አገልግሎቶችን በማቅረብ ዘላቂና ውጤታማ የትራንስፖርት ሥርዓት መገንባት።'
              : 'Dedicated to tripartite social dialogue, decent work, sector representation and modern transport sector development across Ethiopia.'}
          </p>

          {/* Action Buttons with High-Contrast Guarantees (White Button with Blue Text) */}
          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
            <a
              href="/form.docx"
              download="ETEF_Registration_Form.docx"
              className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-100 font-bold rounded-xl shadow-lg flex items-center justify-center gap-2.5 transition-all transform hover:-translate-y-0.5 text-xs uppercase tracking-wider cursor-pointer"
              style={{ color: '#0F2B5C' }}
            >
              <Download className="h-4 w-4" style={{ color: '#0F2B5C' }} />
              <span style={{ color: '#0F2B5C' }}>{t('hero.downloadForm', 'Download Registration Form')}</span>
            </a>

            <a
              href="#board"
              className="w-full sm:w-auto px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border-2 border-white/40 hover:border-white backdrop-blur-md flex items-center justify-center gap-2 transition-all text-xs uppercase tracking-wider cursor-pointer shadow-sm"
              style={{ color: '#ffffff' }}
            >
              <span style={{ color: '#ffffff' }}>{am ? 'የሥራ አመራር ቦርድ' : 'Board of Directors'}</span>
              <ArrowRight className="h-4 w-4 text-white" style={{ color: '#ffffff' }} />
            </a>
          </div>

          {/* Live Statistics Highlights */}
          <div className="grid grid-cols-3 gap-6 pt-9 mt-9 border-t border-white/20 max-w-lg mx-auto lg:mx-0 text-left">
            <div>
              <strong className="block text-2xl lg:text-4xl font-black text-white">34+</strong>
              <span className="text-xs text-blue-200 uppercase tracking-wide font-medium">{am ? 'ማህበራት' : 'Associations'}</span>
            </div>
            <div>
              <strong className="block text-2xl lg:text-4xl font-black text-white">125K+</strong>
              <span className="text-xs text-blue-200 uppercase tracking-wide font-medium">{am ? 'ተሽከርካሪዎች' : 'Fleet Units'}</span>
            </div>
            <div>
              <strong className="block text-2xl lg:text-4xl font-black text-white">4</strong>
              <span className="text-xs text-blue-200 uppercase tracking-wide font-medium">{am ? 'ዘርፎች' : 'Key Sectors'}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Clean Institutional Membership Card */}
        <div className="lg:w-2/5 w-full max-w-md">
          <div className="bg-[#0F2B5C]/85 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/25 text-center relative overflow-hidden group hover:border-white/40 transition-all">
            <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center mx-auto mb-5 text-white shadow-inner">
              <FileText className="h-7 w-7 text-white" />
            </div>

            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/15 text-white border border-white/20 mb-3">
              {am ? 'የአባልነት ምዝገባ' : 'OFFICIAL MEMBERSHIP'}
            </span>

            <h3 className="text-2xl font-bold text-white mb-3">
              {am ? 'የETEF አባል ይሁኑ' : 'Join ETEF Today'}
            </h3>

            <p className="text-blue-100 text-sm leading-relaxed mb-7">
              {am
                ? 'በፌዴሬሽኑ አባልነት በመመዝገብ ተቋማዊ ውክልና፣ የፖሊሲ ተሳትፎና የአባልነት መብቶችን ያግኙ።'
                : 'Become an official member to access tripartite policy representation, collective bargaining protection and legal employer advocacy.'}
            </p>

            <a
              href="/form.docx"
              download="ETEF_Registration_Form.docx"
              className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 text-xs uppercase tracking-wider cursor-pointer"
              style={{ color: '#0F2B5C' }}
            >
              <Download className="h-4 w-4" style={{ color: '#0F2B5C' }} />
              <span style={{ color: '#0F2B5C' }}>{am ? 'ቅጽ አውርድ (.docx)' : 'Download Application (.docx)'}</span>
            </a>

            <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-blue-200">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-300" />
                {am ? 'ይፋዊ እውቅና ያለው' : 'Officially Accredited'}
              </span>
              <a href="/membership" className="text-white hover:text-blue-200 flex items-center gap-1 font-semibold underline underline-offset-2">
                {am ? 'ዝርዝር መረጃ' : 'Learn More'} <ChevronRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Slide Navigation Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === currentIndex ? 'w-7 bg-white shadow-sm' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}