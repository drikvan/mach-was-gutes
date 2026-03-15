import { Link } from 'react-router-dom';
import { Task } from '../types';
import { MapPin, Clock, Euro } from 'lucide-react';

interface TaskCardProps {
  task: Task;
}

const STATUS_LABELS: Record<string, string> = {
  OPEN: 'Offen',
  ASSIGNED: 'Zugewiesen',
  IN_PROGRESS: 'In Bearbeitung',
  COMPLETED: 'Abgeschlossen',
  CANCELLED: 'Abgebrochen',
};

const CATEGORY_LABELS: Record<string, string> = {
  household: 'Haushalt',
  garden: 'Garten',
  shopping: 'Einkaufen',
  transport: 'Transport',
  technology: 'Technik',
  pets: 'Haustiere',
  other: 'Sonstiges',
};

export default function TaskCard({ task }: TaskCardProps) {
  return (
    <Link to={`/tasks/${task.id}`} className="task-card">
      <div className="task-card-header">
        <span className={`badge badge-${task.status.toLowerCase()}`}>{STATUS_LABELS[task.status]}</span>
        <span className="task-category">{CATEGORY_LABELS[task.category] || task.category}</span>
      </div>

      <h3 className="task-title">{task.title}</h3>
      <p className="task-description">{task.description.slice(0, 120)}{task.description.length > 120 ? '...' : ''}</p>

      <div className="task-meta">
        {task.zipCode && (
          <span className="meta-item"><MapPin size={14} /> {task.zipCode}</span>
        )}
        <span className="meta-item"><Clock size={14} /> {new Date(task.createdAt).toLocaleDateString('de-DE')}</span>
        {task.type === 'PAID' && task.price && (
          <span className="meta-item price"><Euro size={14} /> {task.price.toFixed(2)}</span>
        )}
        {task.type === 'FREE' && (
          <span className="meta-item free">Kostenlos</span>
        )}
      </div>

      <div className="task-creator">
        <span>{task.creator.firstName} {task.creator.lastName}</span>
        {task.creator.averageRating > 0 && (
          <span className="creator-rating">★ {task.creator.averageRating.toFixed(1)}</span>
        )}
      </div>
    </Link>
  );
}
