import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '', zipCode: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await register(form);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Registrieren</h1>
        <p className="auth-subtitle">Werde Teil deiner Nachbarschaft!</p>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">Vorname</label>
              <input id="firstName" value={form.firstName} onChange={update('firstName')} required />
            </div>
            <div className="form-group">
              <label htmlFor="lastName">Nachname</label>
              <input id="lastName" value={form.lastName} onChange={update('lastName')} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">E-Mail</label>
            <input id="email" type="email" value={form.email} onChange={update('email')} required />
          </div>

          <div className="form-group">
            <label htmlFor="password">Passwort</label>
            <input id="password" type="password" value={form.password} onChange={update('password')} required minLength={6} />
          </div>

          <div className="form-group">
            <label htmlFor="zipCode">Postleitzahl (optional)</label>
            <input id="zipCode" value={form.zipCode} onChange={update('zipCode')} placeholder="z.B. 80331" />
          </div>

          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? 'Wird registriert...' : 'Registrieren'}
          </button>
        </form>

        <p className="auth-footer">
          Schon ein Konto? <Link to="/login">Jetzt anmelden</Link>
        </p>
      </div>
    </div>
  );
}
