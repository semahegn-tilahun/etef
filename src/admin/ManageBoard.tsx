import React, { useState, useEffect } from 'react';
import api from '../api';
import { Edit, Trash2, Plus, Save, X } from 'lucide-react';

interface BoardMember {
  id: number;
  name: string;
  position: string;
  profile: string;
  image_url: string;
}

export default function ManageBoard() {
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [formData, setFormData] = useState({ id: 0, name: '', position: '', profile: '', image: null as File | null });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const res = await api.get('/board-members');
      setMembers(res.data);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = new FormData();
    payload.append('name', formData.name);
    payload.append('position', formData.position);
    payload.append('profile', formData.profile);
    if (formData.image) {
      payload.append('image', formData.image);
    }

    try {
      if (isEditing) {
        await api.put(`/board-members/${formData.id}`, payload);
      } else {
        await api.post('/board-members', payload);
      }
      resetForm();
      fetchMembers();
    } catch (error) {
      console.error('Error saving member:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this board member?')) {
      try {
        await api.delete(`/board-members/${id}`);
        fetchMembers();
      } catch (error) {
        console.error('Error deleting member:', error);
      }
    }
  };

  const handleEdit = (member: BoardMember) => {
    setFormData({
      id: member.id,
      name: member.name,
      position: member.position,
      profile: member.profile || '',
      image: null,
    });
    setIsEditing(true);
  };

  const resetForm = () => {
    setIsEditing(false);
    setFormData({ id: 0, name: '', position: '', profile: '', image: null });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-[#002D62] mb-8">Manage Board of Directors</h1>

      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200 mb-10">
        <h2 className="text-xl font-bold mb-6 text-gray-800">{isEditing ? 'Edit' : 'Add New'} Board Member</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-gray-300 rounded-md p-2.5 focus:outline-none focus:ring-2 focus:ring-[#002D62]"
                placeholder="e.g. Dr. Abebe Kebede"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Position / Title</label>
              <input
                type="text"
                required
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                className="w-full border border-gray-300 rounded-md p-2.5 focus:outline-none focus:ring-2 focus:ring-[#002D62]"
                placeholder="e.g. Chairman"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Exact Profile / Biography</label>
            <textarea
              required
              rows={5}
              value={formData.profile}
              onChange={(e) => setFormData({ ...formData, profile: e.target.value })}
              className="w-full border border-gray-300 rounded-md p-2.5 focus:outline-none focus:ring-2 focus:ring-[#002D62]"
              placeholder="Enter the complete biography and profile credentials here..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Profile Photo</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFormData({ ...formData, image: e.target.files ? e.target.files[0] : null })}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-gray-50 file:text-[#002D62] hover:file:bg-gray-100"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button type="submit" className="bg-[#002D62] text-white px-6 py-2.5 rounded-md hover:bg-[#001c3d] flex items-center gap-2 font-medium">
              {isEditing ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {isEditing ? 'Update Member' : 'Save Member'}
            </button>
            {isEditing && (
              <button type="button" onClick={resetForm} className="bg-white border border-gray-300 text-gray-700 px-6 py-2.5 rounded-md hover:bg-gray-50 flex items-center gap-2 font-medium">
                <X className="h-4 w-4" /> Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-[#002D62] text-white">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Name</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Position</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider hidden md:table-cell">Profile Snippet</th>
              <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {members.map((member) => (
              <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{member.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-700">{member.position}</td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate hidden md:table-cell">{member.profile}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button onClick={() => handleEdit(member)} className="text-blue-600 hover:text-blue-900 mr-5 transition-colors">
                    <Edit className="h-5 w-5" />
                  </button>
                  <button onClick={() => handleDelete(member.id)} className="text-red-500 hover:text-red-700 transition-colors">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}