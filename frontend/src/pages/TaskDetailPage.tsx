import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { Task } from '../types';
import { useAuth } from '../context/AuthContext';
import ReviewModal from '../components/ReviewModal';
import StarRating from '../components/StarRating';
import { MapPin, Clock, Euro, User, CheckCircle } from 'lucide-react';

const STATUS_LABELS: Record<string, string> = {
  OPEN: 'Offen',
  ASSIGNED: 'Zugewiesen',
  IN_PROGRESS: 'In Bearbeitung',
  COMPLETED: 'Abgeschlossen',
  CANCELLED: 'Abgebrochen',
};

export default function TaskDetailPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReview, setShowReview] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (taskId) loadTask();
  }, [taskId]);

  const loadTask = async () => {
    try {
      const data = await api.getTask(taskId!);
      setTask(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    setActionLoading(true);
    try {
      await api.acceptTask(taskId!);
      await loadTask();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async () => {
    setActionLoading(true);
    try {
      await api.completeTask(taskId!);
      await loadTask();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckout = async () => {
    try {
      const { url } = await api.createCheckoutSession(taskId!);
      window.location.href = url;
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading">Wird geladen...</div>;
  if (!task) return <div className="error-page">Auftrag nicht gefunden.</div>;

  const isCreator = user?.id === task.creatorId;
  const isHelper = user?.id === task.helperId;
  const hasReviewed = task.reviews?.some((r) => r.reviewerId === user?.id);
  const canReview = task.status === 'COMPLETED' && (isCreator || isHelper) && !hasReviewed;
  const reviewTargetName = isCreator
    ? `${task.helper?.firstName} ${task.helper?.lastName}`
    : `${task.creator.firstName} ${task.creator.lastName}`;

  return (
    <div className="task-detail-page">
      <div className="task-detail-card">
        <div className="task-detail-header">
          <span className={`badge badge-${task.status.toLowerCase()}`}>{STATUS_LABELS[task.status]}</span>
          {task.type === 'PAID' && task.price && (
            <span className="price-tag"><Euro size={16} /> {task.price.toFixed(2)}</span>
          )}
          {task.type === 'FREE' && <span className="free-tag">Kostenlos</span>}
        </div>

        <h1>{task.title}</h1>
        <p className="task-detail-description">{task.description}</p>

        <div className="task-detail-meta">
          {task.zipCode && <span><MapPin size={14} /> {task.zipCode}</span>}
          <span><Clock size={14} /> {new Date(task.createdAt).toLocaleDateString('de-DE')}</span>
        </div>

        <div className="task-detail-people">
          <div className="person-info">
            <User size={16} />
            <span>Auftraggeber: <strong>{task.creator.firstName} {task.creator.lastName}</strong></span>
            {task.creator.averageRating > 0 && <span> ★ {task.creator.averageRating.toFixed(1)}</span>}
          </div>
          {task.helper && (
            <div className="person-info">
              <CheckCircle size={16} />
              <span>Helfer: <strong>{task.helper.firstName} {task.helper.lastName}</strong></span>
              {task.helper.averageRating > 0 && <span> ★ {task.helper.averageRating.toFixed(1)}</span>}
            </div>
          )}
        </div>

        <div className="task-detail-actions">
          {user && task.status === 'OPEN' && !isCreator && (
            <>
              {task.type === 'PAID' ? (
                <button onClick={handleCheckout} className="btn-primary" disabled={actionLoading}>
                  Bezahlen & Annehmen
                </button>
              ) : (
                <button onClick={handleAccept} className="btn-primary" disabled={actionLoading}>
                  {actionLoading ? 'Wird angenommen...' : 'Auftrag annehmen'}
                </button>
              )}
            </>
          )}

          {(isCreator || isHelper) && (task.status === 'ASSIGNED' || task.status === 'IN_PROGRESS') && (
            <button onClick={handleComplete} className="btn-primary" disabled={actionLoading}>
              {actionLoading ? 'Wird abgeschlossen...' : 'Als erledigt markieren'}
            </button>
          )}

          {canReview && (
            <button onClick={() => setShowReview(true)} className="btn-primary">
              Bewertung abgeben
            </button>
          )}
        </div>

        {task.reviews && task.reviews.length > 0 && (
          <div className="task-reviews">
            <h2>Bewertungen</h2>
            {task.reviews.map((review) => (
              <div key={review.id} className="review-item">
                <div className="review-header">
                  <strong>{review.reviewer.firstName} {review.reviewer.lastName}</strong>
                  <StarRating rating={review.rating} size={16} />
                </div>
                {review.comment && <p>{review.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {showReview && (
        <ReviewModal
          taskId={taskId!}
          targetName={reviewTargetName}
          onClose={() => setShowReview(false)}
          onSubmitted={() => {
            setShowReview(false);
            loadTask();
          }}
        />
      )}
    </div>
  );
}
