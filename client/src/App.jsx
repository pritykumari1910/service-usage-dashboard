import { useEffect, useMemo, useState } from 'react';
import { fetchServices, fetchUsage } from './api';
import DataQualityWarnings from './components/DataQualityWarnings';
import { TrendCharts, ServiceChart } from './components/Charts';
import Filters from './components/Filters';
import KpiGrid from './components/KpiGrid';
import OperationalInsights from './components/OperationalInsights';
import UsageTable from './components/UsageTable';
import { buildDailyTrends, buildOperationalInsights, buildServiceComparison, calculateSummary, filterRecords } from './utils/analytics';

function App() {
  const [records, setRecords] = useState([]);
  const [services, setServices] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [selectedService, setSelectedService] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchUsage(), fetchServices()])
      .then(([usageResponse, servicesResponse]) => {
        setRecords(usageResponse.data || []);
        setWarnings(usageResponse.warnings || []);
        setServices(servicesResponse.data || []);
        setStatus('ready');
      })
      .catch((requestError) => { setError(requestError.message); setStatus('error'); });
  }, []);

  const filteredRecords = useMemo(() => filterRecords(records, selectedService, fromDate, toDate), [records, selectedService, fromDate, toDate]);
  const summary = useMemo(() => calculateSummary(filteredRecords), [filteredRecords]);
  const trends = useMemo(() => buildDailyTrends(filteredRecords), [filteredRecords]);
  const serviceComparison = useMemo(() => buildServiceComparison(filteredRecords), [filteredRecords]);
  const operationalInsights = useMemo(() => buildOperationalInsights(filteredRecords), [filteredRecords]);

  function resetFilters() { setSelectedService('all'); setFromDate(''); setToDate(''); }

  if (status === 'loading') return <div className="state-screen"><div className="loader" /><p>Loading service telemetry…</p></div>;
  if (status === 'error') return <div className="state-screen state-screen--error"><div className="state-icon">!</div><h1>Unable to load dashboard</h1><p>{error}</p><button type="button" className="primary-button" onClick={() => window.location.reload()}>Try again</button></div>;

  return (
    <div className="app-shell">
      <header className="topbar"><div className="brand-mark">S<span>U</span></div><div><p className="brand-kicker">Operations console</p><h1>Service usage <span>analytics</span></h1></div><div className="live-status"><span className="live-dot" />Live dataset</div></header>
      <main className="dashboard">
        <section className="hero"><div><p className="eyebrow">Platform health · October 2026</p><h2>Know what your services are doing.</h2><p className="hero-copy">A clear view of traffic, reliability and performance across your production footprint.</p></div><div className="hero-meta"><span className="hero-meta__value">{filteredRecords.length}</span><span>records in current view</span></div></section>
        <Filters services={services} selectedService={selectedService} setSelectedService={setSelectedService} fromDate={fromDate} setFromDate={setFromDate} toDate={toDate} setToDate={setToDate} onReset={resetFilters} />
        {filteredRecords.length ? <>
          <KpiGrid summary={summary} recordCount={filteredRecords.length} />
          <TrendCharts trends={trends} />
          <OperationalInsights insights={operationalInsights} />
          <ServiceChart data={serviceComparison} />
          <div className="lower-grid"><UsageTable records={filteredRecords} /><DataQualityWarnings warnings={warnings} /></div>
        </> : <div className="empty-state"><div className="state-icon">⌕</div><h2>No records match these filters</h2><p>Try widening the date range or selecting all services.</p><button type="button" className="primary-button" onClick={resetFilters}>Clear filters</button></div>}
      </main>
      <footer className="footer">Service Usage Analytics <span>•</span> Data is read from the Express API</footer>
    </div>
  );
}

export default App;
