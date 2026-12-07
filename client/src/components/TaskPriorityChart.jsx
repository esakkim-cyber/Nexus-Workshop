import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartTooltip from './ChartTooltip';
import ChartCard from './ChartCard';
import { PRIORITY_CHART_COLORS } from '../utils/constants';
import { useTheme } from '../hooks/useTheme';

/** Bar chart of task counts by priority. */
export default function TaskPriorityChart({ distribution = [], loading = false }) {
  const { isDark } = useTheme();
  const axisColor = isDark ? '#64748b' : '#94a3b8';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';

  return (
    <ChartCard title="Task priority distribution">
      {loading ? (
        <div className="h-[280px] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={distribution} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="priority"
              tick={{ fill: axisColor, fontSize: 12 }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: axisColor, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }} content={<ChartTooltip />} />
            <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={64}>
              {distribution.map((entry) => (
                <Cell key={entry.priority} fill={PRIORITY_CHART_COLORS[entry.priority]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
