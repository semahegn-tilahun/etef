import React, { useEffect, useState } from "react";
import { api, API_ORIGIN } from "../api";
import { Edit, Trash2, Plus, Save, X, User, Image, ArrowUpDown, CheckCircle, EyeOff } from "lucide-react";

export interface BoardMember {
  id: number | string;
  name_en: string;
  name_am?: string;
  title_en: string;
  title_am?: string;
  organization_en?: string;
  organization_am?: string;
  bio_en?: string;
  bio_am?: string;
  image_url?: string;
  display_order: number;
  is_active: boolean;
}

const emptyForm: Omit<BoardMember, "id"> = {
  name_en: "",
  name_am: "",
  title_en: "",
  title_am: "",
  organization_en: "",
  organization_am: "",
  bio_en: "",
  bio_am: "",
  display_order: 1,
  is_active: true,
};

export default function AdminBoardManagement({ notify }: { notify?: (msg: string) => void }) {
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [formData, setFormData] = useState<Omit<BoardMember, "id">>(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const res = await api.get<{ success: boolean; data: BoardMember[] }>("/board/admin");
      setMembers(res.data || []);
    } catch (err: any) {
      notify?.(err.message || "Unable to load board members");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleEdit = (member: BoardMember) => {
    setEditingId(member.id);
    setFormData({
      name_en: member.name_en || (member as any).name || "",
      name_am: member.name_am || "",
      title_en: member.title_en || (member as any).position || "",
      title_am: member.title_am || "",
      organization_en: member.organization_en || "",
      organization_am: member.organization_am || "",
      bio_en: member.bio_en || (member as any).profile || "",
      bio_am: member.bio_am || "",
      display_order: member.display_order ?? 1,
      is_active: member.is_active !== false,
    });
    setSelectedFile(null);
    setPreviewUrl(
      member.image_url
        ? member.image_url.startsWith("http")
          ? member.image_url
          : `${API_ORIGIN}${member.image_url}`
        : null
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReset = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      display_order: members.length + 1,
    });
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name_en.trim() || !formData.title_en.trim()) {
      notify?.("English name and title are required.");
      return;
    }

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("name_en", formData.name_en);
      payload.append("name_am", formData.name_am || "");
      payload.append("title_en", formData.title_en);
      payload.append("title_am", formData.title_am || "");
      payload.append("organization_en", formData.organization_en || "");
      payload.append("organization_am", formData.organization_am || "");
      payload.append("bio_en", formData.bio_en || "");
      payload.append("bio_am", formData.bio_am || "");
      payload.append("display_order", String(formData.display_order));
      payload.append("is_active", String(formData.is_active));

      // Also append legacy aliases for full compatibility
      payload.append("name", formData.name_en);
      payload.append("position", formData.title_en);
      payload.append("profile", formData.bio_en || "");

      if (selectedFile) {
        payload.append("image", selectedFile);
      }

      if (editingId) {
        await api.put(`/board/${editingId}`, payload);
        notify?.("Board member profile updated successfully.");
      } else {
        await api.post("/board", payload);
        notify?.("Board member created successfully.");
      }

      handleReset();
      await fetchMembers();
    } catch (err: any) {
      notify?.(err.message || "Failed to save board member.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number | string) => {
    if (!window.confirm("Are you sure you want to delete this board member profile?")) return;
    try {
      await api.delete(`/board/${id}`);
      notify?.("Board member deleted successfully.");
      await fetchMembers();
      if (editingId === id) handleReset();
    } catch (err: any) {
      notify?.(err.message || "Failed to delete board member.");
    }
  };

  const filteredMembers = members.filter((m) => {
    const q = searchTerm.toLowerCase();
    return (
      (m.name_en || "").toLowerCase().includes(q) ||
      (m.name_am || "").toLowerCase().includes(q) ||
      (m.title_en || "").toLowerCase().includes(q) ||
      (m.organization_en || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-content">
      {/* Header and Stat Summary */}
      <div className="admin-stat-grid mb-8">
        <div className="admin-stat">
          <strong>{members.length}</strong>
          <span>Total Board Profiles</span>
          <small>Registered directors</small>
        </div>
        <div className="admin-stat">
          <strong>{members.filter((m) => m.is_active !== false).length}</strong>
          <span>Published Active</span>
          <small>Visible on website</small>
        </div>
        <div className="admin-stat">
          <strong>{members.filter((m) => m.is_active === false).length}</strong>
          <span>Draft / Inactive</span>
          <small>Hidden from public</small>
        </div>
      </div>

      <div className="admin-two-col">
        {/* Left Column: Form to Add/Edit Member */}
        <section className="admin-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">GOVERNANCE CMS</span>
              <h2>{editingId ? "Edit Board Member" : "Add Board Member"}</h2>
              <p className="panel-subcopy">
                Enter the approved institutional leadership profile. All details are published directly to the public website.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="admin-two-col">
              <label className="admin-field">
                <span>English Full Name *</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Eng. Berhanu Mengiste"
                  value={formData.name_en}
                  onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                />
              </label>
              <label className="admin-field">
                <span>Amharic Full Name (አማርኛ)</span>
                <input
                  type="text"
                  placeholder="ምሳሌ፡ ኢ/ር ብርሃኑ መንግሥቴ"
                  value={formData.name_am || ""}
                  onChange={(e) => setFormData({ ...formData, name_am: e.target.value })}
                />
              </label>
            </div>

            <div className="admin-two-col">
              <label className="admin-field">
                <span>English Title / Position *</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. President & Board Chairman"
                  value={formData.title_en}
                  onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                />
              </label>
              <label className="admin-field">
                <span>Amharic Title (አማርኛ)</span>
                <input
                  type="text"
                  placeholder="ምሳሌ፡ የቦርድ ፕሬዝዳንት"
                  value={formData.title_am || ""}
                  onChange={(e) => setFormData({ ...formData, title_am: e.target.value })}
                />
              </label>
            </div>

            <div className="admin-two-col">
              <label className="admin-field">
                <span>Representing Organization (EN)</span>
                <input
                  type="text"
                  placeholder="e.g. Freight Transport Employers Assoc."
                  value={formData.organization_en || ""}
                  onChange={(e) => setFormData({ ...formData, organization_en: e.target.value })}
                />
              </label>
              <label className="admin-field">
                <span>Representing Organization (አማርኛ)</span>
                <input
                  type="text"
                  placeholder="ምሳሌ፡ የደረቅ ጭነት አሠሪዎች ማህበር"
                  value={formData.organization_am || ""}
                  onChange={(e) => setFormData({ ...formData, organization_am: e.target.value })}
                />
              </label>
            </div>

            <label className="admin-field">
              <span>Executive Biography (English)</span>
              <textarea
                rows={4}
                placeholder="Enter complete career credentials and federation leadership summary..."
                value={formData.bio_en || ""}
                onChange={(e) => setFormData({ ...formData, bio_en: e.target.value })}
              />
            </label>

            <label className="admin-field">
              <span>Executive Biography (አማርኛ)</span>
              <textarea
                rows={4}
                placeholder="የአመራሩን አጠቃላይ የሥራ ልምድና የሕይወት ታሪክ እዚህ ያስገቡ..."
                value={formData.bio_am || ""}
                onChange={(e) => setFormData({ ...formData, bio_am: e.target.value })}
              />
            </label>

            <div className="admin-two-col">
              <label className="admin-field">
                <span>Display Order</span>
                <input
                  type="number"
                  min="0"
                  value={formData.display_order}
                  onChange={(e) => setFormData({ ...formData, display_order: Number(e.target.value) || 0 })}
                />
              </label>

              <label className="admin-field">
                <span>Profile Photo (JPG, PNG, WebP)</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} />
              </label>
            </div>

            {previewUrl && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-4">
                <img src={previewUrl} alt="Preview" className="w-16 h-16 rounded-xl object-cover border border-slate-300 shadow-sm" />
                <div className="text-xs text-slate-500">
                  <span className="font-semibold text-slate-700 block">Photo Selected</span>
                  {selectedFile ? selectedFile.name : "Current image on server"}
                </div>
              </div>
            )}

            <label className="admin-checkbox flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                checked={Boolean(formData.is_active)}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              />
              <span className="text-sm font-medium text-slate-700">Publish immediately to public website</span>
            </label>

            <div className="admin-actions flex items-center gap-3 pt-4 border-t border-slate-200">
              <button className="admin-button dark flex items-center gap-2" disabled={saving}>
                <Save className="w-4 h-4" />
                <span>{saving ? "Saving..." : editingId ? "Update Profile" : "Save Board Member"}</span>
              </button>
              {editingId && (
                <button type="button" className="admin-button light flex items-center gap-2" onClick={handleReset}>
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Right Column: Published Directory Table / List */}
        <section className="admin-panel">
          <div className="panel-heading flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <span className="eyebrow">DIRECTORY</span>
              <h2>Board Directory ({members.length})</h2>
            </div>
            <input
              type="text"
              placeholder="Search members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs px-3 py-1.5 border border-slate-300 rounded-lg max-w-xs focus:outline-none focus:ring-1 focus:ring-[#0F2B5C]"
            />
          </div>

          {loading ? (
            <div className="admin-empty">Loading board members...</div>
          ) : filteredMembers.length === 0 ? (
            <div className="admin-empty">No board members match your criteria.</div>
          ) : (
            <div className="space-y-3">
              {filteredMembers.map((member) => (
                <article
                  key={member.id}
                  className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                    editingId === member.id ? "bg-blue-50/50 border-[#0F2B5C] shadow-sm" : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                      {member.image_url ? (
                        <img
                          src={member.image_url.startsWith("http") ? member.image_url : `${API_ORIGIN}${member.image_url}`}
                          alt={member.name_en}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-6 h-6 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <strong className="text-sm text-slate-900 font-bold truncate">{member.name_en}</strong>
                        {member.name_am && (
                          <span className="text-xs text-slate-400 truncate">({member.name_am})</span>
                        )}
                      </div>
                      <p className="text-xs text-[#0F2B5C] font-semibold truncate">{member.title_en}</p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span>Order: {member.display_order}</span>
                        <span>•</span>
                        <span className={member.is_active !== false ? "text-emerald-600 font-semibold" : "text-slate-500 font-semibold"}>
                          {member.is_active !== false ? "Published" : "Draft"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(member)}
                      className="p-2 rounded-lg text-slate-600 hover:text-[#0F2B5C] hover:bg-slate-100 transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(member.id)}
                      className="p-2 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
