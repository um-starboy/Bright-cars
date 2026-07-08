import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Award, Wrench, Loader2 } from 'lucide-react';
import { api } from '../lib/api.js';
import CarCard from '../components/CarCard.jsx';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCars({ sort: 'price_desc' })
      .then((data) => {
        const featuredCars = data.cars.filter((c) => c.featured).slice(0, 3);
        setFeatured(featuredCars.length ? featuredCars : data.cars.slice(0, 3));
      })
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian-900 via-obsidian-950 to-obsidian-950" />
        <div className="relative max-w-7xl mx-auto px-5 md:px-8 pt-20 pb-24 md:pt-32 md:pb-32 text-center">
          <p className="text-gold-500 text-sm font-semibold tracking-[0.2em] uppercase mb-4 fade-in">
            Addis Ababa's Premier Dealership
          </p>
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6 fade-in">
            Drive Home Your <br />
            <span className="text-gradient-gold">Perfect Car</span>
          </h1>
          <p className="text-neutral-400 text-base md:text-lg max-w-xl mx-auto mb-10 fade-in">
            Curated new and pre-owned vehicles, backed by trust, transparency,
            and a commitment to excellence in every deal.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center fade-in">
            <Link
              to="/inventory"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-gold-gradient text-obsidian-950 font-semibold hover:opacity-90 transition-opacity"
            >
              Browse Inventory <ArrowRight size={18} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full border border-obsidian-600 text-white font-semibold hover:border-gold-500 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 -mt-6 mb-24 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <TrustBadge icon={ShieldCheck} title="Verified Quality" text="Every vehicle inspected and certified before sale." />
          <TrustBadge icon={Award} title="Trusted Since Day One" text="Transparent pricing, no hidden fees, ever." />
          <TrustBadge icon={Wrench} title="After-Sale Support" text="Ongoing service and maintenance guidance." />
        </div>
      </section>

      {/* Featured cars */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 pb-24">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-gold-500 text-xs font-semibold uppercase tracking-widest mb-2">Handpicked</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white">Featured Vehicles</h2>
          </div>
          <Link to="/inventory" className="hidden sm:flex items-center gap-1.5 text-gold-500 text-sm font-medium hover:text-gold-400">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-gold-500" size={32} />
          </div>
        ) : featured.length === 0 ? (
          <p className="text-neutral-500 text-center py-20">No vehicles available right now. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        )}
      </section>

      {/* CTA banner */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 pb-24">
        <div className="bg-gradient-to-r from-obsidian-900 to-obsidian-800 border border-obsidian-700 rounded-3xl px-8 py-12 md:py-16 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mb-3">
            Have a Car to Sell?
          </h2>
          <p className="text-neutral-400 mb-8 max-w-md mx-auto">
            Get a fair offer in days. Tap "Sell Your Car" anywhere on the site to get started.
          </p>
        </div>
      </section>
    </div>
  );
}

function TrustBadge({ icon: Icon, title, text }) {
  return (
    <div className="bg-obsidian-900 border border-obsidian-700 rounded-2xl p-6 flex items-start gap-4">
      <div className="w-11 h-11 rounded-full bg-obsidian-800 border border-gold-700/40 flex items-center justify-center shrink-0">
        <Icon size={20} className="text-gold-500" />
      </div>
      <div>
        <h3 className="text-white font-semibold mb-1">{title}</h3>
        <p className="text-neutral-400 text-sm leading-relaxed">{text}</p>
      </div>
    </div>
  );
}
