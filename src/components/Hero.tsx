import React, { useState, useEffect } from 'react';

interface Slide {
  id: number;
  image: string;
  title: string;
  subtitle: string;
}

const slides: Slide[] = [
  {
    id: 1,
    image: '/images/hero-1.jpg',
    title: 'የኢትዮጵያ ትራንስፖርት አሰሪዎች ፌዴሬሽን',
    subtitle: 'አብረን ለተሻለ የትራንስፖርት ዘርፍ እንሰራለን',
  },
  {
    id: 2,
    image: '/images/hero-2.jpg',
    title: 'አባል ይሁኑ',
    subtitle: 'የፌዴሬሽኑ አባል በመሆን መብትዎን ያስጠብቁ፣ የጋራ ተጠቃሚነትን ያረጋግጡ',
  }
];

export const Hero: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 10000); // በየ 10 ሰከንዱ ይቀየራል
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-gray-900">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={slide.image}
            alt={slide.title}
            className="object-cover w-full h-full opacity-60"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-wide">
              {slide.title}
            </h1>
            <p className="text-lg md:text-2xl text-gray-200 mb-8 max-w-2xl">
              {slide.subtitle}
            </p>
            <a
              href="/register"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-md transition duration-300"
            >
              አባል ይሁኑ
            </a>
          </div>
        </div>
      ))}
    </div>
  );
};