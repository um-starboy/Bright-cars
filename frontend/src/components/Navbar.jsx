import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Car } from 'lucide-react';

const links = [
  { to: '/', label: 'Home' },
  { to: '/inventory', label: 'Inventory' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 bg-obsidian-950/95 backdrop-blur-md border-b border-obsidian-700">
      <nav className="max-w-7xl mx-auto px-5 md:px-8 flex items-center justify-between h-20">
        <Link to="/" className="flex items-center gap-2 group" onClick={() => setOpen(false)}>
          <div className="w-9 h-9 rounded-full bg-gold-gradient flex items-center justify-center">
            <Car size={18} className="text-obsidian-950" strokeWidth={2.5} />
          </div>
          <span className="font-display text-xl font-bold tracking-wide text-white">
            BRIGHT <span className="text-gradient-gold">CARS</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium tracking-wide transition-colors ${
                  isActive ? 'text-gold-500' : 'text-neutral-300 hover:text-gold-400'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/inventory"
            className="ml-2 px-5 py-2.5 rounded-full bg-gold-gradient text-obsidian-950 text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Browse Cars
          </Link>
        </div>

        <button
          className="md:hidden text-white"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden bg-obsidian-900 border-t border-obsidian-700 px-5 py-4 flex flex-col gap-4">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={`text-sm font-medium ${
                location.pathname === link.to ? 'text-gold-500' : 'text-neutral-300'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/inventory"
            onClick={() => setOpen(false)}
            className="px-5 py-2.5 rounded-full bg-gold-gradient text-obsidian-950 text-sm font-semibold text-center"
          >
            Browse Cars
          </Link>
        </div>
      )}
    </header>
  );
}
