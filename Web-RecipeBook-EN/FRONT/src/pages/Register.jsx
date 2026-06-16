import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';

export default function Register() {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 3) { setError(t('register.passMin')); return; }
    if (!/\d/.test(password)) { setError(t('register.passDigit')); return; }
    setError('');
    try {
      const { user } = await api.register(name, email, password);
      localStorage.setItem('rb_en_saved_email', email);
      login(user, []);
      navigate('/groups');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-brand">{t('registerTitle')}</h1>
        <p className="auth-tagline">{t('registerTagline')}</p>
        {error && <p className="error-msg">{error}</p>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <input className="auth-input" placeholder={t('fullName')} value={name} onChange={(e) => setName(e.target.value)} required />
          <input className="auth-input" type="email" placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="auth-input" type="password" placeholder={t('password')} value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" className="auth-btn">{t('createAccount')}</button>
        </form>
        <div className="auth-footer"><Link to="/login">{t('hasAccount')}</Link></div>
      </div>
    </div>
  );
}
