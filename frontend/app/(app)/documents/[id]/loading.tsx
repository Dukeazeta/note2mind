export default function DocumentDetailLoading() {
  return (
    <>
      <section className="band-dark" style={{ paddingTop: 'clamp(2rem, 5vw, 3rem)', paddingBottom: 'clamp(2rem, 5vw, 3rem)' }}>
        <div className="max-content">
          <div className="skeleton" style={{ width: 120, height: 14, background: 'var(--surface-dark-soft)', marginBottom: 16 }} />
          <div className="skeleton" style={{ width: 360, height: 36, background: 'var(--surface-dark-soft)', marginBottom: 12 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="skeleton" style={{ width: 48, height: 22, background: 'var(--surface-dark-soft)' }} />
            <div className="skeleton" style={{ width: 60, height: 22, background: 'var(--surface-dark-soft)' }} />
            <div className="skeleton" style={{ width: 80, height: 22, background: 'var(--surface-dark-soft)' }} />
          </div>
        </div>
      </section>
      <section className="section-padding">
        <div className="max-content">
          <div className="skeleton" style={{ width: '100%', height: 400 }} />
        </div>
      </section>
    </>
  );
}
