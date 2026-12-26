import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  Plus,
  Pencil,
  Trash2,
  Film,
  Save,
  X,
  AlertCircle,
  Loader2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  category: 'reels',
  videoUrl: '/assets/videos/',
  format: '9:16 Vertical (1080x1920)',
  resolution: '1080x1920 @ 60 FPS',
  turnaround: '24–48 Hours',
  tagsText: 'CapCut PC, Reels, Sound FX',
  description: '',
  techniquesText: '',
};

export default function AdminPortfolioTab({ apiBase, token, onDataChanged }) {
  const [items, setItems] = useState([]);
  const [driveUrl, setDriveUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${apiBase}/api/admin/portfolio`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      setItems(res.data?.items || []);
      setDriveUrl(res.data?.driveUrl || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load portfolio data.');
    } finally {
      setLoading(false);
    }
  }, [apiBase, token]);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setSuccessMsg('');
    setError('');
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      subtitle: item.subtitle || '',
      category: item.category || 'reels',
      videoUrl: item.videoUrl || '',
      format: item.format || '9:16 Vertical (1080x1920)',
      resolution: item.specs?.resolution || '1080x1920 @ 60 FPS',
      turnaround: item.specs?.turnaround || '24–48 Hours',
      tagsText: (item.tags || []).join(', '),
      description: item.description || '',
      techniquesText: (item.techniques || []).join('\n'),
    });
    setShowForm(true);
    setSuccessMsg('');
    setError('');
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccessMsg('');

    const payload = {
      title: form.title,
      subtitle: form.subtitle,
      category: form.category,
      videoUrl: form.videoUrl,
      format: form.format,
      resolution: form.resolution,
      turnaround: form.turnaround,
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      description: form.description,
      techniques: form.techniquesText
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await axios.patch(`${apiBase}/api/admin/portfolio/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 8000,
        });
        setSuccessMsg('Portfolio project updated.');
      } else {
        await axios.post(`${apiBase}/api/admin/portfolio`, payload, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 8000,
        });
        setSuccessMsg('New portfolio project added.');
      }
      setShowForm(false);
      setEditingId(null);
      await loadPortfolio();
      onDataChanged?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save portfolio project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (id, title) => {
    if (!window.confirm(`Delete "${title}" from the portfolio showcase?`)) return;
    try {
      await axios.delete(`${apiBase}/api/admin/portfolio/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      setSuccessMsg('Portfolio item removed.');
      await loadPortfolio();
      onDataChanged?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item.');
    }
  };

  const handleSaveDriveUrl = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      await axios.patch(
        `${apiBase}/api/admin/portfolio-settings`,
        { driveUrl },
        { headers: { Authorization: `Bearer ${token}` }, timeout: 8000 }
      );
      setSuccessMsg('Google Drive archive link updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update Drive link.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-white">
            Portfolio Video Showcase ({items.length})
          </h2>
          <p className="text-xs text-white/60">
            Changes sync immediately with <code className="text-[#F4B8C4]">/api/portfolio</code>
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="btn-gloss-burgundy inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          <span>Add Portfolio Video</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-[#6D001A]/45 px-4 py-3 text-xs text-white"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-[#F4B8C4]" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Create / Edit Modal Panel */}
      {showForm && (
        <form
          onSubmit={handleSaveItem}
          className="space-y-4 rounded-2xl border border-[#C81E4A]/50 bg-black/65 p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-white">
              {editingId ? 'Edit Portfolio Item' : 'New Portfolio Item'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-gloss-dark rounded-lg p-1.5 text-white/75 hover:text-white"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-white/85">
                Project Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Luxury Resort Aerial Reel"
                className="w-full rounded-xl border border-white/20 bg-black/55 px-3.5 py-2.5 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-white/85">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full rounded-xl border border-white/20 bg-black/65 px-3.5 py-2.5 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
              >
                <option value="reels" className="bg-[#110308]">Reels</option>
                <option value="promos" className="bg-[#110308]">Promos</option>
                <option value="events" className="bg-[#110308]">Events</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-white/85">
                Subtitle *
              </label>
              <input
                required
                value={form.subtitle}
                onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                placeholder="e.g. High-Retention Dynamic Captions & Kinetic Cuts"
                className="w-full rounded-xl border border-white/20 bg-black/55 px-3.5 py-2.5 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-white/85">
                Video Path / URL *
              </label>
              <input
                required
                value={form.videoUrl}
                onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
                placeholder="/assets/videos/your_video.mp4"
                className="w-full rounded-xl border border-white/20 bg-black/55 px-3.5 py-2.5 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-white/85">
                Tags (comma separated)
              </label>
              <input
                value={form.tagsText}
                onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                className="w-full rounded-xl border border-white/20 bg-black/55 px-3.5 py-2.5 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-white/85">
                Resolution Spec
              </label>
              <input
                value={form.resolution}
                onChange={(e) => setForm((p) => ({ ...p, resolution: e.target.value }))}
                className="w-full rounded-xl border border-white/20 bg-black/55 px-3.5 py-2.5 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-white/85">
                Turnaround Time
              </label>
              <input
                value={form.turnaround}
                onChange={(e) => setForm((p) => ({ ...p, turnaround: e.target.value }))}
                className="w-full rounded-xl border border-white/20 bg-black/55 px-3.5 py-2.5 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-white/85">
                Description *
              </label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-xl border border-white/20 bg-black/55 px-3.5 py-2.5 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-white/85">
                Editing Techniques (one per line)
              </label>
              <textarea
                rows={3}
                value={form.techniquesText}
                onChange={(e) =>
                  setForm((p) => ({ ...p, techniquesText: e.target.value }))
                }
                placeholder="Optical flow speed ramps&#10;Rec.709 color grading"
                className="w-full rounded-xl border border-white/20 bg-black/55 px-3.5 py-2.5 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-gloss-dark rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-gloss-burgundy inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Project'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Portfolio Items List */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-white/75">
          <Loader2 className="h-5 w-5 animate-spin text-[#C81E4A]" />
          <span>Loading portfolio items...</span>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-white/15 bg-black/45 p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded-full border border-white/15 bg-[#6D001A]/45 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                      {item.categoryLabel || item.category}
                    </span>
                    <h3 className="mt-2 font-heading text-base font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#F4B8C4]">{item.subtitle}</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      aria-label={`Edit ${item.title}`}
                      className="btn-gloss-dark rounded-lg p-2 text-xs text-white/80 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id, item.title)}
                      aria-label={`Delete ${item.title}`}
                      className="btn-gloss-dark rounded-lg p-2 text-xs text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-white/70">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-white/55">
                <span className="inline-flex items-center gap-1 font-mono">
                  <Film className="h-3.5 w-3.5 text-[#F4B8C4]" />
                  {item.videoUrl}
                </span>
                <span>{item.specs?.resolution}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Drive Archive Settings */}
      <form
        onSubmit={handleSaveDriveUrl}
        className="rounded-2xl border border-white/15 bg-black/45 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-sm font-bold text-white">
              Google Drive Showcase Archive Link
            </h3>
            <p className="text-xs text-white/60">
              Used across the Drive Archive Vault section
            </p>
          </div>
          {driveUrl && (
            <a
              href={driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-[#F4B8C4] hover:underline"
            >
              <span>Open Drive</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            value={driveUrl}
            onChange={(e) => setDriveUrl(e.target.value)}
            placeholder="https://drive.google.com/drive/folders/..."
            className="flex-1 rounded-xl border border-white/20 bg-black/55 px-3.5 py-2.5 text-xs text-white focus:border-[#C81E4A] focus:outline-none"
          />
          <button
            type="submit"
            disabled={saving}
            className="btn-gloss-dark inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            <Save className="h-3.5 w-3.5 text-[#F4B8C4]" />
            <span>Update Link</span>
          </button>
        </div>
      </form>
    </div>
  );
}
