function number(value) { return new Intl.NumberFormat('en-US').format(value); }

export default function UsageTable({ records }) {
  return (
    <article className="table-card">
      <div className="section-heading">
        <div><p className="eyebrow">Detailed records</p><h2>Service usage log</h2></div>
        <span className="record-badge">{records.length} rows</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr><th>Date</th><th>Service</th><th>Region</th><th>Requests</th><th>Errors</th><th>P95 latency</th><th>Cost</th></tr></thead>
          <tbody>
            {records.map((record, index) => (
              <tr key={`${record.date}-${record.service}-${record.region}-${index}`}>
                <td className="date-cell">{record.date}</td>
                <td><span className="service-name">{record.service.toLowerCase()}</span></td>
                <td className="muted-cell">{record.region}</td>
                <td>{number(record.requests)}</td>
                <td className={record.errors > record.requests * 0.01 ? 'warning-text' : ''}>{number(record.errors)}</td>
                <td>{record.p95_ms === null ? <span className="null-value">Missing</span> : `${number(record.p95_ms)} ms`}</td>
                <td className={record.cost_usd < 0 ? 'warning-text' : ''}>${record.cost_usd.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
