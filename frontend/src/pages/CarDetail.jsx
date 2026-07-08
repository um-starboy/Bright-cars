import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Gauge, Fuel, Cog, Palette, Calendar, Tag, Loader2, ArrowLeft, Check, Phone, MessageCircle } from 'lucide-react';
import { api } from '../lib/api.js';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '251911234567';
const PHONE_NUMBER = import.meta.env.VITE_PHONE_NUMBER || '+251911234567';

export default function CarDetail() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [images, setImages] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.getCarById(id)
      .then((data) => {
        setCar(data.car);
        setImages(data.images.length ? data.images : [{ image_url: data.car.cover_image_url }]);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <Loader2 className="animate-spin text-gold-500" size={32} />
      </div>
    );
  }

  if (notFound || !car) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-32 text-center">
        <h1 className="font-display text-2xl font-bold text-white mb-3">Vehicle not found</h1>
        <p className="text-neutral-400 mb-6">This listing may have been sold or removed.</p>
        <Link to="/inventory" className="text-gold-500 hover:text-gold-400 font-medium">
          ← Back to Inventory
        </Link>
      </div>
    );
  }

  const priceFormatted = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  }).format(car.price);

  const whatsappMessage = encodeURIComponent(
    `Hi, I'm interested in the ${car.year} ${car.make} ${car.model} (${priceFormatted}) listed on AB Car Markets.`
  );

  return (
    <div className="max-w-7xl mx-auto px-5 md:px-8 py-10">
      <Link to="/inventory" className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-gold-500 text-sm mb-6">
        <ArrowLeft size={16} /> Back to Inventory
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Gallery */}
        <div className="lg:col-span-3">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-obsidian-800 mb-3">
            <img
              src={images[activeImage]?.image_url}
              alt={`${car.make} ${car.model}`}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={img.id || i}
                  onClick={() => setActiveImage(i)}
                  className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                    activeImage === i ? 'border-gold-500' : 'border-transparent opacity-60'
                  }`}
                >
                  <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details + inquiry */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-2">
            {car.condition === 'new' && (
              <span className="bg-gold-gradient text-obsidian-950 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase">New</span>
            )}
            <span className="text-neutral-500 text-sm">{car.year}</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">{car.make} {car.model}</h1>
          <p className="text-gradient-gold text-3xl font-bold mb-6">{priceFormatted}</p>

          <div className="grid grid-cols-2 gap-4 mb-6 bg-obsidian-900 border border-obsidian-700 rounded-2xl p-5">
            <Spec icon={Gauge} label="Mileage" value={`${new Intl.NumberFormat('en-US').format(car.mileage)} km`} />
            <Spec icon={Fuel} label="Fuel Type" value={car.fuel_type} />
            <Spec icon={Cog} label="Transmission" value={car.transmission} />
            <Spec icon={Tag} label="Body Type" value={car.body_type} />
            <Spec icon={Palette} label="Color" value={car.color || '—'} />
            <Spec icon={Calendar} label="Condition" value={car.condition} />
          </div>

          {car.description && (
            <div className="mb-6">
              <h3 className="text-gold-500 text-xs font-semibold uppercase tracking-wider mb-2">Description</h3>
              <p className="text-neutral-300 text-sm leading-relaxed">{car.description}</p>
            </div>
          )}

          {/* Quick contact */}
          <div className="flex gap-3 mb-6">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full bg-green-600 hover:bg-green-500 transition-colors text-white text-sm font-semibold"
            >
              <MessageCircle size={16} /> WhatsApp
            </a>
            <a
              href={`tel:${PHONE_NUMBER}`}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full border border-obsidian-600 hover:border-gold-500 transition-colors text-white text-sm font-semibold"
            >
              <Phone size={16} /> Call Us
            </a>
          </div>

          <InquiryForm carId={car.id} carLabel={`${car.year} ${car.make} ${car.model}`} />
        </div>
      </div>
    </div>
  );
}

function Spec({ icon: Icon, label, value }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-neutral-500 text-xs mb-1">
        <Icon size={13} className="text-gold-500" /> {label}
      </div>
      <p className="text-white text-sm font-medium capitalize">{value}</p>
    </div>
  );
}

function InquiryForm({ carId, carLabel }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm((prev) => ({ ...prev, message: `Hi, I'm interested in the ${carLabel}. Please share more details.` }));
  }, [carLabel]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email || !form.message) {
      setError('Please fill in your name, email, and message.');
      return;
    }
    setSubmitting(true);
    try {
      await api.submitInquiry({ ...form, car_id: carId });
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="bg-obsidian-900 border border-gold-700/40 rounded-2xl p-6 flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-gold-gradient flex items-center justify-center shrink-0">
          <Check size={18} className="text-obsidian-950" strokeWidth={3} />
        </div>
        <div>
          <p className="text-white font-semibold mb-1">Inquiry sent!</p>
          <p className="text-neutral-400 text-sm">We'll get back to you shortly.</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-obsidian-900 border border-obsidian-700 rounded-2xl p-6 space-y-3">
      <h3 className="text-white font-semibold mb-2">Interested in this car?</h3>
      <input
        type="text" placeholder="Your Name" value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
      />
      <div className="grid grid-cols-2 gap-3">
        <input
          type="email" placeholder="Email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
        />
        <input
          type="tel" placeholder="Phone (optional)" value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
        />
      </div>
      <textarea
        rows={3} value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
      />
      {error && <p className="text-red-400 text-xs">{error}</p>}
      <button
        type="submit" disabled={submitting}
        className="w-full py-3 rounded-full bg-gold-gradient text-obsidian-950 font-semibold text-sm disabled:opacity-60"
      >
        {submitting ? 'Sending...' : 'Send Inquiry'}
      </button>
    </form>
  );
}
