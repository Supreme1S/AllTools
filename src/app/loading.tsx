export default function Loading() {
  return (
    <div className="page-wrap" role="status" aria-label="Загрузка">
      <div
        className="at-placeholder"
        style={{ width: "42%", height: 42, marginBottom: 32 }}
      />
      <div className="catalog-card-grid">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="at-placeholder" />
        ))}
      </div>
    </div>
  );
}
