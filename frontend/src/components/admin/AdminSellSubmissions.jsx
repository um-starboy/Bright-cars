import { useEffect, useState } from 'react';
import { Loader2, Mail, Phone, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../../lib/api.js';

const statusColors = {
  new: 'bg-gold-700/30 text-gold-400',
  reviewed: 'bg-blue-900/40 text-blue-300',
  contacted: 'bg-green-900/40 text-green-300',
  rejected: 'bg-red-900/40 text-red-300',
};

export default function AdminSellSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.getSellSubmissions()
      .then((data) => setSubmissions(data.submissions))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function updateStatus(id, status) {
    try {
      await api.updateSellSubmissionStatus(id, status);
      setSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="animate-spin text-gold-500" size={28} /></div>;
  if (error) return <p className="text-red-400 text-sm">{error}</p>;
  if (submissions.length === 0) return <p className="text-neutral-500 text-sm py-10 text-center">No sell submissions yet.</p>;

  return (
    <div className="space-y-3">
      {submissions.map((sub) => {
        const isOpen = expanded === sub.id;
        return (
          <div key={sub.id} className="bg-obsidian-900 border border-obsidian-700 rounded-xl overflow-hidden">
            <button
              onClick={() => setExpanded(isOpen ? null : sub.id)}
              className="w-full flex items-center justify-between p-5 text-left"
            >
              <div>
                <p className="text-white font-semibold">{sub.year} {sub.make} {sub.model}</p>
                <p className="text-neutral-500 text-xs">From {sub.seller_name}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2.5 py-1 rounded-full capitalize ${statusColors[sub.status]}`}>
                  {sub.status}
                </span>
                {isOpen ? <ChevronUp size={16} className="text-neutral-500" /> : <ChevronDown size={16} className="text-neutral-500" />}
              </div>
            </button>

            {isOpen && (
              <div className="px-5 pb-5 border-t border-obsidian-800 pt-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4 text-sm">
                  <Detail label="Mileage" value={`${Number(sub.mileage).toLocaleString()} km`} />
                  <Detail label="Fuel" value={sub.fuel_type || '—'} />
                  <Detail label="Transmission" value={sub.transmission || '—'} />
                  <Detail label="Body Type" value={sub.body_type || '—'} />
                  <Detail label="Condition" value={sub.condition || '—'} />
                  <Detail label="Color" value={sub.color || '—'} />
                  <Detail label="VIN" value={sub.vin || '—'} />
                  <Detail label="Asking Price" value={sub.asking_price ? `$${Number(sub.asking_price).toLocaleString()}` : '—'} />
                </div>

                {sub.notes && (
                  <div className="mb-4">
                    <p className="text-xs text-neutral-500 mb-1">Notes</p>
                    <p className="text-sm text-neutral-300">{sub.notes}</p>
                  </div>
                )}

                {sub.images?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-neutral-500 mb-2">Photos ({sub.images.length})</p>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {sub.images.map((img) => (
                        <a key={img.id} href={img.image_url} target="_blank" rel="noopener noreferrer">
                          <img src={img.image_url} alt="" className="w-full aspect-square object-cover rounded-lg border border-obsidian-700" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-obsidian-800">
                  <div className="flex items-center gap-4 text-xs text-neutral-500">
                    <span className="flex items-center gap-1"><Mail size={12} /> {sub.seller_email}</span>
                    <span className="flex items-center gap-1"><Phone size={12} /> {sub.seller_phone}</span>
                  </div>
                  <select
                    value={sub.status}
                    onChange={(e) => updateStatus(sub.id, e.target.value)}
                    className={`text-xs px-2.5 py-1.5 rounded-full border-0 capitalize cursor-pointer ${statusColors[sub.status]}`}
                  >
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="contacted">Contacted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-neutral-500 text-xs mb-0.5">{label}</p>
      <p className="text-white capitalize">{value}</p>
    </div>
  );
}
