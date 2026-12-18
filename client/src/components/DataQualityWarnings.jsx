const warningContent = {
  missing_p95_ms: { label: 'Missing latency', icon: '◷' },
  negative_cost: { label: 'Negative cost', icon: '$' },
  conflicting_service_date_records: { label: 'Conflicting records', icon: '!' },
  exact_duplicates_removed: { label: 'Duplicates removed', icon: '≡' },
};

export default function DataQualityWarnings({ warnings }) {
  if (!warnings.length) return null;
  return (
    <article className="warnings-card">
      <div className="section-heading">
        <div><p className="eyebrow eyebrow--amber">Data quality</p><h2>Warnings to review</h2></div>
        <span className="warning-count">{warnings.reduce((sum, warning) => sum + warning.count, 0)} signals</span>
      </div>
      <div className="warning-list">
        {warnings.map((warning) => {
          const content = warningContent[warning.type] || { label: warning.type, icon: '!' };
          return <div className="warning-item" key={warning.type}><span className="warning-icon">{content.icon}</span><div><strong>{content.label}</strong><p>{warning.message}</p></div><span className="warning-item__count">{warning.count}</span></div>;
        })}
      </div>
    </article>
  );
}
