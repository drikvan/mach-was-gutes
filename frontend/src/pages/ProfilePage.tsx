import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import { User, Review } from '../types';
import StarRating from '../components/StarRating';
import { Award, Star, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      api.getProfile(userId)
        .then(setProfile)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [userId]);

  if (loading) return <div className="loading">Profil wird geladen...</div>;
  if (!profile) return <div className="error-page">Nutzer nicht gefunden.</div>;

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.firstName} />
            ) : (
              <div className="avatar-placeholder">
                {profile.firstName[0]}{profile.lastName[0]}
              </div>
            )}
          </div>
          <h1>{profile.firstName} {profile.lastName}</h1>
          {profile.bio && <p className="profile-bio">{profile.bio}</p>}

          <div className="profile-stats">
            <div className="stat">
              <Star size={20} />
              <span className="stat-value">{profile.averageRating.toFixed(1)}</span>
              <span className="stat-label">({profile.totalRatings} Bewertungen)</span>
            </div>
            <div className="stat">
              <Award size={20} />
              <span className="stat-value">{profile.points}</span>
              <span className="stat-label">Punkte</span>
            </div>
            <div className="stat">
              <Calendar size={20} />
              <span className="stat-label">Dabei seit {new Date(profile.createdAt).toLocaleDateString('de-DE')}</span>
            </div>
          </div>
        </div>

        {profile.badges && profile.badges.length > 0 && (
          <div className="profile-section">
            <h2>Wappen</h2>
            <div className="badge-grid">
              {profile.badges.map((ub) => (
                <div key={ub.id} className="badge-item">
                  <div className="badge-icon">{ub.badge.iconUrl ? <img src={ub.badge.iconUrl} alt={ub.badge.name} /> : '🏅'}</div>
                  <span className="badge-name">{ub.badge.name}</span>
                  <span className="badge-desc">{ub.badge.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {profile.reviewsReceived && profile.reviewsReceived.length > 0 && (
          <div className="profile-section">
            <h2>Erhaltene Bewertungen</h2>
            <div className="reviews-list">
              {profile.reviewsReceived.map((review: Review) => (
                <div key={review.id} className="review-item">
                  <div className="review-header">
                    <strong>{review.reviewer.firstName} {review.reviewer.lastName}</strong>
                    <StarRating rating={review.rating} size={14} />
                  </div>
                  {review.comment && <p>{review.comment}</p>}
                  <span className="review-date">{new Date(review.createdAt).toLocaleDateString('de-DE')}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
