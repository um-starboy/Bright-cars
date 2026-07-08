import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, MessageCircle, Check } from 'lucide-react';
import { api } from '../lib/api.js';

const MAPS_URL = 'https://maps.app.goo.gl/Y58Xed6gT9HsUVTx7';
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '251911234567';
const PHONE_NUMBER = import.meta.env.VITE_PHONE_NUMBER || '+251911234567';
const ADDRESS = import.meta.env.VITE_DEALERSHIP_ADDRESS || 'Gabon St, Addis Ababa, Ethiopia';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email || !form.message) {
      setError('Please fill in your name, email, and message.');
      return;
    }
    setSubmitting(true);
    try {
      await api.submitInquiry(form);
      setSuccess(true);
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-16">
      <div className="text-center mb-12">
        <p className="text-gold-500 text-xs font-semibold uppercase tracking-widest mb-3">Get In Touch</p>
        <h1 className="font-display text-4xl font-bold text-white">Contact Us</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Info panel */}
        <div className="space-y-5">
          <InfoCard icon={MapPin} title="Visit Us">
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="hover:text-gold-400 transition-colors">
              {ADDRESS}
            </a>
          </InfoCard>
          <InfoCard icon={Phone} title="Call Us">
            <a href={`tel:${PHONE_NUMBER}`} className="hover:text-gold-400 transition-colors">{PHONE_NUMBER}</a>
          </InfoCard>
          <InfoCard icon={MessageCircle} title="WhatsApp">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank" rel="noopener noreferrer"
              className="hover:text-gold-400 transition-colors"
            >
              Chat with us instantly
            </a>
          </InfoCard>
          <InfoCard icon={Mail} title="Email">
            <a href="mailto:info@brightcars.et" className="hover:text-gold-400 transition-colors">info@brightcars.et</a>
          </InfoCard>
          <InfoCard icon={Clock} title="Hours">
            <p>Mon – Sat: 8:30 AM – 7:00 PM</p>
            <p>Sunday: 10:00 AM – 4:00 PM</p>
          </InfoCard>
        </div>

        {/* Form */}
        <div className="bg-obsidian-900 border border-obsidian-700 rounded-2xl p-7">
          {success ? (
            <div className="flex flex-col items-center text-center py-10">
              <div className="w-14 h-14 rounded-full bg-gold-gradient flex items-center justify-center mb-4">
                <Check size={28} className="text-obsidian-950" strokeWidth={3} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Message sent!</h3>
              <p className="text-neutral-400 text-sm">We'll get back to you as soon as possible.</p>
              <button onClick={() => setSuccess(false)} className="mt-6 text-gold-500 text-sm font-medium hover:text-gold-400">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">Full Name</label>
                <input
                  type="text" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">Email</label>
                  <input
                    type="email" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">Phone (optional)</label>
                  <input
                    type="tel" value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">Message</label>
                <textarea
                  rows={5} value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
                  placeholder="How can we help you?"
                />
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <button
                type="submit" disabled={submitting}
                className="w-full py-3 rounded-full bg-gold-gradient text-obsidian-950 font-semibold text-sm disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, title, children }) {
  return (
    <div className="bg-obsidian-900 border border-obsidian-700 rounded-2xl p-5 flex items-start gap-4">
      <div className="w-10 h-10 rounded-full bg-obsidian-800 border border-gold-700/40 flex items-center justify-center shrink-0">
        <Icon size={18} className="text-gold-500" />
      </div>
      <div className="text-sm text-neutral-400 leading-relaxed">
        <h3 className="text-white font-semibold mb-1">{title}</h3>
        {children}
      </div>
    </div>
  );
}
