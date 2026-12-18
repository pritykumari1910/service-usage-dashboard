import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

const chartColors = { blue: '#55b6f5', rose: '#f47b9d', grid: '#25354a', text: '#91a2b8' };
const tooltipStyle = { background: '#111d2c', border: '1px solid #2a3b52', borderRadius: 10, color: '#edf4fb' };
const axisProps = { tick: { fill: chartColors.text, fontSize: 11 }, axisLine: false, tickLine: false };

function formatDate(value) {
  return value.slice(5).replace('-', '/');
}

function ChartCard({ title, subtitle, children, className = '' }) {
  return <article className={`chart-card ${className}`}><div className="chart-card__heading"><div><h2>{title}</h2><p>{subtitle}</p></div></div>{children}</article>;
}

export function TrendCharts({ trends }) {
  return (
    <div className="chart-grid">
      <ChartCard title="Request volume" subtitle="Daily traffic across the selected view">
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trends} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
              <defs><linearGradient id="requestsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={chartColors.blue} stopOpacity={0.35} /><stop offset="100%" stopColor={chartColors.blue} stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke={chartColors.grid} vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="date" tickFormatter={formatDate} interval="preserveStartEnd" {...axisProps} />
              <YAxis tickFormatter={(value) => `${Math.round(value / 1000)}k`} {...axisProps} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={(value) => `Date: ${value}`} formatter={(value) => [value.toLocaleString(), 'Requests']} />
              <Area type="monotone" dataKey="requests" stroke={chartColors.blue} fill="url(#requestsFill)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
      <ChartCard title="Error volume" subtitle="Daily failed requests to watch closely">
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trends} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
              <defs><linearGradient id="errorsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={chartColors.rose} stopOpacity={0.3} /><stop offset="100%" stopColor={chartColors.rose} stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke={chartColors.grid} vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="date" tickFormatter={formatDate} interval="preserveStartEnd" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={(value) => `Date: ${value}`} formatter={(value) => [value.toLocaleString(), 'Errors']} />
              <Area type="monotone" dataKey="errors" stroke={chartColors.rose} fill="url(#errorsFill)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
}

export function ServiceChart({ data }) {
  return (
    <ChartCard title="Usage by service" subtitle="Total requests grouped by normalized service name" className="chart-card--wide">
      <div className="chart-wrap chart-wrap--service">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 12, bottom: 0 }}>
            <CartesianGrid stroke={chartColors.grid} horizontal={false} strokeDasharray="3 3" />
            <XAxis type="number" tickFormatter={(value) => `${Math.round(value / 1000000)}m`} {...axisProps} />
            <YAxis type="category" dataKey="service" width={92} {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => [value.toLocaleString(), 'Requests']} />
            <Bar dataKey="requests" fill={chartColors.blue} radius={[0, 5, 5, 0]} barSize={19} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
