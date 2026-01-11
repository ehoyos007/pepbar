import { useMemo } from 'react';
import { BarChart3, Flame, Target, Trophy, Syringe } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card } from '../ui/Card';
import { BackButton } from '../shared/BackButton';
import { useDoses } from '../../hooks/useDoses';
import {
  calculateCurrentStreak,
  calculateLongestStreak,
  getWeeklyAdherence,
  getTotalCompletedDoses,
  getWeeklyAdherenceTrend,
  getDailyAdherenceHeatmap,
} from '../../utils/adherenceCalculations';

function MetricCard({ icon: Icon, iconBg, label, value, unit, highlight }) {
  return (
    <Card className={highlight ? 'border-2 border-yellow-400 bg-yellow-50' : ''}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900">
            {value}
            {unit && <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>}
          </p>
        </div>
      </div>
    </Card>
  );
}

function AdherenceHeatmap({ data }) {
  // Organize into weeks (7-day rows)
  const weeks = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }

  const getHeatColor = (adherence) => {
    if (adherence === null) return 'bg-gray-100';
    if (adherence === 0) return 'bg-gray-200';
    if (adherence < 50) return 'bg-red-200';
    if (adherence < 75) return 'bg-yellow-200';
    if (adherence < 100) return 'bg-green-200';
    return 'bg-green-400';
  };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-max">
        {/* Day labels */}
        <div className="flex gap-1 mb-1 text-xs text-gray-500">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
            <div key={i} className="w-4 h-4 flex items-center justify-center">
              {day}
            </div>
          ))}
        </div>

        {/* Heatmap grid */}
        <div className="flex flex-col gap-1">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex gap-1">
              {week.map((day, dayIndex) => (
                <div
                  key={dayIndex}
                  className={`w-4 h-4 rounded-sm ${getHeatColor(day.adherence)}`}
                  title={`${day.dateFormatted}: ${day.adherence !== null ? `${day.adherence}%` : 'No data'}`}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-sm bg-gray-200" />
            <div className="w-3 h-3 rounded-sm bg-red-200" />
            <div className="w-3 h-3 rounded-sm bg-yellow-200" />
            <div className="w-3 h-3 rounded-sm bg-green-200" />
            <div className="w-3 h-3 rounded-sm bg-green-400" />
          </div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

function WeeklyTrendChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart
        data={data}
        margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis
          dataKey="weekLabel"
          tick={{ fontSize: 10 }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
          interval="preserveStartEnd"
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 10 }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
          tickFormatter={(value) => `${value}%`}
        />
        <Tooltip
          formatter={(value) => [`${value}%`, 'Adherence']}
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
          }}
        />
        <Line
          type="monotone"
          dataKey="adherence"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: '#3b82f6', r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function AnalyticsDashboardScreen({ onBack }) {
  const { doses, loading } = useDoses();

  const metrics = useMemo(() => {
    if (!doses || doses.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        weeklyAdherence: 0,
        totalDoses: 0,
      };
    }

    return {
      currentStreak: calculateCurrentStreak(doses),
      longestStreak: calculateLongestStreak(doses),
      weeklyAdherence: getWeeklyAdherence(doses),
      totalDoses: getTotalCompletedDoses(doses),
    };
  }, [doses]);

  const weeklyTrend = useMemo(() => {
    return getWeeklyAdherenceTrend(doses || [], 12);
  }, [doses]);

  const heatmapData = useMemo(() => {
    return getDailyAdherenceHeatmap(doses || [], 91); // 13 weeks
  }, [doses]);

  if (loading) {
    return (
      <div>
        {onBack && <BackButton onClick={onBack} />}
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded animate-pulse w-48" />
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg animate-pulse" />
            ))}
          </div>
          <div className="h-48 bg-gray-200 rounded-lg animate-pulse" />
          <div className="h-48 bg-gray-200 rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div>
      {onBack && <BackButton onClick={onBack} />}

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <BarChart3 className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics</h2>
          <p className="text-sm text-gray-500">Track your adherence</p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <MetricCard
          icon={Flame}
          iconBg="bg-orange-100 text-orange-600"
          label="Current Streak"
          value={metrics.currentStreak}
          unit="days"
          highlight={metrics.currentStreak >= 7}
        />
        <MetricCard
          icon={Target}
          iconBg="bg-green-100 text-green-600"
          label="This Week"
          value={metrics.weeklyAdherence}
          unit="%"
        />
        <MetricCard
          icon={Trophy}
          iconBg="bg-yellow-100 text-yellow-600"
          label="Longest Streak"
          value={metrics.longestStreak}
          unit="days"
        />
        <MetricCard
          icon={Syringe}
          iconBg="bg-blue-100 text-blue-600"
          label="Total Doses"
          value={metrics.totalDoses}
        />
      </div>

      {/* Activity Heatmap */}
      <Card className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Last 90 Days</h3>
        {doses && doses.length > 0 ? (
          <AdherenceHeatmap data={heatmapData} />
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">No activity data yet</p>
            <p className="text-sm text-gray-400 mt-1">Start logging doses to see your activity</p>
          </div>
        )}
      </Card>

      {/* Weekly Trend Chart */}
      <Card className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Weekly Adherence Trend</h3>
        {doses && doses.length > 0 ? (
          <WeeklyTrendChart data={weeklyTrend} />
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">No trend data yet</p>
            <p className="text-sm text-gray-400 mt-1">Log doses over multiple weeks to see trends</p>
          </div>
        )}
      </Card>

      {/* Motivational Message */}
      {metrics.currentStreak > 0 && (
        <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
          <div className="flex items-center gap-3">
            <Flame className="w-8 h-8" />
            <div>
              <p className="font-semibold">
                {metrics.currentStreak >= 30
                  ? "Incredible! You're a peptide master!"
                  : metrics.currentStreak >= 7
                  ? "Great work! Keep the momentum going!"
                  : "You're building a great habit!"}
              </p>
              <p className="text-sm text-blue-100">
                {metrics.currentStreak} day streak and counting
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
