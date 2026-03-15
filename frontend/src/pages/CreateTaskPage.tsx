import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const CATEGORIES = [
  { value: 'household', label: 'Haushalt' },
  { value: 'garden', label: 'Garten' },
  { value: 'shopping', label: 'Einkaufen' },
  { value: 'transport', label: 'Transport' },
  { value: 'technology', label: 'Technik' },
  { value: 'pets', label: 'Haustiere' },
  { value: 'other', label: 'Sonstiges' },
];

export default function CreateTaskPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'household',
    type: 'FREE',
    price: '',
    zipCode: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const task = await api.createTask({
        ...form,
        price: form.type === 'PAID' ? parseFloat(form.price) : undefined,
      });
      navigate(`/tasks/${task.id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-task-page">
      <h1>Auftrag erstellen</h1>

      <form onSubmit={handleSubmit} className="task-form">
        <div className="form-group">
          <label htmlFor="title">Titel</label>
          <input id="title" value={form.title} onChange={update('title')} placeholder="z.B. Hilfe beim Umzug" required />
        </div>

        <div className="form-group">
          <label htmlFor="description">Beschreibung</label>
          <textarea id="description" value={form.description} onChange={update('description')} placeholder="Beschreibe den Auftrag genauer..." rows={4} required />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Kategorie</label>
            <select id="category" value={form.category} onChange={update('category')}>
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="type">Typ</label>
            <select id="type" value={form.type} onChange={update('type')}>
              <option value="FREE">Kostenlos</option>
              <option value="PAID">Bezahlt</option>
            </select>
          </div>
        </div>

        {form.type === 'PAID' && (
          <div className="form-group">
            <label htmlFor="price">Preis (€)</label>
            <input id="price" type="number" step="0.01" min="0.50" value={form.price} onChange={update('price')} placeholder="10.00" required />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="zipCode">Postleitzahl (optional)</label>
          <input id="zipCode" value={form.zipCode} onChange={update('zipCode')} placeholder="z.B. 80331" />
        </div>

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn-primary btn-full" disabled={loading}>
          {loading ? 'Wird erstellt...' : 'Auftrag veröffentlichen'}
        </button>
      </form>
    </div>
  );
}
