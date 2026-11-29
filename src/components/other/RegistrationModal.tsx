import React from 'react';
import { Language } from '../../types';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export default function RegistrationModal({ isOpen, onClose }: RegistrationModalProps) {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full my-8 border border-slate-300 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-[#0f2b5c] text-white p-5 flex items-center justify-between border-b-4 border-amber-500 no-print">
          <div>
            <h3 className="text-lg font-bold">የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬရှင် - የአባልነት መሙያ ቅጽ</h3>
            <p className="text-xs text-slate-300">Ethiopian Transport Employer Federation • Downloadable & Printable Application Form</p>
          </div>
          
          <button 
            onClick={onClose}
            className="text-slate-300 hover:text-white bg-blue-900/60 p-2 rounded-full hover:bg-blue-800 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 text-xs text-amber-900 flex items-center justify-between no-print">
          <span>ℹ️ <strong>ማሳሰቢያ / Notice:</strong> በዚህ ገጽ ላይ ያለው ቅጽ በቀጥታ ለማተም ወይም ለማውረድ የተዘጋጀ ነው። (Form is downloadable & printable directly).</span>
          
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="bg-[#0f2b5c] hover:bg-blue-900 text-white font-bold px-4 py-1.5 rounded text-xs flex items-center gap-1.5 shadow cursor-pointer"
            >
              🖨️ ማተም / Print Form
            </button>
          </div>
        </div>

        <div className="p-8 overflow-y-auto bg-white text-slate-900 text-sm space-y-6" id="printable-registration-form">
          <div className="text-center space-y-2 border-b-2 border-slate-900 pb-4">
            <h2 className="text-xl font-black text-slate-900 uppercase">የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬရှင်</h2>
            <h3 className="text-base font-bold text-slate-800">ETHIOPIAN TRANSPORT EMPLOYER FEDERATION</h3>
            <p className="text-md font-bold underline mt-2 text-slate-900">የትራንስፖርት ድርጅቶች የአባልነት መሙያ ቅጽ</p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border-b border-dotted border-slate-400 pb-1">
                <span className="font-bold">1. የአክሲዮን ማኅበሩ/ትራንስፖርት ድርጅቱ ስም:</span> ____________________________________
              </div>
              <div className="border-b border-dotted border-slate-400 pb-1">
                <span className="font-bold">2. ክልል:</span> ____________ <span className="font-bold ml-2">ከተማ:</span> ____________
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border-b border-dotted border-slate-400 pb-1">
                <span className="font-bold">ክ/ከተማ:</span> __________________
              </div>
              <div className="border-b border-dotted border-slate-400 pb-1">
                <span className="font-bold">ወረዳ:</span> ____________________
              </div>
              <div className="border-b border-dotted border-slate-400 pb-1">
                <span className="font-bold">ስልክ:</span> ___________________
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border-b border-dotted border-slate-400 pb-1">
                <span className="font-bold">ኢ-ሜይል:</span> _____________________________________
              </div>
              <div className="border-b border-dotted border-slate-400 pb-1">
                <span className="font-bold">ልዩ ቦታ:</span> ___________________________________
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <p className="font-bold">3. የተሰማራበት የትራንስፖርት ዘርፍ (ምልክት ያድርጉ):</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pl-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-blue-900" />
                <span>ደረቅ ጭነት (Dry Cargo)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-blue-900" />
                <span>አገር አቋራጭ የሕዝብ</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-blue-900" />
                <span>ፈሳሽ ጭነት (Liquid)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-blue-900" />
                <span>ታክሲ (Taxi)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-blue-900" />
                <span>ማንሻና መጎተቻ (Towing)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-blue-900" />
                <span>ሌላ (Other)</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="border-b border-dotted border-slate-400 pb-1">
              <span className="font-bold">የአባላቱ ብዛት:</span> ____________________
            </div>
            <div className="border-b border-dotted border-slate-400 pb-1">
              <span className="font-bold">የተሸከርካሪ ብዛት:</span> ____________________
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <p className="font-bold">4. የድርጅቱ የዳይሬክተሮች ቦርድ አባላት ስም፣ የሥራ ድርሻና ስልክ ቁጥር:</p>
            <table className="w-full border-collapse border border-slate-400 text-xs">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-400 p-1.5 text-center w-12">ተ.ቁ</th>
                  <th className="border border-slate-400 p-1.5 text-left">የአባል ስም</th>
                  <th className="border border-slate-400 p-1.5 text-left">የሥራ ድርሻ</th>
                  <th className="border border-slate-400 p-1.5 text-left">ስልክ ቁጥር</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                  <tr key={num}>
                    <td className="border border-slate-400 p-1.5 text-center font-bold">4.{num}</td>
                    <td className="border border-slate-400 p-1.5"></td>
                    <td className="border border-slate-400 p-1.5"></td>
                    <td className="border border-slate-400 p-1.5"></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 pt-2">
            <div className="border-b border-dotted border-slate-400 pb-1">
              <span className="font-bold">5. የዋና ሥራ አስኪያጅ ስም:</span> ________________________________________ 
              <span className="font-bold ml-2">ስልክ:</span> ____________________
            </div>
            <div className="border-b border-dotted border-slate-400 pb-1">
              <span className="font-bold">የአክሲዮን ማኅበሩን/ድርጅቱን በፌዴሬሽኑ የሚወክል የሥራ ኃላፊ ስም:</span> ________________________________________ 
              <span className="font-bold ml-2">ስልክ:</span> ____________________
            </div>
          </div>

          <div className="pt-8 grid grid-cols-2 gap-8 items-end">
            <div className="space-y-2">
              <p><span className="font-bold">ቀን (Date):</span> ____________________</p>
              <p><span className="font-bold">ፊርማ (Signature):</span> ____________________</p>
            </div>
            <div className="border-2 border-dashed border-slate-400 h-24 flex items-center justify-center text-xs text-slate-400 font-bold">
              የድርጅቱ ማኅተም (Official Stamp)
            </div>
          </div>
        </div>

        <div className="bg-slate-100 px-6 py-4 border-t border-slate-300 flex items-center justify-between no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-700 hover:text-slate-900 font-semibold text-xs cursor-pointer"
          >
            ዘጋ / Close
          </button>
          
          <button
            onClick={handlePrint}
            className="bg-[#0f2b5c] hover:bg-blue-900 text-white font-bold px-6 py-2 rounded text-xs shadow flex items-center gap-2 cursor-pointer"
          >
            🖨️ አትም / Print Form
          </button>
        </div>
      </div>
    </div>
  );
}