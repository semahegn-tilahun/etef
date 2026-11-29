import React, { useState } from 'react';
import { BoardMember, Language } from '../../types';

interface AdminBoardProps {
  boardMembers: BoardMember[];
  setBoardMembers: React.Dispatch<React.SetStateAction<BoardMember[]>>;
  language: Language;
  onBackToSite: () => void;
}

export default function AdminBoard({
  boardMembers,
  setBoardMembers,
  language,
  onBackToSite
}: AdminBoardProps) {
  const isAm = language === 'am';
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<BoardMember, 'id'>>({
    name: '',
    title: '',
    company: '',
    sector: 'Dry Cargo Transport',
    phone: '',
    email: '',
    bio: ''
  });

  const handleEdit = (member: BoardMember) => {
    setEditingId(member.id);
    setFormData({
      name: member.name,
      title: member.title,
      company: member.company,
      sector: member.sector,
      phone: member.phone,
      email: member.email,
      bio: member.bio
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm(isAm ? "ይህን ቦርድ አባል እርግጠኛ ሆነው መሰረዝ ይፈልጋሉ?" : "Are you sure you want to delete this board member profile?")) {
      const updated = boardMembers.filter(m => m.id !== id);
      setBoardMembers(updated);
      localStorage.setItem('etef_board_members', JSON.stringify(updated));
    }
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.name || !formData.title) return;

    let updated: BoardMember[];
    if (editingId) {
      updated = boardMembers.map(m => m.id === editingId ? { ...formData, id: editingId } : m);
    } else {
      const newMember: BoardMember = { ...formData, id: Date.now().toString() };
      updated = [...boardMembers, newMember];
    }

    setBoardMembers(updated);
    localStorage.setItem('etef_board_members', JSON.stringify(updated));
    setEditingId(null);
    setFormData({
      name: '',
      title: '',
      company: '',
      sector: 'Dry Cargo Transport',
      phone: '',
      email: '',
      bio: ''
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between border-b border-slate-200 pb-5 mb-8">
        <div>
          <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded border border-amber-200">Admin Control Panel</span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
            {isAm ? "የዳይሬክተሮች ቦርድ ማስተዳደሪያ ገጽ" : "Board of Directors Profile Management"}
          </h2>
        </div>

        <button
          onClick={onBackToSite}
          className="bg-[#0f2b5c] hover:bg-blue-900 text-white text-xs font-bold px-4 py-2 rounded shadow transition-colors cursor-pointer"
        >
          ← {isAm ? "ወደ ዋናው ገጽ ተመለስ" : "Back to Public Site"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-3 mb-4">
            {editingId ? (isAm ? "አባል መረጃ አዝምን" : "Edit Board Member") : (isAm ? "አዲስ የቦርድ አባል መዝግብ" : "Add New Board Member")}
          </h3>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name (ስም)</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-slate-300 rounded p-2 focus:ring-1 focus:ring-blue-900"
                placeholder="e.g. Ato Bekele Tadesse"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Board Title / Role (የሥራ ድርሻ)</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full border border-slate-300 rounded p-2 focus:ring-1 focus:ring-blue-900"
                placeholder="e.g. Board President / Executive Member"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Company / Organization (ድርጅት)</label>
              <input
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full border border-slate-300 rounded p-2 focus:ring-1 focus:ring-blue-900"
                placeholder="e.g. National Freight S.C."
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Transport Sector (ዘርፍ)</label>
              <select
                value={formData.sector}
                onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                className="w-full border border-slate-300 rounded p-2 focus:ring-1 focus:ring-blue-900"
              >
                <option value="Dry Cargo Transport">Dry Cargo Transport (ደረቅ ጭነት)</option>
                <option value="Cross-Border Freight">Cross-Border Freight</option>
                <option value="Liquid & Fuel Transport">Liquid & Fuel Transport (ፈሳሽ)</option>
                <option value="Cross-Country Passenger">Cross-Country Passenger (የሕዝብ)</option>
                <option value="Urban Taxi & Transit">Urban Taxi & Transit (ታክሲ)</option>
                <option value="Lifting & Towing">Lifting & Towing (ማንሻና መጎተቻ)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone (ስልክ)</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full border border-slate-300 rounded p-2 focus:ring-1 focus:ring-blue-900"
                  placeholder="+251 9..."
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email (ኢ-ሜይል)</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full border border-slate-300 rounded p-2 focus:ring-1 focus:ring-blue-900"
                  placeholder="name@etef.org"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Bio / Profile Summary</label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full border border-slate-300 rounded p-2 focus:ring-1 focus:ring-blue-900"
                placeholder="Brief professional background..."
              ></textarea>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 bg-[#0f2b5c] hover:bg-blue-900 text-white font-bold py-2.5 rounded transition-colors cursor-pointer"
              >
                {editingId ? (isAm ? "አስቀምጥ" : "Save Changes") : (isAm ? "መዝግብ" : "Add Member")}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-2.5 rounded font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 shadow-sm overflow-x-auto">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-3 mb-4">
            Current Active Directors ({boardMembers.length})
          </h3>

          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <th className="p-2.5">Name</th>
                <th className="p-2.5">Role</th>
                <th className="p-2.5">Sector</th>
                <th className="p-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {boardMembers.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="p-2.5 font-bold text-slate-900">{m.name}</td>
                  <td className="p-2.5 text-slate-600">{m.title}</td>
                  <td className="p-2.5"><span className="bg-blue-50 text-blue-900 px-2 py-0.5 rounded border border-blue-200">{m.sector}</span></td>
                  <td className="p-2.5 text-right space-x-2">
                    <button
                      onClick={() => handleEdit(m)}
                      className="text-blue-700 hover:text-blue-900 font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="text-red-600 hover:text-red-800 font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}