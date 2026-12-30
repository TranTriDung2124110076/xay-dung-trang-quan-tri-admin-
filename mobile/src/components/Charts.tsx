import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Polyline,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { useAppColors } from '../theme';

function formatCompactMoney(val: number): string {
  const abs = Math.abs(val);
  if (abs >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${Math.round(val / 1_000)}k`;
  return String(Math.round(val));
}

function selectVisibleSeries<T extends { income: string; expense: string }>(
  series: T[],
  limit: number
): T[] {
  if (series.length <= limit) return series;

  let lastNonZeroIdx = -1;
  for (let i = series.length - 1; i >= 0; i--) {
    if (Number(series[i].income || 0) > 0 || Number(series[i].expense || 0) > 0) {
      lastNonZeroIdx = i;
      break;
    }
  }

  if (lastNonZeroIdx === -1) {
    return series.slice(0, limit);
  }

  const end = Math.min(series.length, Math.max(limit, lastNonZeroIdx + 2));
  const start = Math.max(0, end - limit);
  return series.slice(start, end);
}

/**
 * 1. Biểu đồ Donut cơ cấu thu/chi theo danh mục (có tổng ở tâm + thanh tỷ trọng sắc nét).
 */
export function CategoryPieChart({
  data,
  currencySymbol = '₫',
  centerLabel = 'Tổng',
}: {
  data: Array<{ name: string; total_amount: string; percentage: number; color: string }>;
  currencySymbol?: string;
  centerLabel?: string;
}) {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { width: screenWidth } = useWindowDimensions();

  if (!data || data.length === 0) {
    return (
      <View style={styles.emptyChart}>
        <Text style={{ color: colors.subtext, fontSize: 13 }}>
          Chưa có dữ liệu phát sinh trong kỳ này
        </Text>
      </View>
    );
  }

  const totalAmount = data.reduce((acc, item) => acc + Number(item.total_amount || 0), 0);
  const isNarrow = screenWidth < 430;
  const size = isNarrow ? 148 : 168;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2 - 4;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  return (
    <View style={[styles.pieContainer, isNarrow && { flexDirection: 'column', gap: 18 }]}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={colors.surfaceVariant}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <G transform={`rotate(-90 ${center} ${center})`}>
            {data.map((slice, index) => {
              const pct = Math.max(slice.percentage, 1) / 100;
              const segLen = Math.max(pct * circumference - 2, 2);
              const strokeDasharray = `${segLen} ${circumference}`;
              const strokeDashoffset = -accumulatedPercent * circumference;
              accumulatedPercent += pct;

              return (
                <Circle
                  key={index}
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={slice.color || colors.primary}
                  strokeWidth={strokeWidth}
                  strokeLinecap="butt"
                  fill="transparent"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                />
              );
            })}
          </G>
        </Svg>
        <View style={styles.donutCenter}>
          <Text style={[styles.donutCenterLabel, { color: colors.subtext }]}>{centerLabel}</Text>
          <Text style={[styles.donutCenterVal, { color: colors.text }]} numberOfLines={1}>
            {formatCompactMoney(totalAmount)} {currencySymbol}
          </Text>
        </View>
      </View>

      <View style={[styles.legendWrap, !isNarrow && { marginLeft: 20 }]}>
        {data.map((item, idx) => (
          <View key={idx} style={styles.legendItem}>
            <View style={styles.legendRow}>
              <View style={[styles.colorDot, { backgroundColor: item.color || colors.primary }]} />
              <Text style={[styles.legendName, { color: colors.text }]} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={[styles.legendAmount, { color: colors.text }]}>
                {Number(item.total_amount || 0).toLocaleString('vi-VN')} {currencySymbol}
              </Text>
              <Text style={[styles.legendPct, { color: colors.subtext }]}>
                {item.percentage}%
              </Text>
            </View>
            <View style={[styles.miniBarTrack, { backgroundColor: colors.surfaceVariant }]}>
              <View
                style={[
                  styles.miniBarFill,
                  {
                    width: `${Math.min(item.percentage, 100)}%`,
                    backgroundColor: item.color || colors.primary,
                  },
                ]}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * 2. Biểu đồ Cột so sánh Thu nhập và Chi tiêu (có lưới ngang, nhãn trục Y & bo tròn cột).
 */
export function IncomeExpenseBarChart({
  series,
}: {
  series: Array<{ label: string; income: string; expense: string }>;
}) {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { width: screenWidth } = useWindowDimensions();

  if (!series || series.length === 0) {
    return (
      <View style={styles.emptyChart}>
        <Text style={{ color: colors.subtext, fontSize: 13 }}>Chưa có dữ liệu so sánh</Text>
      </View>
    );
  }

  const displayItems = selectVisibleSeries(series, 7);
  const rawMaxBar = Math.max(
    0,
    ...displayItems.map((i) => Math.max(Number(i.income || 0), Number(i.expense || 0)))
  );
  const maxVal = rawMaxBar > 0 ? rawMaxBar : 1000000;

  const leftPad = 42;
  const chartWidth = Math.max(250, Math.min(screenWidth - 76, 520));
  const plotWidth = chartWidth - leftPad - 8;
  const chartHeight = 165;
  const plotHeight = chartHeight - 22;
  const groupWidth = plotWidth / displayItems.length;
  const barWidth = Math.min(14, Math.max(7, groupWidth * 0.24));

  const gridSteps = [0, 0.5, 1];

  return (
    <View style={styles.barWrap}>
      <Svg width={chartWidth} height={chartHeight}>
        {gridSteps.map((step, i) => {
          const y = 12 + (1 - step) * (plotHeight - 12);
          return (
            <G key={i}>
              <Line
                x1={leftPad}
                y1={y}
                x2={chartWidth - 4}
                y2={y}
                stroke={colors.border}
                strokeWidth={1}
                strokeDasharray={step === 0 ? undefined : '4,4'}
              />
              <SvgText
                x={leftPad - 6}
                y={y + 4}
                fill={colors.subtext}
                fontSize={10}
                textAnchor="end"
              >
                {formatCompactMoney(maxVal * step)}
              </SvgText>
            </G>
          );
        })}

        {displayItems.map((item, idx) => {
          const incH = (Number(item.income || 0) / maxVal) * (plotHeight - 14);
          const expH = (Number(item.expense || 0) / maxVal) * (plotHeight - 14);
          const groupCenter = leftPad + idx * groupWidth + groupWidth / 2;
          const xInc = groupCenter - barWidth - 2;
          const xExp = groupCenter + 2;

          return (
            <G key={idx}>
              <Rect
                x={xInc}
                y={plotHeight - Math.max(incH, 3)}
                width={barWidth}
                height={Math.max(incH, 3)}
                rx={4}
                fill={colors.income}
              />
              <Rect
                x={xExp}
                y={plotHeight - Math.max(expH, 3)}
                width={barWidth}
                height={Math.max(expH, 3)}
                rx={4}
                fill={colors.expense}
              />
              <SvgText
                x={groupCenter}
                y={chartHeight - 4}
                fill={colors.subtext}
                fontSize={10}
                textAnchor="middle"
              >
                {item.label}
              </SvgText>
            </G>
          );
        })}
      </Svg>

      <View style={styles.lineLegendRow}>
        <View style={styles.legendBadge}>
          <View style={[styles.colorDot, { backgroundColor: colors.income }]} />
          <Text style={[styles.legendBadgeText, { color: colors.subtext }]}>Thu nhập</Text>
        </View>
        <View style={styles.legendBadge}>
          <View style={[styles.colorDot, { backgroundColor: colors.expense }]} />
          <Text style={[styles.legendBadgeText, { color: colors.subtext }]}>Chi tiêu</Text>
        </View>
      </View>
    </View>
  );
}

/**
 * 3. Biểu đồ Đường & Miền (Area/Line Chart) thể hiện xu hướng biến động Thu - Chi.
 */
export function CashflowLineChart({
  series,
}: {
  series: Array<{ label: string; expense: string; income: string }>;
}) {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { width: screenWidth } = useWindowDimensions();

  if (!series || series.length < 2) {
    return (
      <View style={styles.emptyChart}>
        <Text style={{ color: colors.subtext, fontSize: 13 }}>Cần ít nhất 2 mốc thời gian để vẽ xu hướng</Text>
      </View>
    );
  }

  const displayItems = selectVisibleSeries(series, 10);
  const rawMaxLine = Math.max(
    0,
    ...displayItems.map((i) => Math.max(Number(i.expense || 0), Number(i.income || 0)))
  );
  const maxVal = rawMaxLine > 0 ? rawMaxLine : 1000000;

  const leftPad = 42;
  const width = Math.max(250, Math.min(screenWidth - 76, 520));
  const plotWidth = width - leftPad - 12;
  const height = 160;
  const plotHeight = height - 24;
  const stepX = plotWidth / Math.max(displayItems.length - 1, 1);

  const getY = (val: number) => 14 + (1 - val / maxVal) * (plotHeight - 16);

  const incCoords = displayItems.map((item, idx) => ({
    x: leftPad + idx * stepX,
    y: getY(Number(item.income || 0)),
    label: item.label,
  }));

  const expCoords = displayItems.map((item, idx) => ({
    x: leftPad + idx * stepX,
    y: getY(Number(item.expense || 0)),
    label: item.label,
  }));

  const toPolyline = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p) => `${p.x},${p.y}`).join(' ');

  const toAreaPath = (pts: Array<{ x: number; y: number }>) => {
    const first = pts[0];
    const last = pts[pts.length - 1];
    const linePart = pts.map((p) => `L ${p.x} ${p.y}`).join(' ');
    return `M ${first.x} ${plotHeight} L ${first.x} ${first.y} ${linePart} L ${last.x} ${plotHeight} Z`;
  };

  return (
    <View style={styles.barWrap}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="incArea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.income} stopOpacity="0.22" />
            <Stop offset="1" stopColor={colors.income} stopOpacity="0.01" />
          </LinearGradient>
          <LinearGradient id="expArea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.expense} stopOpacity="0.22" />
            <Stop offset="1" stopColor={colors.expense} stopOpacity="0.01" />
          </LinearGradient>
        </Defs>

        {[0, 0.5, 1].map((step, i) => {
          const y = 14 + (1 - step) * (plotHeight - 16);
          return (
            <G key={i}>
              <Line
                x1={leftPad}
                y1={y}
                x2={width - 8}
                y2={y}
                stroke={colors.border}
                strokeWidth={1}
                strokeDasharray={step === 0 ? undefined : '4,4'}
              />
              <SvgText x={leftPad - 6} y={y + 4} fill={colors.subtext} fontSize={10} textAnchor="end">
                {formatCompactMoney(maxVal * step)}
              </SvgText>
            </G>
          );
        })}

        <Path d={toAreaPath(incCoords)} fill="url(#incArea)" />
        <Path d={toAreaPath(expCoords)} fill="url(#expArea)" />
        <Polyline fill="none" stroke={colors.income} strokeWidth={2.5} points={toPolyline(incCoords)} />
        <Polyline fill="none" stroke={colors.expense} strokeWidth={2.5} points={toPolyline(expCoords)} />

        {incCoords.map((p, idx) => (
          <Circle key={`i-${idx}`} cx={p.x} cy={p.y} r={3.2} fill={colors.surface} stroke={colors.income} strokeWidth={2} />
        ))}
        {expCoords.map((p, idx) => (
          <Circle key={`e-${idx}`} cx={p.x} cy={p.y} r={3.2} fill={colors.surface} stroke={colors.expense} strokeWidth={2} />
        ))}

        {displayItems.map((item, idx) => {
          if (displayItems.length > 6 && idx % 2 !== 0 && idx !== displayItems.length - 1) return null;
          return (
            <SvgText
              key={`l-${idx}`}
              x={leftPad + idx * stepX}
              y={height - 4}
              fill={colors.subtext}
              fontSize={10}
              textAnchor="middle"
            >
              {item.label}
            </SvgText>
          );
        })}
      </Svg>

      <View style={styles.lineLegendRow}>
        <View style={styles.legendBadge}>
          <View style={[styles.colorDot, { backgroundColor: colors.income }]} />
          <Text style={[styles.legendBadgeText, { color: colors.subtext }]}>Xu hướng Thu nhập</Text>
        </View>
        <View style={styles.legendBadge}>
          <View style={[styles.colorDot, { backgroundColor: colors.expense }]} />
          <Text style={[styles.legendBadgeText, { color: colors.subtext }]}>Xu hướng Chi tiêu</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyChart: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  pieContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  donutCenterLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  donutCenterVal: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  legendWrap: {
    flex: 1,
    width: '100%',
    gap: 10,
  },
  legendItem: {
    gap: 4,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 8,
  },
  legendName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  legendAmount: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 8,
    fontVariant: ['tabular-nums'],
  },
  legendPct: {
    fontSize: 11,
    fontWeight: '700',
    width: 42,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  miniBarTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  miniBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  barWrap: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  lineLegendRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 10,
  },
  legendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
