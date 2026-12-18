function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value || 0);
}

function KpiCard({ label, value, detail, icon, accent }) {
  return (
    <article className={`kpi-card ${accent}`}>
      <div className="kpi-card__top">
        <span className="kpi-card__icon">{icon}</span>
        <span className="kpi-card__label">{label}</span>
      </div>
      <strong className="kpi-card__value">{value}</strong>
      <span className="kpi-card__detail">{detail}</span>
    </article>
  );
}

export default function KpiGrid({ summary, recordCount }) {
  return (
    <section className="kpi-grid" aria-label="Dashboard KPIs">
      <KpiCard
        label="Total requests"
        value={formatNumber(summary.totalRequests)}
        detail={`${formatNumber(recordCount)} records in view`}
        icon="↗"
        accent="kpi-card--blue"
      />
      <KpiCard
        label="Error rate"
        value={`${summary.errorRatePercent.toFixed(2)}%`}
        detail={`${formatNumber(summary.totalErrors)} failed requests`}
        icon="!"
        accent="kpi-card--rose"
      />
      <KpiCard
        label="Average P95 latency"
        value={summary.averageP95Ms === null ? '—' : `${summary.averageP95Ms.toFixed(0)} ms`}
        detail="Available latency values only"
        icon="◷"
        accent="kpi-card--violet"
      />
    </section>
  );
}
