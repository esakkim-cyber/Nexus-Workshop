import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartTooltip from './ChartTooltip';
import ChartCard from './ChartCard';
import { useTheme } from '../hooks/useTheme';

const shortDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
};

/** Area chart of tasks completed per day. */
export default function CompletionTrendChart({ trend = [], loading = false }) {
  const { isDark } = useTheme();
  const axisColor = isDark ? '#64748b' : '#94a3b8';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const hasData = trend.some((item) => item.completed > 0);

  return (
    <ChartCard title="Task completion trend" hint="Last 14 days">
      {loading ? (
        <div className="h-[240px] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      ) : !hasData ? (
        <div className="flex h-[240px] items-center justify-center text-sm text-slate-400">
          No completed tasks in this period
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={trend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="completionGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={shortDate}
              tick={{ fill: axisColor, fontSize: 12 }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: axisColor, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip />} labelFormatter={shortDate} />
            <Area
              type="monotone"
              dataKey="completed"
              name="Completed"
              stroke="#6366f1"
              strokeWidth={2.5}
              fill="url(#completionGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
