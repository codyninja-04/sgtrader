'use client';

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  ReferenceLine,
} from 'recharts';
import { formatMoney, formatPercent } from '@/lib/format';

// The two portfolio charts. Allocation is a donut of each position plus cash by
// market value. The second is unrealised P&L per holding as a diverging bar,
// which is honest about the data we actually store (there is no historical value
// series yet, so no time line chart).

export interface AllocationSlice {
  name: string;
  value: number;
}

export interface PnlBar {
  name: string;
  pnl: number;
  pnlPercent: number;
}

// A calm, market neutral spread. Cash always sits last in muted grey.
const SLICE_COLORS = [
  '#58A6FF',
  '#3FB950',
  '#E8A838',
  '#F7931A',
  '#BC8CFF',
  '#39C5CF',
  '#DB61A2',
  '#8B949E',
];

export function AllocationDonut({ data }: { data: AllocationSlice[] }) {
  if (data.length === 0) {
    return <EmptyChart message="No positions yet" />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={2}
            stroke="none"
          >
            {data.map((entry, i) => (
              <Cell
                key={entry.name}
                fill={
                  entry.name === 'Cash'
                    ? '#8B949E'
                    : SLICE_COLORS[i % SLICE_COLORS.length]
                }
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value: number) => [formatMoney(value), 'Value']}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PnlBarChart({ data }: { data: PnlBar[] }) {
  if (data.length === 0) {
    return <EmptyChart message="No positions to chart" />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <XAxis
            dataKey="name"
            tick={{ fill: '#8B949E', fontSize: 12 }}
            axisLine={{ stroke: '#30363D' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#8B949E', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <ReferenceLine y={0} stroke="#30363D" />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            contentStyle={tooltipStyle}
            formatter={(value: number, _name, item) => [
              `${formatMoney(value)} (${formatPercent(
                (item?.payload as PnlBar)?.pnlPercent
              )})`,
              'Unrealised P&L',
            ]}
          />
          <Bar dataKey="pnl" radius={[3, 3, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={entry.pnl >= 0 ? '#3FB950' : '#F85149'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-64 items-center justify-center text-sm text-muted">
      {message}
    </div>
  );
}

const tooltipStyle = {
  background: '#161B22',
  border: '1px solid #30363D',
  borderRadius: 8,
  color: '#E6EDF3',
  fontSize: 13,
};
