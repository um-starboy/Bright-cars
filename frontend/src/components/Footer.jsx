import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Car } from 'lucide-react';

const MAPS_URL = 'https://maps.app.goo.gl/Y58Xed6gT9HsUVTx7';
const ADDRESS = import.meta.env.VITE_DEALERSHIP_ADDRESS || 'Gabon St, Addis Ababa, Ethiopia';
const PHONE = import.meta.env.VITE_PHONE_NUMBER || '+251 91 123 4567';

export default function Footer() {
  return (
    <footer className="bg-obsidian-900 border-t border-obsidian-700 mt-24">
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-gold-gradient flex items-center justify-center">
              <Car size={16} className="text-obsidian-950" strokeWidth={2.5} />
            </div>
            <span className="font-display text-lg font-bold text-white">
              BRIGHT <span className="text-gradient-gold">CARS</span>
            </span>
          </div>
          <p className="text-neutral-400 text-sm leading-relaxed">
            Addis Ababa's trusted destination for premium new and used vehicles.
          </p>
        </div>

        <div>
          <h4 className="text-gold-500 text-xs font-semibold uppercase tracking-wider mb-4">Explore</h4>
          <ul className="space-y-2.5 text-sm text-neutral-400">
            <li><Link to="/inventory" className="hover:text-gold-400 transition-colors">Inventory</Link></li>
            <li><Link to="/about" className="hover:text-gold-400 transition-colors">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-gold-400 transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-gold-500 text-xs font-semibold uppercase tracking-wider mb-4">Contact</h4>
          <ul className="space-y-3 text-sm text-neutral-400">
            <li className="flex items-start gap-2">
              <MapPin size={16} className="text-gold-500 mt-0.5 shrink-0" />
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="hover:text-gold-400 transition-colors">
                {ADDRESS}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-gold-500 shrink-0" />
              <a href={`tel:${PHONE.replace(/\s/g, '')}`} className="hover:text-gold-400 transition-colors">
                {PHONE}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} className="text-gold-500 shrink-0" />
              <a href="mailto:info@brightcars.et" className="hover:text-gold-400 transition-colors">
                info@brightcars.et
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-gold-500 text-xs font-semibold uppercase tracking-wider mb-4">Hours</h4>
          <ul className="space-y-1.5 text-sm text-neutral-400">
            <li>Mon – Sat: 8:30 AM – 7:00 PM</li>
            <li>Sunday: 10:00 AM – 4:00 PM</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-obsidian-700 py-5 text-center text-xs text-neutral-500">
        © {new Date().getFullYear()} AB Car Markets. All rights reserved. · Demo site.
      </div>
    </footer>
  );
}
