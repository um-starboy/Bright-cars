import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, Upload } from 'lucide-react';
import { api } from '../../lib/api.js';

const emptyCar = {
  make: '', model: '', year: '', price: '', mileage: '',
  fuel_type: 'petrol', transmission: 'automatic', body_type: 'sedan',
  condition: 'used', color: '', vin: '', description: '',
  featured: false, status: 'available', cover_image_url: '',
};

export default function AdminCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [error, setError] = useState('');

  function loadCars() {
    setLoading(true);
    api.getCars({ status: 'available' })
      .then((data) => setCars(data.cars))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadCars();
  }, []);

  async function handleDelete(id) {
    if (!confirm('Delete this car permanently? This cannot be undone.')) return;
    try {
      await api.deleteCar(id);
      setCars((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert(err.message);
    }
  }

  function openEdit(car) {
    setEditingCar(car);
    setShowForm(true);
  }

  function openAdd() {
    setEditingCar(null);
    setShowForm(true);
  }

  function handleSaved() {
    setShowForm(false);
    setEditingCar(null);
    loadCars();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-neutral-400 text-sm">{cars.length} vehicle{cars.length !== 1 ? 's' : ''} listed</p>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-gold-gradient text-obsidian-950 text-sm font-semibold"
        >
          <Plus size={16} /> Add Car
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-gold-500" size={28} /></div>
      ) : error ? (
        <p className="text-red-400 text-sm">{error}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-neutral-500 border-b border-obsidian-700">
                <th className="pb-3 pr-4">Vehicle</th>
                <th className="pb-3 pr-4">Price</th>
                <th className="pb-3 pr-4">Year</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Featured</th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody>
              {cars.map((car) => (
                <tr key={car.id} className="border-b border-obsidian-800">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <img src={car.cover_image_url} alt="" className="w-14 h-10 object-cover rounded-md bg-obsidian-800" />
                      <span className="text-white font-medium">{car.make} {car.model}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-gold-500 font-medium">${Number(car.price).toLocaleString()}</td>
                  <td className="py-3 pr-4 text-neutral-400">{car.year}</td>
                  <td className="py-3 pr-4">
                    <span className="text-xs px-2 py-1 rounded-full bg-obsidian-800 text-neutral-300 capitalize">{car.status}</span>
                  </td>
                  <td className="py-3 pr-4">{car.featured ? '⭐' : '—'}</td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(car)} className="p-2 rounded-lg hover:bg-obsidian-800 text-neutral-400 hover:text-gold-500">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(car.id)} className="p-2 rounded-lg hover:bg-obsidian-800 text-neutral-400 hover:text-red-400">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <CarFormModal
          car={editingCar}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

function CarFormModal({ car, onClose, onSaved }) {
  const [form, setForm] = useState(car ? { ...car } : emptyCar);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(car?.cover_image_url || '');
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleCoverChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  }

  function handleGalleryChange(e) {
    const files = Array.from(e.target.files || []).slice(0, 8);
    setGalleryFiles(files);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.make || !form.model || !form.year || !form.price) {
      setError('Make, model, year, and price are required.');
      return;
    }

    setSaving(true);
    try {
      let coverUrl = form.cover_image_url;
      if (coverFile) {
        const uploadResult = await api.uploadImage(coverFile);
        coverUrl = uploadResult.image_url;
      }

      const payload = {
        ...form,
        year: parseInt(form.year, 10),
        price: parseFloat(form.price),
        mileage: parseInt(form.mileage, 10) || 0,
        cover_image_url: coverUrl,
      };

      let savedCar;
      if (car) {
        const result = await api.updateCar(car.id, payload);
        savedCar = result.car;
      } else {
        const galleryUploads = [];
        for (const file of galleryFiles) {
          const uploaded = await api.uploadImage(file);
          galleryUploads.push({ image_url: uploaded.image_url, cloudinary_public_id: uploaded.cloudinary_public_id });
        }
        const result = await api.createCar({ ...payload, images: galleryUploads });
        savedCar = result.car;
      }

      // If editing and new gallery files were added, upload + attach them too
      if (car && galleryFiles.length > 0) {
        for (const file of galleryFiles) {
          const uploaded = await api.uploadImage(file);
          await api.addCarImage(savedCar.id, {
            image_url: uploaded.image_url,
            cloudinary_public_id: uploaded.cloudinary_public_id,
          });
        }
      }

      onSaved();
    } catch (err) {
      setError(err.message || 'Failed to save car.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-obsidian-900 border border-obsidian-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-obsidian-900 border-b border-obsidian-700 px-6 py-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">{car ? 'Edit Car' : 'Add New Car'}</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <TextField label="Make" required value={form.make} onChange={(v) => update('make', v)} />
            <TextField label="Model" required value={form.model} onChange={(v) => update('model', v)} />
            <TextField label="Year" type="number" required value={form.year} onChange={(v) => update('year', v)} />
            <TextField label="Price ($)" type="number" required value={form.price} onChange={(v) => update('price', v)} />
            <TextField label="Mileage (km)" type="number" value={form.mileage} onChange={(v) => update('mileage', v)} />
            <SelectField label="Fuel Type" value={form.fuel_type} onChange={(v) => update('fuel_type', v)}
              options={['petrol', 'diesel', 'hybrid', 'electric']} />
            <SelectField label="Transmission" value={form.transmission} onChange={(v) => update('transmission', v)}
              options={['automatic', 'manual']} />
            <SelectField label="Body Type" value={form.body_type} onChange={(v) => update('body_type', v)}
              options={['sedan', 'suv', 'truck', 'coupe', 'hatchback', 'van', 'convertible']} />
            <SelectField label="Condition" value={form.condition} onChange={(v) => update('condition', v)}
              options={['new', 'used']} />
            <TextField label="Color" value={form.color} onChange={(v) => update('color', v)} />
            <TextField label="VIN" value={form.vin} onChange={(v) => update('vin', v)} />
            <SelectField label="Status" value={form.status} onChange={(v) => update('status', v)}
              options={['available', 'pending', 'sold']} />
          </div>

          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">Description</label>
            <textarea
              rows={3} value={form.description || ''}
              onChange={(e) => update('description', e.target.value)}
              className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-neutral-300">
            <input
              type="checkbox" checked={!!form.featured}
              onChange={(e) => update('featured', e.target.checked)}
              className="rounded"
            />
            Feature this car on the homepage
          </label>

          {/* Cover image */}
          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">Cover Image</label>
            <div className="flex items-center gap-3">
              {coverPreview && (
                <img src={coverPreview} alt="" className="w-20 h-14 object-cover rounded-lg border border-obsidian-600" />
              )}
              <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-obsidian-600 text-sm text-neutral-400 cursor-pointer hover:border-gold-500">
                <Upload size={14} /> {coverPreview ? 'Replace' : 'Upload'}
                <input type="file" accept="image/*" onChange={handleCoverChange} className="hidden" />
              </label>
            </div>
          </div>

          {/* Gallery images */}
          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">
              {car ? 'Add More Gallery Images' : 'Gallery Images'}
            </label>
            <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-obsidian-600 text-sm text-neutral-400 cursor-pointer hover:border-gold-500 w-fit">
              <Upload size={14} /> {galleryFiles.length > 0 ? `${galleryFiles.length} file(s) selected` : 'Upload images'}
              <input type="file" accept="image/*" multiple onChange={handleGalleryChange} className="hidden" />
            </label>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="submit" disabled={saving}
              className="flex-1 py-3 rounded-full bg-gold-gradient text-obsidian-950 font-semibold text-sm disabled:opacity-60"
            >
              {saving ? 'Saving...' : car ? 'Save Changes' : 'Add Car'}
            </button>
            <button type="button" onClick={onClose} className="px-6 py-3 rounded-full border border-obsidian-600 text-neutral-300 text-sm">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TextField({ label, value, onChange, type = 'text', required = false }) {
  return (
    <div>
      <label className="block text-xs text-neutral-400 mb-1.5">{label} {required && <span className="text-gold-500">*</span>}</label>
      <input
        type={type} value={value} required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-xs text-neutral-400 mb-1.5">{label}</label>
      <select
        value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500 capitalize"
      >
        {options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}
