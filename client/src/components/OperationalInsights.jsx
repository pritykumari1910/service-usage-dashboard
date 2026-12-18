function InsightIcon({ type }) {
  return <span className={`insight-icon insight-icon--${type}`}>{type === 'latency' ? '◷' : '!'}</span>;
}

export default function OperationalInsights({ insights }) {
  return (
    <section className="insights-card" aria-label="Operational insights">
      <div className="section-heading">
        <div>
          <p className="eyebrow eyebrow--green">Operational signal</p>
          <h2>Operational insights</h2>
        </div>
        <span className="insight-summary">Earlier vs. later records</span>
      </div>
      {insights.length ? (
        <div className="insight-list">
          {insights.map((insight) => (
            <article className={`insight-item insight-item--${insight.severity}`} key={`${insight.type}-${insight.service}`}>
              <InsightIcon type={insight.type} />
              <div className="insight-item__content">
                <strong>{insight.title}</strong>
                <p>{insight.detail}</p>
              </div>
              <span className="insight-change">+{insight.changePercent.toFixed(0)}%</span>
            </article>
          ))}
        </div>
      ) : (
        <div className="insights-empty"><span>✓</span><p>No worsening latency or error trends in the current view.</p></div>
      )}
    </section>
  );
}
