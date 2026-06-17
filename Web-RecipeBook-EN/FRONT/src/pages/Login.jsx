import { useState } from 'react';

import { useNavigate, Link } from 'react-router-dom';

import { api } from '../api';

import { useAuth } from '../context/AuthContext';

import { useI18n } from '../context/I18nContext';



export default function Login() {

  const { t } = useI18n();

  const [email, setEmail] = useState(() => localStorage.getItem('rb_en_saved_email') || '');

  const [password, setPassword] = useState('');

  const [remember, setRemember] = useState(!!localStorage.getItem('rb_en_saved_email'));

  const [error, setError] = useState('');

  const { login } = useAuth();

  const navigate = useNavigate();



  const handleSubmit = async (e) => {

    e.preventDefault();

    setError('');

    try {

      const { user, groups } = await api.login(email, password);

      if (remember) localStorage.setItem('rb_en_saved_email', email);

      else localStorage.removeItem('rb_en_saved_email');

      login(user, groups);

      navigate('/groups');

    } catch (err) {

      setError(err.message);

    }

  };



  return (

    <div className="auth-page">

      <div className="auth-card">

        <h1 className="auth-brand">{t('brand')}</h1>

        <p className="auth-tagline">{t('tagline')}</p>

        {error && <p className="error-msg">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>

          <input className="auth-input" type="email" placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} required />

          <input className="auth-input" type="password" placeholder={t('password')} value={password} onChange={(e) => setPassword(e.target.value)} required />

          <label className="remember-check">

            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />

            {t('rememberEmail')}

          </label>

          <button type="submit" className="auth-btn">{t('signIn')}</button>

        </form>

        <div className="auth-footer"><Link to="/register">{t('noAccount')}</Link></div>

        <p className="auth-hint">{t('loginHint')}</p>
        <p className="auth-demo">{t('demo')}</p>

      </div>

    </div>

  );

}


