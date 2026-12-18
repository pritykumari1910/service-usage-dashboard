export default function Filters({ services, selectedService, setSelectedService, fromDate, setFromDate, toDate, setToDate, onReset }) {
  return (
    <section className="filter-bar" aria-label="Dashboard filters">
      <div className="filter-heading">
        <span className="filter-heading__icon">⌁</span>
        <div>
          <p className="eyebrow">Explore usage</p>
          <h2>Filter the view</h2>
        </div>
      </div>
      <label className="filter-field">
        <span>Service</span>
        <select value={selectedService} onChange={(event) => setSelectedService(event.target.value)}>
          <option value="all">All services</option>
          {services.map((service) => <option key={service} value={service}>{service}</option>)}
        </select>
      </label>
      <label className="filter-field">
        <span>From date</span>
        <input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
      </label>
      <label className="filter-field">
        <span>To date</span>
        <input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
      </label>
      <button type="button" className="reset-button" onClick={onReset}>Reset</button>
    </section>
  );
}
