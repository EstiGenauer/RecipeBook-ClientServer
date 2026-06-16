export default function PageShell({ children, wide }) {
  return (
    <div className={`page-shell ${wide ? 'page-shell--wide' : ''}`}>
      <div className="page-shell__inner">{children}</div>
    </div>
  );
}
