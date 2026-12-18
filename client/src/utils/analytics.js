export function normalizeService(service) {
  return String(service || '').trim().toLowerCase();
}

export function filterRecords(records, service, fromDate, toDate) {
  return records.filter((record) => {
    const matchesService = service === 'all' || normalizeService(record.service) === service;
    const matchesFrom = !fromDate || record.date >= fromDate;
    const matchesTo = !toDate || record.date <= toDate;
    return matchesService && matchesFrom && matchesTo;
  });
}

export function calculateSummary(records) {
  const totalRequests = records.reduce((sum, record) => sum + record.requests, 0);
  const totalErrors = records.reduce((sum, record) => sum + record.errors, 0);
  const availableP95 = records
    .map((record) => record.p95_ms)
    .filter((value) => typeof value === 'number');

  return {
    totalRequests,
    totalErrors,
    errorRatePercent: totalRequests ? (totalErrors / totalRequests) * 100 : 0,
    averageP95Ms: availableP95.length
      ? availableP95.reduce((sum, value) => sum + value, 0) / availableP95.length
      : null,
  };
}

export function buildDailyTrends(records) {
  const byDate = new Map();
  records.forEach((record) => {
    if (!byDate.has(record.date)) byDate.set(record.date, { date: record.date, requests: 0, errors: 0 });
    const item = byDate.get(record.date);
    item.requests += record.requests;
    item.errors += record.errors;
  });
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function buildServiceComparison(records) {
  const byService = new Map();
  records.forEach((record) => {
    const service = normalizeService(record.service);
    if (!byService.has(service)) byService.set(service, { service, requests: 0, errors: 0 });
    const item = byService.get(service);
    item.requests += record.requests;
    item.errors += record.errors;
  });
  return [...byService.values()].sort((a, b) => b.requests - a.requests);
}

function average(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

function metricsFor(records) {
  const requests = records.reduce((sum, record) => sum + record.requests, 0);
  const errors = records.reduce((sum, record) => sum + record.errors, 0);
  const latencies = records
    .map((record) => record.p95_ms)
    .filter((value) => typeof value === 'number');
  return {
    errorRate: requests ? (errors / requests) * 100 : 0,
    averageP95: average(latencies),
  };
}

export function buildOperationalInsights(records) {
  const grouped = new Map();
  records.forEach((record) => {
    const service = normalizeService(record.service);
    if (!grouped.has(service)) grouped.set(service, []);
    grouped.get(service).push(record);
  });

  const insights = [];
  grouped.forEach((serviceRecords, service) => {
    const ordered = [...serviceRecords].sort((a, b) => a.date.localeCompare(b.date));
    if (ordered.length < 2) return;
    const midpoint = Math.max(1, Math.floor(ordered.length / 2));
    const baseline = metricsFor(ordered.slice(0, midpoint));
    const recent = metricsFor(ordered.slice(midpoint));

    if (baseline.averageP95 !== null && recent.averageP95 > baseline.averageP95 * 1.1) {
      insights.push({
        type: 'latency',
        service,
        title: `${service} latency is worsening`,
        detail: `P95 increased from ${Math.round(baseline.averageP95)} ms to ${Math.round(recent.averageP95)} ms.`,
        changePercent: ((recent.averageP95 - baseline.averageP95) / baseline.averageP95) * 100,
        severity: recent.averageP95 > baseline.averageP95 * 1.5 ? 'high' : 'medium',
      });
    }

    if (baseline.errorRate > 0 && recent.errorRate > baseline.errorRate * 1.1) {
      insights.push({
        type: 'errors',
        service,
        title: `${service} error rate is rising`,
        detail: `Error rate increased from ${baseline.errorRate.toFixed(2)}% to ${recent.errorRate.toFixed(2)}%.`,
        changePercent: ((recent.errorRate - baseline.errorRate) / baseline.errorRate) * 100,
        severity: recent.errorRate > baseline.errorRate * 1.5 ? 'high' : 'medium',
      });
    }
  });

  return insights.sort((a, b) => b.changePercent - a.changePercent);
}
