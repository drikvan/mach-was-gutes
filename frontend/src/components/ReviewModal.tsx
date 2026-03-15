import { useState } from 'react';
import { X } from 'lucide-react';
import StarRating from './StarRating';
import { api } from '../api/client';

interface ReviewModalProps {
  taskId: string;
  targetName: string;
  onClose: () => void;
  onSubmitted: () => void;
}

export default function ReviewModal({ taskId, targetName, onClose, onSubmitted }: ReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Bitte wähle eine Bewertung');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.createReview({ taskId, rating, comment: comment || undefined });
      onSubmitted();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Bewertung für {targetName}</h2>
          <button onClick={onClose} className="btn-icon"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Wie war deine Erfahrung?</label>
            <StarRating rating={rating} onRate={setRating} size={32} />
          </div>

          <div className="form-group">
            <label htmlFor="comment">Kommentar (optional)</label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Erzähl anderen von deiner Erfahrung..."
              rows={3}
            />
          </div>

          {error && <p className="error">{error}</p>}

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">Abbrechen</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Wird gesendet...' : 'Bewertung abgeben'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
