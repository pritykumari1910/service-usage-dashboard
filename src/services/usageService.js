const fs = require('fs');
const path = require('path');

const dataPath = path.resolve(__dirname, '../../data/service-usage.json');

function normalizeService(service) {
  return String(service).trim().toLowerCase();
}

function readRecords() {
  let parsed;

  try {
    parsed = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  } catch (error) {
    const readError = new Error(`Unable to read usage data: ${error.message}`);
    readError.statusCode = 500;
    throw readError;
  }

  if (!Array.isArray(parsed)) {
    const dataError = new Error('Usage data must be a JSON array.');
    dataError.statusCode = 500;
    throw dataError;
  }

  const exactKeys = new Set();
  const records = [];
  let exactDuplicatesRemoved = 0;

  for (const record of parsed) {
    const exactKey = JSON.stringify(record);
    if (exactKeys.has(exactKey)) {
      exactDuplicatesRemoved += 1;
      continue;
    }
    exactKeys.add(exactKey);
    records.push(record);
  }

  return { records, exactDuplicatesRemoved };
}

function buildWarnings(records, exactDuplicatesRemoved) {
  const warnings = [];

  if (exactDuplicatesRemoved > 0) {
    warnings.push({
      type: 'exact_duplicates_removed',
      count: exactDuplicatesRemoved,
      message: 'Exact duplicate records were excluded from API calculations.',
    });
  }

  const conflictGroups = new Map();
  for (const record of records) {
    const key = `${record.date}|${normalizeService(record.service)}`;
    if (!conflictGroups.has(key)) conflictGroups.set(key, []);
    conflictGroups.get(key).push(record);
  }

  const conflicts = [...conflictGroups.entries()]
    .filter(([, group]) => group.length > 1)
    .map(([key, group]) => {
      const [date, service] = key.split('|');
      return {
        date,
        service,
        count: group.length,
        records: group,
      };
    });

  if (conflicts.length > 0) {
    warnings.push({
      type: 'conflicting_service_date_records',
      count: conflicts.length,
      message: 'Multiple non-identical records share the same normalized service and date; all were retained.',
      conflicts,
    });
  }

  const missingP95 = records.filter((record) => record.p95_ms === null);
  if (missingP95.length > 0) {
    warnings.push({
      type: 'missing_p95_ms',
      count: missingP95.length,
      message: 'Records with null p95_ms are excluded from average latency calculations.',
    });
  }

  const negativeCosts = records
    .filter((record) => typeof record.cost_usd === 'number' && record.cost_usd < 0)
    .map(({ date, service, cost_usd }) => ({ date, service, cost_usd }));

  if (negativeCosts.length > 0) {
    warnings.push({
      type: 'negative_cost',
      count: negativeCosts.length,
      message: 'Negative cost values were found and retained as provided.',
      records: negativeCosts,
    });
  }

  return warnings;
}

function getDataset() {
  const { records, exactDuplicatesRemoved } = readRecords();
  return {
    records,
    warnings: buildWarnings(records, exactDuplicatesRemoved),
    exactDuplicatesRemoved,
  };
}

function filterRecords(records, service) {
  if (service === undefined) return records;
  if (typeof service !== 'string' || service.trim() === '') {
    const error = new Error('The service filter must be a non-empty string.');
    error.statusCode = 400;
    throw error;
  }

  const normalizedService = normalizeService(service);
  return records.filter((record) => normalizeService(record.service) === normalizedService);
}

function getUsageRecords(service) {
  const dataset = getDataset();
  const records = filterRecords(dataset.records, service);
  return { data: records, count: records.length, warnings: dataset.warnings };
}

function getNormalizedServices() {
  const { records, warnings } = getDataset();
  const services = [...new Set(records.map((record) => normalizeService(record.service)))].sort();
  return { data: services, count: services.length, warnings };
}

function getUsageSummary(service) {
  const dataset = getDataset();
  const records = filterRecords(dataset.records, service);
  const totalRequests = records.reduce((sum, record) => sum + record.requests, 0);
  const totalErrors = records.reduce((sum, record) => sum + record.errors, 0);
  const availableP95 = records
    .map((record) => record.p95_ms)
    .filter((value) => typeof value === 'number');

  return {
    data: {
      recordCount: records.length,
      totalRequests,
      totalErrors,
      errorRatePercent: totalRequests === 0 ? 0 : (totalErrors / totalRequests) * 100,
      averageP95Ms: availableP95.length === 0
        ? null
        : availableP95.reduce((sum, value) => sum + value, 0) / availableP95.length,
    },
    warnings: dataset.warnings,
  };
}

module.exports = {
  getUsageRecords,
  getNormalizedServices,
  getUsageSummary,
};
