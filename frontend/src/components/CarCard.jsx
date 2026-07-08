import { Link } from 'react-router-dom';
import { Gauge, Fuel, Cog } from 'lucide-react';

export default function CarCard({ car }) {
  const priceFormatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(car.price);

  return (
    <Link
      to={`/inventory/${car.id}`}
      className="card-hover group block bg-obsidian-900 border border-obsidian-700 rounded-2xl overflow-hidden"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-obsidian-800">
        <img
          src={car.cover_image_url}
          alt={`${car.make} ${car.model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {car.condition === 'new' && (
          <span className="absolute top-3 left-3 bg-gold-gradient text-obsidian-950 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
            New
          </span>
        )}
        {car.featured && (
          <span className="absolute top-3 right-3 bg-obsidian-950/80 border border-gold-500 text-gold-400 text-[11px] font-semibold px-2.5 py-1 rounded-full">
            Featured
          </span>
        )}
      </div>

      <div className="p-5">
        <p className="text-xs text-neutral-500 mb-1">{car.year}</p>
        <h3 className="font-display text-lg font-semibold text-white mb-2 truncate">
          {car.make} {car.model}
        </h3>
        <p className="text-gradient-gold text-xl font-bold mb-4">{priceFormatted}</p>

        <div className="flex items-center gap-4 text-xs text-neutral-400 border-t border-obsidian-700 pt-3">
          <span className="flex items-center gap-1">
            <Gauge size={14} className="text-gold-500" />
            {new Intl.NumberFormat('en-US').format(car.mileage)} km
          </span>
          <span className="flex items-center gap-1">
            <Fuel size={14} className="text-gold-500" />
            {car.fuel_type}
          </span>
          <span className="flex items-center gap-1">
            <Cog size={14} className="text-gold-500" />
            {car.transmission}
          </span>
        </div>
      </div>
    </Link>
  );
}
