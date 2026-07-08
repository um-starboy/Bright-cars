import { ShieldCheck, Users, TrendingUp, Award } from 'lucide-react';

export default function About() {
  return (
    <div>
      <section className="max-w-5xl mx-auto px-5 md:px-8 pt-16 pb-12 text-center">
        <p className="text-gold-500 text-xs font-semibold uppercase tracking-widest mb-3">Our Story</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-6">
          About <span className="text-gradient-gold">AB Car Markets</span>
        </h1>
        <p className="text-neutral-400 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
          AB Car Markets was founded on a simple idea: buying or selling a car should feel exciting,
          not stressful. Based in the heart of Addis Ababa, we've built our reputation on
          transparency, quality vehicles, and treating every customer like family.
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-5 md:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Stat icon={Users} value="2,500+" label="Happy Customers" />
        <Stat icon={ShieldCheck} value="100%" label="Vehicles Inspected" />
        <Stat icon={TrendingUp} value="10+" label="Years of Trust" />
        <Stat icon={Award} value="4.9/5" label="Customer Rating" />
      </section>

      <section className="max-w-5xl mx-auto px-5 md:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <h2 className="font-display text-2xl font-bold text-white mb-4">Our Mission</h2>
            <p className="text-neutral-400 leading-relaxed">
              To make vehicle ownership accessible and trustworthy for every Ethiopian family
              and business — offering a curated selection of quality new and pre-owned cars,
              backed by honest pricing and real support after the sale.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-white mb-4">Why Choose Us</h2>
            <ul className="space-y-3 text-neutral-400">
              <li className="flex items-start gap-2">
                <span className="text-gold-500 mt-1">•</span>
                Every vehicle passes a rigorous multi-point inspection.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold-500 mt-1">•</span>
                Transparent, no-pressure pricing — what you see is what you pay.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold-500 mt-1">•</span>
                Fast, fair offers if you're looking to sell your car to us.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-gold-500 mt-1">•</span>
                Local expertise — we know the Addis Ababa market inside and out.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ icon: Icon, value, label }) {
  return (
    <div className="text-center bg-obsidian-900 border border-obsidian-700 rounded-2xl p-6">
      <Icon size={22} className="text-gold-500 mx-auto mb-3" />
      <p className="font-display text-2xl font-bold text-white mb-1">{value}</p>
      <p className="text-neutral-500 text-xs uppercase tracking-wide">{label}</p>
    </div>
  );
}
