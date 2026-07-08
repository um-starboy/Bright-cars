import { useState } from 'react';
import { X, Tag, Upload, Check, Loader2 } from 'lucide-react';
import { api } from '../lib/api.js';

const MAX_IMAGES = 6;

const emptyForm = {
  seller_name: '', seller_email: '', seller_phone: '',
  make: '', model: '', year: '', mileage: '',
  fuel_type: '', transmission: '', body_type: '', condition: 'used',
  color: '', vin: '', asking_price: '', notes: '',
};

export default function SellYourCarWidget() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleFileChange(e) {
    const selected = Array.from(e.target.files || []);
    const combined = [...files, ...selected].slice(0, MAX_IMAGES);
    setFiles(combined);
    setPreviews(combined.map((f) => URL.createObjectURL(f)));
    setError('');
  }

  function removeFile(index) {
    const updated = files.filter((_, i) => i !== index);
    setFiles(updated);
    setPreviews(updated.map((f) => URL.createObjectURL(f)));
  }

  function resetAndClose() {
    setForm(emptyForm);
    setFiles([]);
    setPreviews([]);
    setError('');
    setSuccess(false);
    setOpen(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.seller_name || !form.seller_email || !form.seller_phone) {
      setError('Please fill in your name, email, and phone number.');
      return;
    }
    if (!form.make || !form.model || !form.year) {
      setError('Please fill in the car make, model, and year.');
      return;
    }
    if (files.length === 0) {
      setError('Please upload at least 1 photo of your car (up to 6).');
      return;
    }

    setSubmitting(true);
    try {
      const uploadResult = await api.uploadSellImages(files);

      await api.submitSellRequest({
        ...form,
        year: parseInt(form.year, 10),
        mileage: form.mileage ? parseInt(form.mileage, 10) : 0,
        asking_price: form.asking_price ? parseFloat(form.asking_price) : null,
        images: uploadResult.images,
      });

      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3.5 rounded-full bg-gold-gradient text-obsidian-950 font-semibold text-sm shadow-lg shadow-black/40 hover:opacity-90 transition-opacity"
      >
        <Tag size={18} strokeWidth={2.5} />
        Sell Your Car
      </button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-6">
          <div className="bg-obsidian-900 border border-obsidian-700 w-full sm:max-w-2xl sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-obsidian-900 border-b border-obsidian-700 px-6 py-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                Sell Your <span className="text-gradient-gold">Car</span>
              </h2>
              <button onClick={resetAndClose} className="text-neutral-400 hover:text-white">
                <X size={22} />
              </button>
            </div>

            <div className="px-6 py-6">
              {success ? (
                <div className="flex flex-col items-center text-center py-10">
                  <div className="w-14 h-14 rounded-full bg-gold-gradient flex items-center justify-center mb-4">
                    <Check size={28} className="text-obsidian-950" strokeWidth={3} />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Submission received!</h3>
                  <p className="text-neutral-400 text-sm max-w-sm">
                    Thanks, {form.seller_name.split(' ')[0]}. Our team will review your car details
                    and reach out to you at {form.seller_phone} within 1–2 business days.
                  </p>
                  <button
                    onClick={resetAndClose}
                    className="mt-6 px-6 py-2.5 rounded-full bg-gold-gradient text-obsidian-950 font-semibold text-sm"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <p className="text-neutral-400 text-sm">
                    Tell us about your car and upload up to 6 photos. Our team will review it and
                    get back to you with an offer.
                  </p>

                  {/* Seller contact */}
                  <div>
                    <h3 className="text-gold-500 text-xs font-semibold uppercase tracking-wider mb-3">
                      Your Contact Info
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input label="Full Name" required value={form.seller_name} onChange={(v) => updateField('seller_name', v)} />
                      <Input label="Phone Number" required value={form.seller_phone} onChange={(v) => updateField('seller_phone', v)} />
                      <Input label="Email" type="email" required value={form.seller_email} onChange={(v) => updateField('seller_email', v)} className="sm:col-span-2" />
                    </div>
                  </div>

                  {/* Car specs */}
                  <div>
                    <h3 className="text-gold-500 text-xs font-semibold uppercase tracking-wider mb-3">
                      Car Specifications
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <Input label="Make" required value={form.make} onChange={(v) => updateField('make', v)} />
                      <Input label="Model" required value={form.model} onChange={(v) => updateField('model', v)} />
                      <Input label="Year" type="number" required value={form.year} onChange={(v) => updateField('year', v)} />
                      <Input label="Mileage (km)" type="number" value={form.mileage} onChange={(v) => updateField('mileage', v)} />
                      <Select label="Fuel Type" value={form.fuel_type} onChange={(v) => updateField('fuel_type', v)}
                        options={['', 'petrol', 'diesel', 'hybrid', 'electric']} />
                      <Select label="Transmission" value={form.transmission} onChange={(v) => updateField('transmission', v)}
                        options={['', 'automatic', 'manual']} />
                      <Select label="Body Type" value={form.body_type} onChange={(v) => updateField('body_type', v)}
                        options={['', 'sedan', 'suv', 'truck', 'coupe', 'hatchback', 'van', 'convertible']} />
                      <Select label="Condition" value={form.condition} onChange={(v) => updateField('condition', v)}
                        options={['used', 'new']} />
                      <Input label="Color" value={form.color} onChange={(v) => updateField('color', v)} />
                      <Input label="VIN (optional)" value={form.vin} onChange={(v) => updateField('vin', v)} />
                      <Input label="Asking Price (ETB, optional)" type="number" value={form.asking_price} onChange={(v) => updateField('asking_price', v)} />
                    </div>
                    <div className="mt-3">
                      <label className="block text-xs text-neutral-400 mb-1.5">Additional Notes</label>
                      <textarea
                        rows={3}
                        value={form.notes}
                        onChange={(e) => updateField('notes', e.target.value)}
                        className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
                        placeholder="Any accident history, recent repairs, or other details..."
                      />
                    </div>
                  </div>

                  {/* Photos */}
                  <div>
                    <h3 className="text-gold-500 text-xs font-semibold uppercase tracking-wider mb-3">
                      Photos ({files.length}/{MAX_IMAGES})
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                      {previews.map((src, i) => (
                        <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-obsidian-600">
                          <img src={src} alt={`upload-${i}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeFile(i)}
                            className="absolute top-1 right-1 bg-black/70 rounded-full p-0.5 text-white"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                      {files.length < MAX_IMAGES && (
                        <label className="aspect-square rounded-lg border-2 border-dashed border-obsidian-600 flex flex-col items-center justify-center cursor-pointer hover:border-gold-500 transition-colors">
                          <Upload size={18} className="text-neutral-500 mb-1" />
                          <span className="text-[10px] text-neutral-500">Add photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500">
                      Upload clear photos: front, back, sides, interior, and odometer.
                    </p>
                  </div>

                  {error && (
                    <p className="text-sm text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-gold-gradient text-obsidian-950 font-semibold text-sm disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" /> Submitting...
                      </>
                    ) : (
                      'Submit Your Car'
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Input({ label, value, onChange, type = 'text', required = false, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-xs text-neutral-400 mb-1.5">
        {label} {required && <span className="text-gold-500">*</span>}
      </label>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
      />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-xs text-neutral-400 mb-1.5">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt === '' ? 'Select...' : opt.charAt(0).toUpperCase() + opt.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
}
