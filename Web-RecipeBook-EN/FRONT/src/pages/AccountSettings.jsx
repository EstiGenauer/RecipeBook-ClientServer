import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import PageShell from '../components/PageShell';
import { useI18n } from '../context/I18nContext';
import { img } from '../assets';

export default function AccountSettings() {
  const { user, updateUser } = useAuth();
  const { t } = useI18n();
  const [name, setName] = useState(user?.userName || '');
  const [password, setPassword] = useState(user?.userPasscode || '');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const updated = await api.updateUser(user.userCode, {
        userName: name, userPasscode: password, userEmail: user.userEmail, userStatus: true,
      });
      updateUser(updated);
      setMsg(t('settings.success'));
    } catch (err) { setError(err.message); }
  };

  return (
    <PageShell>
      <PageHeader icon={img.iconSettings} title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="settings-panel">
        {error && <p className="error-msg">{error}</p>}
        {msg && <p className="success-msg">{msg}</p>}
        <form onSubmit={handleSave}>
          <div className="form-group"><label>{t('settings.displayName')}</label><input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="form-group"><label>{t('email')}</label><input value={user?.userEmail || ''} disabled /></div>
          <div className="form-group"><label>{t('password')}</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>{t('settings.save')}</button>
        </form>
      </div>
    </PageShell>
  );
}
