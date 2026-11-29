import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Briefcase, ChevronRight, X, Shield } from 'lucide-react';
import api, { API_ORIGIN } from '../api';
import { initialBoardMembers } from '../data/initialData';

interface BoardMember {
  id: number | string;
  name?: string;
  name_en?: string;
  name_am?: string;
  position?: string;
  title_en?: string;
  title_am?: string;
  title?: string;
  company?: string;
  profile?: string; 
  bio?: string;
  bio_en?: string;
  bio_am?: string;
  image_url?: string;
  organization_en?: string;
  organization_am?: string;
}

export default function BoardOfDirectors() {
  const { t, i18n } = useTranslation();
  const am = i18n.language?.startsWith('am');
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [selectedMember, setSelectedMember] = useState<BoardMember | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/board-members')
      .catch(() => api.get('/board'))
      .then((res: any) => {
         const list = res?.data || (Array.isArray(res) ? res : []);
         if (Array.isArray(list) && list.length > 0) {
           setMembers(list);
         } else {
           setMembers(initialBoardMembers as any);
         }
         setLoading(false);
      })
      .catch((err: any) => {
         console.error("Failed to load board members", err);
         setMembers(initialBoardMembers as any);
         setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="py-24 text-center text-[#0F2B5C] font-semibold flex items-center justify-center gap-2">
        <span className="w-5 h-5 border-2 border-[#0F2B5C] border-t-transparent rounded-full animate-spin" />
        <span>{am ? 'የቦርድ አባላት መረጃ በመጫን ላይ...' : 'Loading Board of Directors...'}</span>
      </div>
    );
  }

  return (
    <section className="py-24 bg-slate-50/70 border-t border-slate-200" id="board">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-100 text-[#0F2B5C] mb-3.5 border border-blue-200">
            <Shield className="w-3.5 h-3.5" />
            <span>{am ? 'ተቋማዊ አመራር' : 'INSTITUTIONAL GOVERNANCE'}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F2B5C] tracking-tight mb-4">
            {am ? 'የሥራ አመራር ቦርድ አባላት' : t('board.title', 'Board of Directors')}
          </h2>
          <div className="h-1 w-16 bg-[#0F2B5C] mx-auto rounded-full mb-5" />
          <p className="text-slate-600 text-base leading-relaxed">
            {am
              ? 'የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን በዘርፉ በቂ ልምድና ዕውቀት ባላቸው የንግድና የድርጅት አመራሮች ይመራል።'
              : 'Governed by distinguished transport operators and employer leaders dedicated to industry policy reform, tripartite dialogue, and national commercial mobility excellence.'}
          </p>
        </div>

        {/* Member Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {members.map((member) => {
            const name = (am && member.name_am) ? member.name_am : (member.name_en || member.name || '');
            const position = (am && member.title_am) ? member.title_am : (member.title_en || member.position || member.title || member.organization_en || member.company || '');
            const organization = (am && member.organization_am) ? member.organization_am : (member.organization_en || member.company || '');
            const profile = (am && member.bio_am) ? member.bio_am : (member.bio_en || member.profile || member.bio || '');
            const imageUrl = member.image_url
              ? (member.image_url.startsWith('http') || member.image_url.startsWith('data:') ? member.image_url : `${API_ORIGIN}${member.image_url}`)
              : '';

            return (
              <div
                key={member.id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-xl border border-slate-200 overflow-hidden flex flex-col justify-between transition-all duration-300 transform hover:-translate-y-1 group"
              >
                <div>
                  {/* Photo Container */}
                  <div className="relative h-72 bg-slate-100 overflow-hidden border-b border-slate-100">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={name}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        style={{ height: '18rem', objectFit: 'cover' }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 gap-2">
                        <User className="w-16 h-16 opacity-40 text-[#0F2B5C]" />
                        <span className="text-xs font-semibold text-slate-500">ETEF Leadership</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A1C3D]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>

                  {/* Member Details */}
                  <div className="p-6 sm:p-7">
                    <span className="inline-block text-[11px] font-bold text-[#0F2B5C] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded uppercase tracking-wider mb-2.5">
                      {position}
                    </span>
                    <h3 className="text-xl font-bold text-[#0F2B5C] group-hover:text-blue-700 transition-colors mb-2">
                      {name}
                    </h3>
                    {organization && (
                      <p className="text-xs text-slate-600 font-medium flex items-center gap-1.5 mb-3.5">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{organization}</span>
                      </p>
                    )}
                    <p className="text-slate-600 text-xs line-clamp-3 leading-relaxed">
                      {profile}
                    </p>
                  </div>
                </div>

                {/* Card Action Button */}
                <div className="px-6 pb-6 pt-0">
                  <button
                    onClick={() => setSelectedMember(member)}
                    className="w-full py-2.5 px-4 text-xs font-bold text-[#0F2B5C] hover:text-white bg-blue-50/80 hover:bg-[#0F2B5C] rounded-xl flex items-center justify-center gap-1.5 transition-all border border-blue-200 hover:border-[#0F2B5C] shadow-sm cursor-pointer"
                  >
                    <span>{am ? 'ሙሉ መገለጫ ይመልከቱ' : 'View Full Profile'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Profile Modal Dialog */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedMember(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header (ILO Navy) */}
            <div className="relative p-6 sm:p-7 bg-[#0F2B5C] text-white flex items-start justify-between border-b border-blue-900">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white/60 shrink-0 bg-blue-900 shadow-md">
                  {selectedMember.image_url ? (
                    <img
                      src={
                        selectedMember.image_url.startsWith('http')
                          ? selectedMember.image_url
                          : `${API_ORIGIN}${selectedMember.image_url}`
                      }
                      alt={selectedMember.name_en || selectedMember.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white">
                      <User className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    {(am && selectedMember.name_am) ? selectedMember.name_am : (selectedMember.name_en || selectedMember.name)}
                  </h3>
                  <p className="text-xs text-blue-200 font-semibold uppercase tracking-wider mt-1">
                    {(am && selectedMember.title_am) ? selectedMember.title_am : (selectedMember.title_en || selectedMember.position || selectedMember.title)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedMember(null)}
                className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-7 space-y-5">
              {((selectedMember as any).organization_en || (selectedMember as any).organization_am || selectedMember.company) && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F2B5C] mb-1">
                    {am ? 'የሚወክሉት ድርጅት / ማህበር' : 'Representing Organization'}
                  </h4>
                  <p className="text-sm font-semibold text-slate-800">
                    {(am && selectedMember.organization_am)
                      ? selectedMember.organization_am
                      : (selectedMember.organization_en || selectedMember.company)}
                  </p>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F2B5C] mb-2">
                  {am ? 'የሕይወት ታሪክና ሙያዊ መገለጫ' : 'Executive Biography'}
                </h4>
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {(am && selectedMember.bio_am)
                    ? selectedMember.bio_am
                    : (selectedMember.bio_en || selectedMember.profile || selectedMember.bio)}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedMember(null)}
                className="px-6 py-2.5 bg-[#0F2B5C] hover:bg-blue-900 text-white text-xs font-bold rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                {am ? 'ዝጋ' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}