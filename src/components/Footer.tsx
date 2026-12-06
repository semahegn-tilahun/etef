import React from 'react';
import { Language } from '../types';

interface FooterProps {
  language: Language;
  onOpenAdmin: () => void;
}

export default function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-[#0A1C3D] text-white border-t border-blue-900 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10 text-xs">
          <div className="space-y-3.5 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white p-1.5 shadow flex items-center justify-center shrink-0">
                <img src="/etef-logo.jpg" alt="Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-white block">ETEF</span>
                <span className="text-[9px] uppercase tracking-wider text-blue-200 font-semibold">
                  Ethiopian Transport Employers' Federation
                </span>
              </div>
            </div>
            <p className="text-slate-300 max-w-md leading-relaxed text-xs">
              The official federated organization for transport sector employers in Ethiopia, committed to tripartite social dialogue, decent work and commercial transit growth.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-3 text-xs">Headquarters</h4>
            <p className="text-slate-300">Headquarters Shager City Building, 3rd Floor, B-No: 301 Akaki Kality, Addis Ababa Ethiopia</p>
            <p className="text-slate-300 mt-1">Tel: +251 980724573 / +251935986148</p>
            <p className="text-slate-300">Email: info@etef.org.et</p>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-3 text-xs">Admin Management</h4>
            <button
              onClick={onOpenAdmin}
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-4 py-2 rounded-lg border border-white/20 cursor-pointer transition-colors text-xs"
            >
              ⚙️ Manage Board Members
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
          <p>© {new Date().getFullYear()} Ethiopian Transport Employers' Federation (ETEF). All rights reserved.</p>
          <p>Designed by <a href="https://mulutilacodecomp.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">LXD TEAM</a></p>
        </div>
      </div>
    </footer>
  );
}