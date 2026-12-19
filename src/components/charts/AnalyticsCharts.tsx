import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const CHART_COLORS = ['#168C72', '#12372A', '#F4B942', '#236B8E', '#A8BBA8', '#C73D3D'];

const tooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  borderColor: 'hsl(var(--border))',
  borderRadius: '12px',
  fontSize: '12px',
  boxShadow: '0 10px 25px -5px rgba(16, 28, 36, 0.14)',
};

export function TrendAreaChart({
  title,
  description,
  data,
  dataKeyA,
  labelA,
  dataKeyB,
  labelB,
}: {
  title: string;
  description?: string;
  data: Array<Record<string, string | number>>;
  dataKeyA: string;
  labelA: string;
  dataKeyB?: string;
  labelB?: string;
}) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="h-[260px] pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="lyraEmeraldFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#168C72" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#168C72" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="lyraAmberFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F4B942" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#F4B942" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            />
            <Tooltip contentStyle={tooltipStyle} />
            <Area
              type="monotone"
              dataKey={dataKeyA}
              name={labelA}
              stroke="#168C72"
              strokeWidth={2.25}
              fill="url(#lyraEmeraldFill)"
            />
            {dataKeyB && labelB && (
              <Area
                type="monotone"
                dataKey={dataKeyB}
                name={labelB}
                stroke="#F4B942"
                strokeWidth={2.25}
                fill="url(#lyraAmberFill)"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function CategoryBarChart({
  title,
  description,
  data,
  dataKey = 'value',
  barLabel = 'Units',
  onSelectBar,
}: {
  title: string;
  description?: string;
  data: Array<{ name: string; value: number }>;
  dataKey?: string;
  barLabel?: string;
  onSelectBar?: (entry: { name: string; value: number }) => void;
}) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="h-[260px] pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'hsl(var(--muted) / 0.4)' }} />
            <Bar
              dataKey={dataKey}
              name={barLabel}
              radius={[8, 8, 0, 0]}
              className={onSelectBar ? 'cursor-pointer' : undefined}
              onClick={(entry) => {
                if (onSelectBar && entry) {
                  onSelectBar({ name: String(entry.name || ''), value: Number(entry.value || 0) });
                }
              }}
            >
              {data.map((_, index) => (
                <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function StatusDonutChart({
  title,
  description,
  data,
}: {
  title: string;
  description?: string;
  data: Array<{ name: string; value: number }>;
}) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-col justify-between pt-2">
        <div className="h-[210px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={54}
                outerRadius={84}
                paddingAngle={3}
              >
                {data.map((_, index) => (
                  <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          {data.map((entry, idx) => (
            <span key={entry.name} className="inline-flex items-center gap-1.5 tabular-nums">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
              />
              {entry.name} ({entry.value})
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
