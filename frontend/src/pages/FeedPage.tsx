import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { Task } from '../types';
import TaskCard from '../components/TaskCard';
import { Search, Filter } from 'lucide-react';

const CATEGORIES = [
  { value: '', label: 'Alle Kategorien' },
  { value: 'household', label: 'Haushalt' },
  { value: 'garden', label: 'Garten' },
  { value: 'shopping', label: 'Einkaufen' },
  { value: 'transport', label: 'Transport' },
  { value: 'technology', label: 'Technik' },
  { value: 'pets', label: 'Haustiere' },
  { value: 'other', label: 'Sonstiges' },
];

export default function FeedPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [type, setType] = useState('');

  useEffect(() => {
    loadTasks();
  }, [category, type]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (category) params.category = category;
      if (type) params.type = type;
      if (zipCode) params.zipCode = zipCode;
      const data = await api.getTasks(params);
      setTasks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadTasks();
  };

  return (
    <div className="feed-page">
      <div className="feed-header">
        <h1>Auftragsbörse</h1>
        <p>Finde Aufträge in deiner Nachbarschaft oder biete deine Hilfe an.</p>
      </div>

      <form className="feed-filters" onSubmit={handleSearch}>
        <div className="filter-row">
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>

          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Alle Typen</option>
            <option value="FREE">Kostenlos</option>
            <option value="PAID">Bezahlt</option>
          </select>

          <div className="search-input">
            <input
              placeholder="PLZ filtern..."
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value)}
            />
            <button type="submit" className="btn-icon"><Search size={18} /></button>
          </div>
        </div>
      </form>

      {loading ? (
        <div className="loading">Aufträge werden geladen...</div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <Filter size={48} />
          <p>Keine Aufträge gefunden.</p>
        </div>
      ) : (
        <div className="task-grid">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}
