import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import ChartTooltip from './ChartTooltip';
import ChartCard from './ChartCard';
import { STATUS_CHART_COLORS } from '../utils/constants';
import { useTheme } from '../hooks/useTheme';

/** Doughnut chart of task counts by status. */
export default function TaskStatusChart({ distribution = [], loading = false }) {
  const { isDark } = useTheme();
  const total = distribution.reduce((sum, item) => sum + item.count, 0);

  return (
    <ChartCard title="Task status distribution" hint={loading ? '' : `${total} tasks`}>
      {loading ? (
        <div className="h-[280px] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      ) : total === 0 ? (
        <div className="flex h-[280px] items-center justify-center text-sm text-slate-400">
          No task data yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={distribution}
              dataKey="count"
              nameKey="status"
              innerRadius={68}
              outerRadius={98}
              paddingAngle={3}
              stroke="none"
            >
              {distribution.map((entry) => (
                <Cell key={entry.status} fill={STATUS_CHART_COLORS[entry.status]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={32}
              formatter={(value) => (
                <span style={{ color: isDark ? '#cbd5e1' : '#475569', fontSize: 12 }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
