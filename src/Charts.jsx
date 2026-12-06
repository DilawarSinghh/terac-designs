import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { money, monthly } from './data.js';
import { useReducedMotion } from './shared.jsx';

export default function Chart({ metric = 'earned', variant = 'line', compact = false }) {
  const reduced = useReducedMotion();
  const description = monthly.map(row => row.name + ' ' + money(row[metric])).join(', ');
  const properties = { data: monthly, margin: { top: 10, right: 8, left: compact ? 2 : 0, bottom: 0 } };
  const axis = <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />;
  const tooltip = <Tooltip cursor={{ fill: 'var(--tint)' }} formatter={value => [money(value), metric === 'earned' ? 'Earned' : 'Spend']} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--ink)' }} />;
  return <div className={'chart ' + (compact ? 'compact-chart' : '')}>
    <p className="sr-only">{metric === 'earned' ? 'Monthly earnings. ' : 'Monthly spend. '}{description}</p>
    <ResponsiveContainer width="100%" height={compact ? 103 : 218} minWidth={0}>
      {variant === 'bar' ?
        <BarChart {...properties}><CartesianGrid vertical={false} stroke="var(--line)" />{axis}<YAxis tickLine={false} axisLine={false} width={52} tickFormatter={money} tick={{ fill: 'var(--muted)', fontSize: 11 }} />{tooltip}<Bar dataKey={metric} fill="var(--chart-blue)" radius={[5, 5, 0, 0]} isAnimationActive={!reduced} /></BarChart> :
        <AreaChart {...properties}><defs><linearGradient id="earnings-gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-blue)" stopOpacity={.24} /><stop offset="100%" stopColor="var(--chart-blue)" stopOpacity={.02} /></linearGradient></defs>{axis}{tooltip}<Area type="monotone" dataKey={metric} stroke="var(--chart-blue)" strokeWidth={2.5} fill="url(#earnings-gradient)" isAnimationActive={!reduced} /></AreaChart>}
    </ResponsiveContainer>
  </div>;
}
