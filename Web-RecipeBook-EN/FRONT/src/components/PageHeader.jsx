export default function PageHeader({ icon, title, subtitle, action }) {
  return (
    <header className="page-header">
      <div className="page-header__main">
        {icon && (
          <div className="page-header__icon">
            <img src={icon} alt="" />
          </div>
        )}
        <div>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="page-header__action">{action}</div>}
    </header>
  );
}
