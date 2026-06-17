import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';

export default function Layout() {
  const { user, activeGroup, leaveGroup, logout } = useAuth();
  const { t, navItems } = useI18n();
  const navigate = useNavigate();

  return (
    <div className="app-layout wpf-bg">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>{t('brand')}</h2>
          <p className="sidebar-group">{activeGroup?.groupName}</p>
          <p className="sidebar-user">{t('layout.greeting', { name: user?.userName })}</p>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              <img src={item.icon} alt="" /><span>{item.label}</span>
            </NavLink>
          ))}
          <button type="button" onClick={() => { leaveGroup(); navigate('/groups'); }}>{t('layout.switchBook')}</button>
          <button type="button" className="nav-logout" onClick={() => { logout(); navigate('/login'); }}>{t('signOut')}</button>
        </nav>
      </aside>
      <main className="main-content"><Outlet /></main>
    </div>
  );
}
