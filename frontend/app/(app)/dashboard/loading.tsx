export default function DashboardLoading() {
  return (
    <>
      {/* Hero skeleton */}
      <section className="band-dark section-padding">
        <div className="max-content">
          <div className="skeleton skeleton-title" style={{ width: 200, background: 'var(--surface-dark-soft)' }} />
          <div className="skeleton" style={{ width: 350, height: 40, marginTop: 12, background: 'var(--surface-dark-soft)' }} />
          <div className="skeleton skeleton-text" style={{ width: 400, marginTop: 12, background: 'var(--surface-dark-soft)' }} />
        </div>
      </section>

      {/* Grid skeleton */}
      <section className="section-padding">
        <div className="max-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
            <div className="skeleton" style={{ width: 120, height: 14 }} />
            <div className="skeleton" style={{ width: 80, height: 14 }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton skeleton-card" style={{ height: 200 }} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
