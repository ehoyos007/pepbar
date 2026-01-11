import { useMemo } from 'react';
import { TrendingUp, AlertCircle, ArrowLeft } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
} from 'recharts';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useBiomarkers } from '../../hooks/useBiomarkers';

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 rounded-lg shadow-lg border">
        <p className="text-sm font-medium">{data.formattedDate}</p>
        <p className="text-lg font-bold text-blue-600">
          {data.value} {data.unit}
        </p>
        {data.labName && (
          <p className="text-xs text-gray-500">{data.labName}</p>
        )}
        {data.isOutOfRange && (
          <p className="text-xs text-red-600 flex items-center mt-1">
            <AlertCircle className="w-3 h-3 mr-1" />
            Outside reference range
          </p>
        )}
      </div>
    );
  }
  return null;
}

function TrendChart({ data, referenceMin, referenceMax, unit }) {
  // Calculate Y-axis domain with some padding
  const values = data.map((d) => d.value);
  const minValue = Math.min(...values, referenceMin || Infinity);
  const maxValue = Math.max(...values, referenceMax || -Infinity);
  const padding = (maxValue - minValue) * 0.1;
  const yMin = Math.max(0, minValue - padding);
  const yMax = maxValue + padding;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart
        data={data}
        margin={{ top: 20, right: 20, left: 0, bottom: 20 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

        {/* Reference range shaded area */}
        {referenceMin !== null && referenceMax !== null && (
          <ReferenceArea
            y1={referenceMin}
            y2={referenceMax}
            fill="#22c55e"
            fillOpacity={0.1}
          />
        )}

        <XAxis
          dataKey="shortDate"
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
        />
        <YAxis
          domain={[yMin, yMax]}
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
          tickFormatter={(value) => `${value}`}
        />

        <Tooltip content={<CustomTooltip />} />

        {/* Reference lines */}
        {referenceMin !== null && (
          <ReferenceLine
            y={referenceMin}
            stroke="#22c55e"
            strokeDasharray="5 5"
            label={{
              value: `Min: ${referenceMin}`,
              position: 'left',
              fontSize: 10,
              fill: '#22c55e',
            }}
          />
        )}
        {referenceMax !== null && (
          <ReferenceLine
            y={referenceMax}
            stroke="#22c55e"
            strokeDasharray="5 5"
            label={{
              value: `Max: ${referenceMax}`,
              position: 'left',
              fontSize: 10,
              fill: '#22c55e',
            }}
          />
        )}

        <Line
          type="monotone"
          dataKey="value"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={(props) => {
            const { cx, cy, payload } = props;
            const isOutOfRange = payload.isOutOfRange;
            return (
              <circle
                cx={cx}
                cy={cy}
                r={6}
                fill={isOutOfRange ? '#ef4444' : '#3b82f6'}
                stroke="#fff"
                strokeWidth={2}
              />
            );
          }}
          activeDot={{ r: 8 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function DataPointsList({ data }) {
  return (
    <div className="space-y-2">
      {data
        .slice()
        .reverse()
        .map((point) => (
          <div
            key={point.id}
            className={`p-3 rounded-lg flex items-center justify-between ${
              point.isOutOfRange ? 'bg-red-50' : 'bg-gray-50'
            }`}
          >
            <div>
              <p className="text-sm text-gray-600">{point.formattedDate}</p>
              {point.labName && (
                <p className="text-xs text-gray-400">{point.labName}</p>
              )}
            </div>
            <div className="text-right">
              <p
                className={`font-semibold ${
                  point.isOutOfRange ? 'text-red-600' : 'text-gray-900'
                }`}
              >
                {point.value} {point.unit}
              </p>
              {point.isOutOfRange && (
                <p className="text-xs text-red-600">Out of range</p>
              )}
            </div>
          </div>
        ))}
    </div>
  );
}

export function BiomarkerTrendScreen({ markerName, onBack }) {
  const { definitions, getMarkerHistory } = useBiomarkers();

  const definition = definitions.find((d) => d.name === markerName);
  const history = getMarkerHistory(markerName);

  const chartData = useMemo(() => {
    return history.map((record) => {
      const date = new Date(record.recorded_at);
      const isOutOfRange =
        (definition?.reference_min && record.value < definition.reference_min) ||
        (definition?.reference_max && record.value > definition.reference_max);

      return {
        id: record.id,
        value: parseFloat(record.value),
        date: date.getTime(),
        shortDate: date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        formattedDate: date.toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }),
        unit: record.unit,
        labName: record.lab_name,
        isOutOfRange,
      };
    });
  }, [history, definition]);

  const latestValue = chartData[chartData.length - 1]?.value;
  const previousValue = chartData[chartData.length - 2]?.value;
  const change = latestValue && previousValue ? latestValue - previousValue : null;
  const changePercent =
    change !== null && previousValue ? ((change / previousValue) * 100).toFixed(1) : null;

  return (
    <div>
      {/* Header */}
      <button
        onClick={onBack}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Back to Blood Work
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <TrendingUp className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{markerName}</h2>
          <p className="text-sm text-gray-500">{definition?.category}</p>
        </div>
      </div>

      {/* Summary Card */}
      <Card className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Latest Value</p>
            <p className="text-3xl font-bold text-gray-900">
              {latestValue || '--'}{' '}
              <span className="text-lg text-gray-500">
                {definition?.unit}
              </span>
            </p>
          </div>
          {change !== null && (
            <div className="text-right">
              <p className="text-sm text-gray-500">Change</p>
              <p
                className={`text-lg font-semibold ${
                  change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : 'text-gray-600'
                }`}
              >
                {change > 0 ? '+' : ''}
                {change.toFixed(2)} ({changePercent}%)
              </p>
            </div>
          )}
        </div>

        {/* Reference Range */}
        {definition && (definition.reference_min || definition.reference_max) && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <Badge variant="green">Reference Range</Badge>
              <span className="text-sm text-gray-600">
                {definition.reference_min} - {definition.reference_max} {definition.unit}
              </span>
            </div>
          </div>
        )}
      </Card>

      {/* Chart or No Data Message */}
      {chartData.length < 2 ? (
        <Card className="text-center py-8 mb-6">
          <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="font-medium text-gray-900">Not enough data</p>
          <p className="text-sm text-gray-500 mt-1">
            Add at least 2 records to see trend charts
          </p>
        </Card>
      ) : (
        <Card className="mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Trend Over Time</h3>
          <TrendChart
            data={chartData}
            referenceMin={definition?.reference_min}
            referenceMax={definition?.reference_max}
            unit={definition?.unit}
          />
        </Card>
      )}

      {/* All Data Points */}
      {chartData.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-4">All Records</h3>
          <DataPointsList data={chartData} />
        </div>
      )}

      {/* Description */}
      {definition?.description && (
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">About {markerName}</h4>
          <p className="text-sm text-blue-800">{definition.description}</p>
          {definition.related_peptides?.length > 0 && (
            <div className="mt-3">
              <p className="text-xs text-blue-700 font-medium">Related Peptides:</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {definition.related_peptides.map((peptide) => (
                  <Badge key={peptide} variant="blue">
                    {peptide}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
