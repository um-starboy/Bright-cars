import { useEffect, useState } from 'react';
import { Loader2, Mail, Phone } from 'lucide-react';
import { api } from '../../lib/api.js';

const statusColors = {
  new: 'bg-gold-700/30 text-gold-400',
  contacted: 'bg-blue-900/40 text-blue-300',
  closed: 'bg-obsidian-700 text-neutral-400',
};

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getInquiries()
      .then((data) => setInquiries(data.inquiries))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function updateStatus(id, status) {
    try {
      await api.updateInquiryStatus(id, status);
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="animate-spin text-gold-500" size={28} /></div>;
  if (error) return <p className="text-red-400 text-sm">{error}</p>;
  if (inquiries.length === 0) return <p className="text-neutral-500 text-sm py-10 text-center">No inquiries yet.</p>;

  return (
    <div className="space-y-3">
      {inquiries.map((inq) => (
        <div key={inq.id} className="bg-obsidian-900 border border-obsidian-700 rounded-xl p-5">
          <div className="flex items-start justify-between mb-2">
            <div>
              <p className="text-white font-semibold">{inq.name}</p>
              {inq.make && (
                <p className="text-gold-500 text-xs">Re: {inq.year} {inq.make} {inq.model}</p>
              )}
            </div>
            <select
              value={inq.status}
              onChange={(e) => updateStatus(inq.id, e.target.value)}
              className={`text-xs px-2.5 py-1 rounded-full border-0 capitalize cursor-pointer ${statusColors[inq.status]}`}
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <p className="text-neutral-300 text-sm mb-3">{inq.message}</p>
          <div className="flex items-center gap-4 text-xs text-neutral-500">
            <span className="flex items-center gap-1"><Mail size={12} /> {inq.email}</span>
            {inq.phone && <span className="flex items-center gap-1"><Phone size={12} /> {inq.phone}</span>}
            <span>{new Date(inq.created_at).toLocaleDateString()}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
