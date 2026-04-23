import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Boxes, Lock, Mail, Package } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import logoIcon from '../lib/images/logoIcon.png';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    const ok = await login(email, password);
    setIsSubmitting(false);
    if (ok) navigate('/dashboard');
    else setError('Invalid email or password. Use one of the demo accounts below.');
  };

  return (
    <div className="login-shell">
      <div className="card login-card">
        <div className="page-header" style={{ marginBottom: 18 }}>
          <div>
            <div className="brand-badge" style={{ marginBottom: 16 }}>
              <img src={logoIcon} alt="Logo" style={{ width: '32px', height: '32px', filter: 'brightness(0) invert(1)' }} />
            </div>
            <h1 className="page-title">Inventory Management</h1>
            
          </div>
        </div>

        {error && <div className="alert danger" style={{ marginBottom: 16 }}>{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', top: 15, left: 14, color: '#60708a' }} />
              <input id="email" className="input" style={{ paddingLeft: 40 }} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com" required />
            </div>
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', top: 15, left: 14, color: '#60708a' }} />
              <input id="password" className="input" style={{ paddingLeft: 40 }} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" required />
            </div>
          </div>
          <button className="button primary full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
