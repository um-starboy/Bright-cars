import { useEffect, useState, useCallback } from 'react';
import { Search, SlidersHorizontal, X, Loader2 } from 'lucide-react';
import { api } from '../lib/api.js';
import CarCard from '../components/CarCard.jsx';

const emptyFilters = {
  search: '', make: '', body_type: '', fuel_type: '', condition: '',
  min_price: '', max_price: '', sort: '',
};

export default function Inventory() {
  const [cars, setCars] = useState([]);
  const [filterOptions, setFilterOptions] = useState({ makes: [], bodyTypes: [], fuelTypes: [] });
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    api.getCarFilters().then(setFilterOptions).catch(() => {});
  }, []);

  const fetchCars = useCallback(() => {
    setLoading(true);
    api.getCars(filters)
      .then((data) => setCars(data.cars))
      .catch(() => setCars([]))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    const timeout = setTimeout(fetchCars, 300); // debounce search typing
    return () => clearTimeout(timeout);
  }, [fetchCars]);

  function updateFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    setFilters(emptyFilters);
  }

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => v && k !== 'search' && k !== 'sort').length;

  return (
    <div className="max-w-7xl mx-auto px-5 md:px-8 py-12">
      <div className="mb-8">
        <p className="text-gold-500 text-xs font-semibold uppercase tracking-widest mb-2">Our Collection</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-white">Full Inventory</h1>
      </div>

      {/* Search + filter toggle */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            placeholder="Search by make or model..."
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="w-full bg-obsidian-900 border border-obsidian-700 rounded-full pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-obsidian-700 text-white text-sm font-medium hover:border-gold-500 transition-colors"
        >
          <SlidersHorizontal size={16} />
          Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-obsidian-900 border border-obsidian-700 rounded-2xl p-6 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <FilterSelect label="Make" value={filters.make} onChange={(v) => updateFilter('make', v)} options={filterOptions.makes} />
          <FilterSelect label="Body Type" value={filters.body_type} onChange={(v) => updateFilter('body_type', v)} options={filterOptions.bodyTypes} />
          <FilterSelect label="Fuel Type" value={filters.fuel_type} onChange={(v) => updateFilter('fuel_type', v)} options={filterOptions.fuelTypes} />
          <FilterSelect label="Condition" value={filters.condition} onChange={(v) => updateFilter('condition', v)} options={['new', 'used']} />
          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">Min Price</label>
            <input
              type="number"
              value={filters.min_price}
              onChange={(e) => updateFilter('min_price', e.target.value)}
              className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
              placeholder="$0"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-400 mb-1.5">Max Price</label>
            <input
              type="number"
              value={filters.max_price}
              onChange={(e) => updateFilter('max_price', e.target.value)}
              className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
              placeholder="Any"
            />
          </div>
          <FilterSelect
            label="Sort By"
            value={filters.sort}
            onChange={(v) => updateFilter('sort', v)}
            options={['price_asc', 'price_desc', 'year_desc', 'mileage_asc']}
            labels={{ price_asc: 'Price: Low to High', price_desc: 'Price: High to Low', year_desc: 'Newest Year', mileage_asc: 'Lowest Mileage' }}
          />
          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white"
            >
              <X size={14} /> Clear all filters
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="animate-spin text-gold-500" size={32} />
        </div>
      ) : cars.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-neutral-400 mb-2">No cars match your filters.</p>
          <button onClick={clearFilters} className="text-gold-500 text-sm hover:text-gold-400">
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <p className="text-neutral-500 text-sm mb-5">{cars.length} vehicle{cars.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function FilterSelect({ label, value, onChange, options, labels = {} }) {
  return (
    <div>
      <label className="block text-xs text-neutral-400 mb-1.5">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-obsidian-800 border border-obsidian-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500 capitalize"
      >
        <option value="">All</option>
        {options.map((opt) => (
          <option key={opt} value={opt} className="capitalize">
            {labels[opt] || opt}
          </option>
        ))}
      </select>
    </div>
  );
}
