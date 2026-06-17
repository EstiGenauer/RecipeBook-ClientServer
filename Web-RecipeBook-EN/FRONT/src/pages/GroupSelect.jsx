import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import PageShell from '../components/PageShell';

export default function GroupSelect() {
  const { user, groups, setGroups, setActiveGroup, addGroup } = useAuth();
  const { t, pickerLang, setPickerLang } = useI18n();
  const navigate = useNavigate();
  const [tab, setTab] = useState('pick');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [joinName, setJoinName] = useState('');
  const [joinPass, setJoinPass] = useState('');
  const [createName, setCreateName] = useState('');
  const [createPass, setCreatePass] = useState('');
  const [createDesc, setCreateDesc] = useState('');
  const [createLang, setCreateLang] = useState('he');

  useEffect(() => {
    api.getMyGroups(user.userCode).then((g) => {
      setGroups(g);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user, setGroups]);

  const openGroup = (group) => {
    setActiveGroup(group);
    navigate('/');
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const group = await api.joinGroup(user.userCode, joinName.trim(), joinPass);
      addGroup(group);
      setJoinName('');
      setJoinPass('');
      setTab('pick');
      if (group.alreadyMember) setError(t('groups.alreadyMember'));
      else openGroup(group);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const group = await api.createGroup(user.userCode, createName.trim(), createPass, createDesc, createLang);
      addGroup(group);
      openGroup(group);
    } catch (err) {
      setError(err.message);
    }
  };

  const langBadge = (g) => (g.groupLanguage === 'he' ? t('groups.langBadgeHe') : t('groups.langBadgeEn'));

  return (
    <div className="auth-page">
      <PageShell>
        <div className="group-select">
          <div className="group-select__header">
            <h1 className="auth-brand" style={{ fontSize: '2.5rem' }}>{t('groups.welcome', { name: user.userName })}</h1>
            <p className="page-subtitle">{t('groups.pickBook')}</p>
            <div className="lang-toggle">
              <button type="button" className={pickerLang === 'he' ? 'lang-toggle__btn active' : 'lang-toggle__btn'} onClick={() => setPickerLang('he')}>עברית</button>
              <button type="button" className={pickerLang === 'en' ? 'lang-toggle__btn active' : 'lang-toggle__btn'} onClick={() => setPickerLang('en')}>English</button>
            </div>
          </div>

          <div className="group-tabs">
            <button type="button" className={tab === 'pick' ? 'group-tab active' : 'group-tab'} onClick={() => { setTab('pick'); setError(''); }}>{t('groups.myBooks')}</button>
            <button type="button" className={tab === 'join' ? 'group-tab active' : 'group-tab'} onClick={() => { setTab('join'); setError(''); }}>{t('groups.joinBook')}</button>
            <button type="button" className={tab === 'create' ? 'group-tab active' : 'group-tab'} onClick={() => { setTab('create'); setError(''); }}>{t('groups.createNew')}</button>
          </div>

          {error && <p className="error-msg">{error}</p>}

          {tab === 'pick' && (
            <div>
              {loading ? <p className="empty-state">{t('groups.loading')}</p> : groups.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state__icon">📚</div>
                  <p>{t('groups.empty')}</p>
                  <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>{t('groups.emptyHint')}</p>
                </div>
              ) : (
                <div className="group-grid">
                  {groups.map((g) => (
                    <button key={g.groupCode} type="button" className="group-card" onClick={() => openGroup(g)}>
                      <span className="group-card__icon">📖</span>
                      <h3>{g.groupName}</h3>
                      {g.groupDescription && <p>{g.groupDescription}</p>}
                      <span className="group-card__lang">{langBadge(g)}</span>
                      <span className="group-card__role">{g.role === 'owner' ? t('groups.owner') : t('groups.member')}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'join' && (
            <form className="group-form" onSubmit={handleJoin}>
              <p className="form-hint">{t('groups.joinHint')}</p>
              <div className="form-group">
                <label>{t('groups.bookName')}</label>
                <input placeholder={t('groups.joinNamePh')} value={joinName} onChange={(e) => setJoinName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>{t('groups.groupPassword')}</label>
                <input type="password" placeholder={t('groups.joinPassPh')} value={joinPass} onChange={(e) => setJoinPass(e.target.value)} required />
              </div>
              <button type="submit" className="auth-btn">{t('groups.joinBtn')}</button>
              <p className="form-hint" style={{ marginTop: '1rem' }}>{t('groups.joinDemo')}</p>
            </form>
          )}

          {tab === 'create' && (
            <form className="group-form" onSubmit={handleCreate}>
              <p className="form-hint">{t('groups.createHint')}</p>
              <div className="form-group">
                <label>{t('groups.bookName')}</label>
                <input placeholder={t('groups.createNamePh')} value={createName} onChange={(e) => setCreateName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>{t('groups.groupPassword')}</label>
                <input type="password" placeholder={t('groups.createPassPh')} value={createPass} onChange={(e) => setCreatePass(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>{t('groups.language')}</label>
                <select value={createLang} onChange={(e) => setCreateLang(e.target.value)}>
                  <option value="he">{t('groups.langHe')}</option>
                  <option value="en">{t('groups.langEn')}</option>
                </select>
              </div>
              <div className="form-group">
                <label>{t('groups.description')}</label>
                <textarea rows={2} placeholder={t('groups.descPh')} value={createDesc} onChange={(e) => setCreateDesc(e.target.value)} />
              </div>
              <button type="submit" className="auth-btn">{t('groups.createBtn')}</button>
            </form>
          )}

          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/login')}>{t('groups.switchAccount')}</button>
          </div>
        </div>
      </PageShell>
    </div>
  );
}
