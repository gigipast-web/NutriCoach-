import React, { useState, useMemo, useId, useEffect } from 'react';
import {
  Scale,
  Flame,
  TrendingDown,
  TrendingUp,
  Minus,
  Plus,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import { MealEntry, TabType, UserProfile, WeightEntry } from '../types.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { getDashboardChartsUi } from '../i18n/dashboardChartsI18n.ts';

interface WeightChartCardProps {
  user: UserProfile;
  weightHistory: WeightEntry[];
  isDarkMode: boolean;
  onOpenWeighIn: () => void;
  onNavigate?: (tab: TabType) => void;
}

interface CalorieChartCardProps {
  meals: MealEntry[];
  targetCalories: number;
  isDarkMode: boolean;
  onOpenAddMeal: () => void;
  onNavigate?: (tab: TabType) => void;
}

interface DashboardChartsProps {
  user: UserProfile;
  targetCalories: number;
  meals: MealEntry[];
  weightHistory: WeightEntry[];
  isDarkMode: boolean;
  onOpenWeighIn: () => void;
  onOpenAddMeal: () => void;
  onNavigate: (tab: TabType) => void;
}

const getOffsetDateKey = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const parseIsoDay = (dateKey: string): Date => {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (y && m && d) return new Date(y, m - 1, d);
  return new Date(dateKey);
};

const buildSmoothPath = (pts: { x: number; y: number }[]): string => {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  if (pts.length === 2) {
    return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
  }

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? 0 : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
};

export const WeightEvolutionChartCard: React.FC<WeightChartCardProps> = ({
  user,
  weightHistory,
  isDarkMode,
  onOpenWeighIn,
  onNavigate,
}) => {
  const { language, locale } = useLanguage();
  const c = getDashboardChartsUi(language);
  const uid = useId().replace(/:/g, '');
  const [range, setRange] = useState<'all' | '30d'>('all');

  const sortedAll = useMemo(() => {
    return [...weightHistory].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [weightHistory]);

  const filteredEntries = useMemo(() => {
    if (range === 'all') return sortedAll;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);
    const recent = sortedAll.filter((e) => new Date(e.date).getTime() >= cutoff.getTime());
    return recent.length > 0 ? recent : sortedAll;
  }, [sortedAll, range]);

  const [selectedIndex, setSelectedIndex] = useState<number>(() =>
    Math.max(0, filteredEntries.length - 1)
  );

  useEffect(() => {
    setSelectedIndex(Math.max(0, filteredEntries.length - 1));
  }, [filteredEntries.length, range]);

  const safeIndex = Math.min(selectedIndex, Math.max(0, filteredEntries.length - 1));
  const selectedEntry = filteredEntries[safeIndex] || null;

  const targetWeight = user.targetWeightKg || 60;
  const startWeight = sortedAll[0]?.weightKg ?? user.startWeightKg ?? user.currentWeightKg ?? 70;
  const currentWeight =
    sortedAll[sortedAll.length - 1]?.weightKg ?? user.currentWeightKg ?? startWeight;
  const weightDelta = Number((currentWeight - startWeight).toFixed(1));

  // SVG dimensions
  const svgW = 460;
  const svgH = 205;
  const padL = 44;
  const padR = 18;
  const padT = 24;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const { minVal, maxVal, yTicks, points, targetY, linePath, areaPath } = useMemo(() => {
    if (filteredEntries.length === 0) {
      return {
        minVal: 55,
        maxVal: 75,
        yTicks: [60, 65, 70],
        points: [],
        targetY: padT + plotH / 2,
        linePath: '',
        areaPath: '',
      };
    }

    const allVals = filteredEntries.map((e) => e.weightKg).concat(targetWeight);
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const span = Math.max(2, rawMax - rawMin);
    const padVal = Math.max(1, Math.round(span * 0.22 * 10) / 10);
    const minDomain = Math.floor((rawMin - padVal) * 2) / 2;
    const maxDomain = Math.ceil((rawMax + padVal) * 2) / 2;
    const domainSpan = Math.max(1, maxDomain - minDomain);

    const toY = (val: number) =>
      padT + ((maxDomain - val) / domainSpan) * plotH;

    const pts = filteredEntries.map((entry, idx) => {
      const x =
        filteredEntries.length === 1
          ? padL + plotW / 2
          : padL + (idx / (filteredEntries.length - 1)) * plotW;
      return {
        x,
        y: toY(entry.weightKg),
        entry,
        idx,
      };
    });

    const tickCount = 4;
    const ticks: number[] = [];
    for (let i = 0; i <= tickCount - 1; i++) {
      const v = minDomain + (i / (tickCount - 1)) * domainSpan;
      ticks.push(Math.round(v * 10) / 10);
    }

    const line = buildSmoothPath(pts);
    const baselineY = padT + plotH;
    const area =
      pts.length >= 2
        ? `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${baselineY} L ${pts[0].x.toFixed(1)} ${baselineY} Z`
        : '';

    return {
      minVal: minDomain,
      maxVal: maxDomain,
      yTicks: ticks,
      points: pts,
      targetY: toY(targetWeight),
      linePath: line,
      areaPath: area,
    };
  }, [filteredEntries, targetWeight, plotW, plotH]);

  const formatKg = (val: number) =>
    val.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const formatShortDate = (dateStr: string) => {
    const d = parseIsoDay(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  };

  const labelStep = points.length > 7 ? Math.ceil(points.length / 6) : 1;

  const isLosingGoal = user.goal !== 'prendre';
  const isPositiveProgress = isLosingGoal ? weightDelta <= 0 : weightDelta >= 0;

  return (
    <div
      id="dashboard-weight-chart-card"
      className={`rounded-[26px] border p-5 flex flex-col justify-between transition-colors ${
        isDarkMode
          ? 'bg-slate-900 border-slate-800 text-white'
          : 'bg-white border-[#E2ECE2] text-[#163321]'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#1F6F43] dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-black tracking-tight text-black dark:text-white truncate">
              {c.weightChartTitle}
            </h3>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              {c.weightGoalPrefix}{' '}
              <strong className="font-black text-[#1F6F43] dark:text-emerald-400">
                {formatKg(targetWeight)} kg
              </strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {sortedAll.length > 1 && (
            <div
              className={`inline-flex p-0.5 rounded-xl border text-xs font-bold ${
                isDarkMode
                  ? 'bg-slate-800 border-slate-700'
                  : 'bg-[#F4F8F4] border-[#DCE8DC]'
              }`}
            >
              <button
                type="button"
                onClick={() => setRange('30d')}
                className={`px-2.5 py-1.5 min-h-[34px] rounded-lg transition-colors cursor-pointer ${
                  range === '30d'
                    ? 'bg-white dark:bg-slate-700 text-[#1F6F43] dark:text-emerald-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {c.weightRange30d}
              </button>
              <button
                type="button"
                onClick={() => setRange('all')}
                className={`px-2.5 py-1.5 min-h-[34px] rounded-lg transition-colors cursor-pointer ${
                  range === 'all'
                    ? 'bg-white dark:bg-slate-700 text-[#1F6F43] dark:text-emerald-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {c.weightRangeAll}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenWeighIn}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EAF3EA] hover:bg-[#D8EBD8] dark:bg-emerald-950/80 dark:hover:bg-emerald-900 text-[#1F6F43] dark:text-emerald-300 text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
          >
            {c.weightLogBtn}
          </button>
        </div>
      </div>

      {/* KPI Strip (hairline divided, no nested shadow boxes) */}
      <div
        className={`mt-4 grid grid-cols-3 divide-x border-y py-2.5 ${
          isDarkMode
            ? 'border-slate-800 divide-slate-800'
            : 'border-[#EDF3ED] divide-[#EDF3ED]'
        }`}
      >
        <div className="pr-2">
          <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {c.weightStart}
          </span>
          <span className="text-sm sm:text-base font-black tabular-nums text-black dark:text-white">
            {formatKg(startWeight)} kg
          </span>
        </div>

        <div className="px-3">
          <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {c.weightCurrent}
          </span>
          <span className="text-sm sm:text-base font-black tabular-nums text-[#1F6F43] dark:text-emerald-400">
            {formatKg(currentWeight)} kg
          </span>
        </div>

        <div className="pl-3">
          <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {c.weightChange}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-sm sm:text-base font-black tabular-nums ${
              weightDelta === 0
                ? 'text-slate-600 dark:text-slate-300'
                : isPositiveProgress
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {weightDelta < 0 ? (
              <TrendingDown className="w-3.5 h-3.5 shrink-0" />
            ) : weightDelta > 0 ? (
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Minus className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {weightDelta > 0 ? `+${formatKg(weightDelta)}` : formatKg(weightDelta)} kg
            </span>
          </span>
        </div>
      </div>

      {/* Main Chart Body or Empty State */}
      {filteredEntries.length === 0 ? (
        <div className="py-10 px-4 text-center flex flex-col items-center justify-center gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-[#1F6F43] dark:text-emerald-400 flex items-center justify-center">
            <Scale className="w-6 h-6" />
          </div>
          <p className="text-sm font-black text-black dark:text-white">{c.weightEmptyTitle}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs">
            {c.weightEmptyDesc}
          </p>
          <button
            type="button"
            onClick={onOpenWeighIn}
            className="mt-1 min-h-[40px] px-4 py-2 rounded-xl bg-[#1F6F43] hover:bg-[#185835] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{c.weightEmptyCta}</span>
          </button>
        </div>
      ) : (
        <>
          {/* SVG Line/Area Chart (always LTR time axis) */}
          <div className="mt-3 w-full select-none" dir="ltr">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label={c.weightChartTitle}
            >
              <defs>
                <linearGradient id={`wLine-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#0D9488" />
                </linearGradient>
                <linearGradient id={`wArea-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={isDarkMode ? '0.32' : '0.24'} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines */}
              {yTicks.map((tick) => {
                const y =
                  padT + ((maxVal - tick) / Math.max(1, maxVal - minVal)) * plotH;
                return (
                  <g key={`wy-${tick}`}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke={isDarkMode ? '#1E293B' : '#EAF1EA'}
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      fill={isDarkMode ? '#94A3B8' : '#64748B'}
                      fontSize="10"
                      fontWeight="700"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {tick.toFixed(tick % 1 === 0 ? 0 : 1)}
                    </text>
                  </g>
                );
              })}

              {/* Target Weight Dashed Reference Line */}
              <g>
                <line
                  x1={padL}
                  y1={targetY}
                  x2={svgW - padR}
                  y2={targetY}
                  stroke="#059669"
                  strokeDasharray="5 4"
                  strokeWidth="1.5"
                  strokeOpacity="0.85"
                />
                <rect
                  x={svgW - padR - 66}
                  y={Math.max(4, targetY - 15)}
                  width="66"
                  height="15"
                  rx="4"
                  fill={isDarkMode ? '#064E3B' : '#ECFDF5'}
                  stroke="#10B981"
                  strokeWidth="0.9"
                />
                <text
                  x={svgW - padR - 33}
                  y={Math.max(14, targetY - 5)}
                  textAnchor="middle"
                  fill={isDarkMode ? '#6EE7B7' : '#047857'}
                  fontSize="9"
                  fontWeight="800"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {c.weightTargetMarker} {targetWeight}
                </text>
              </g>

              {/* Area + Line */}
              {areaPath && <path d={areaPath} fill={`url(#wArea-${uid})`} />}
              {points.length >= 2 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke={`url(#wLine-${uid})`}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Data Points + Hit Targets */}
              {points.map((pt) => {
                const isSelected = pt.idx === safeIndex;
                const showXLabel =
                  pt.idx === 0 ||
                  pt.idx === points.length - 1 ||
                  pt.idx % labelStep === 0;

                return (
                  <g
                    key={pt.entry.id}
                    className="cursor-pointer outline-none"
                    tabIndex={0}
                    role="button"
                    aria-label={`${formatShortDate(pt.entry.date)}: ${formatKg(pt.entry.weightKg)} kg`}
                    onMouseEnter={() => setSelectedIndex(pt.idx)}
                    onFocus={() => setSelectedIndex(pt.idx)}
                    onClick={() => setSelectedIndex(pt.idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedIndex(pt.idx);
                      }
                    }}
                  >
                    {isSelected && (
                      <line
                        x1={pt.x}
                        y1={padT}
                        x2={pt.x}
                        y2={padT + plotH}
                        stroke="#10B981"
                        strokeOpacity="0.35"
                        strokeDasharray="3 3"
                        strokeWidth="1.2"
                      />
                    )}

                    {/* Generous touch target */}
                    <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />

                    {/* Visible Point */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? '6' : '4'}
                      fill={isSelected ? '#10B981' : isDarkMode ? '#0F172A' : '#FFFFFF'}
                      stroke="#10B981"
                      strokeWidth={isSelected ? '2.5' : '2.2'}
                    />

                    {/* Point Weight Value (show on selected or concise when few points) */}
                    {(isSelected || points.length <= 6) && (
                      <text
                        x={pt.x}
                        y={Math.max(12, pt.y - 10)}
                        textAnchor="middle"
                        fill={
                          isSelected
                            ? isDarkMode
                              ? '#6EE7B7'
                              : '#047857'
                            : isDarkMode
                              ? '#CBD5E1'
                              : '#334155'
                        }
                        fontSize={isSelected ? '10.5' : '9.5'}
                        fontWeight="800"
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {pt.entry.weightKg}
                      </text>
                    )}

                    {/* X Axis Date */}
                    {showXLabel && (
                      <text
                        x={pt.x}
                        y={svgH - 8}
                        textAnchor="middle"
                        fill={
                          isSelected
                            ? isDarkMode
                              ? '#6EE7B7'
                              : '#047857'
                            : isDarkMode
                              ? '#94A3B8'
                              : '#64748B'
                        }
                        fontSize="9.5"
                        fontWeight={isSelected ? '800' : '600'}
                      >
                        {formatShortDate(pt.entry.date)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Point Readout Strip */}
          {selectedEntry && (
            <div
              className={`mt-2 px-3 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
                isDarkMode
                  ? 'bg-slate-800/60 border-slate-700/80 text-slate-200'
                  : 'bg-[#F6FAF6] border-[#E2ECE2] text-[#163321]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Calendar className="w-3.5 h-3.5 text-[#1F6F43] dark:text-emerald-400 shrink-0" />
                <span className="font-bold truncate">
                  {parseIsoDay(selectedEntry.date).toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                {selectedEntry.waistCm && (
                  <span className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                    • {c.weightWaistLabel}: {selectedEntry.waistCm} cm
                  </span>
                )}
              </div>
              <span className="font-black tabular-nums text-[#1F6F43] dark:text-emerald-400">
                {formatKg(selectedEntry.weightKg)} kg
              </span>
            </div>
          )}

          {filteredEntries.length === 1 && (
            <p className="mt-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {c.weightSinglePointHint}
            </p>
          )}
        </>
      )}

      {/* Footer link */}
      {onNavigate && (
        <div className="mt-3 pt-2.5 border-t border-[#EDF3ED] dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {c.caloriesTapHint}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="font-black text-[#1F6F43] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0 ml-2"
          >
            <span>{c.weightHistoryLink}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export const DailyCalorieIntakeChartCard: React.FC<CalorieChartCardProps> = ({
  meals,
  targetCalories,
  isDarkMode,
  onOpenAddMeal,
  onNavigate,
}) => {
  const { language, locale } = useLanguage();
  const c = getDashboardChartsUi(language);
  const uid = useId().replace(/:/g, '');
  const [daysCount, setDaysCount] = useState<7 | 14>(7);

  const safeTarget = Math.max(800, targetCalories || 1800);

  const dailyBuckets = useMemo(() => {
    const mealMap = new Map<string, { calories: number; count: number }>();
    for (const meal of meals) {
      if (!meal.timestamp) continue;
      const dayKey = meal.timestamp.slice(0, 10);
      const prev = mealMap.get(dayKey) || { calories: 0, count: 0 };
      mealMap.set(dayKey, {
        calories: prev.calories + (meal.calories || 0),
        count: prev.count + 1,
      });
    }

    const list: {
      dateKey: string;
      calories: number;
      mealCount: number;
      isToday: boolean;
      isOver: boolean;
    }[] = [];

    for (let offset = daysCount - 1; offset >= 0; offset--) {
      const dateKey = getOffsetDateKey(offset);
      const data = mealMap.get(dateKey) || { calories: 0, count: 0 };
      list.push({
        dateKey,
        calories: Math.round(data.calories),
        mealCount: data.count,
        isToday: offset === 0,
        isOver: data.calories > safeTarget * 1.05,
      });
    }
    return list;
  }, [meals, daysCount, safeTarget]);

  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(daysCount - 1);

  useEffect(() => {
    setSelectedDayIdx(dailyBuckets.length - 1);
  }, [daysCount, dailyBuckets.length]);

  const safeIdx = Math.min(selectedDayIdx, Math.max(0, dailyBuckets.length - 1));
  const selectedDay = dailyBuckets[safeIdx];

  const loggedDays = dailyBuckets.filter((d) => d.calories > 0);
  const hasAnyMealsInPeriod = loggedDays.length > 0;
  const avgCalories = hasAnyMealsInPeriod
    ? Math.round(loggedDays.reduce((s, d) => s + d.calories, 0) / loggedDays.length)
    : 0;
  const todayCalories = dailyBuckets[dailyBuckets.length - 1]?.calories || 0;
  const onTargetDays = loggedDays.filter((d) => !d.isOver).length;

  // SVG Layout
  const svgW = 460;
  const svgH = 205;
  const padL = 44;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const maxKcal = useMemo(() => {
    const highestBar = Math.max(0, ...dailyBuckets.map((d) => d.calories));
    const ceilVal = Math.max(safeTarget * 1.18, highestBar * 1.12);
    return Math.ceil(ceilVal / 250) * 250;
  }, [dailyBuckets, safeTarget]);

  const yTicks = useMemo(() => {
    return [0, Math.round(maxKcal * 0.5), maxKcal];
  }, [maxKcal]);

  const targetY = padT + ((maxKcal - safeTarget) / Math.max(1, maxKcal)) * plotH;
  const colW = plotW / dailyBuckets.length;
  const barW = Math.min(34, Math.max(12, colW * 0.56));

  const formatShortWeekday = (dateKey: string, isToday: boolean) => {
    if (isToday && daysCount === 7) return c.todayShort;
    const d = parseIsoDay(dateKey);
    if (daysCount === 7) {
      return d.toLocaleDateString(locale, { weekday: 'short' }).replace('.', '');
    }
    return d.toLocaleDateString(locale, { day: 'numeric', month: 'numeric' });
  };

  const formatFullDate = (dateKey: string) => {
    const d = parseIsoDay(dateKey);
    return d.toLocaleDateString(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  return (
    <div
      id="dashboard-calories-chart-card"
      className={`rounded-[26px] border p-5 flex flex-col justify-between transition-colors ${
        isDarkMode
          ? 'bg-slate-900 border-slate-800 text-white'
          : 'bg-white border-[#E2ECE2] text-[#163321]'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-black tracking-tight text-black dark:text-white truncate">
              {c.caloriesChartTitle}
            </h3>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              {c.caloriesTargetPrefix}{' '}
              <strong className="font-black text-amber-700 dark:text-amber-300">
                {safeTarget.toLocaleString(locale)} kcal
              </strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`inline-flex p-0.5 rounded-xl border text-xs font-bold ${
              isDarkMode
                ? 'bg-slate-800 border-slate-700'
                : 'bg-[#FBF7EE] border-amber-200/80'
            }`}
          >
            <button
              type="button"
              onClick={() => setDaysCount(7)}
              className={`px-2.5 py-1.5 min-h-[34px] rounded-lg transition-colors cursor-pointer ${
                daysCount === 7
                  ? 'bg-white dark:bg-slate-700 text-amber-800 dark:text-amber-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {c.caloriesPeriod7d}
            </button>
            <button
              type="button"
              onClick={() => setDaysCount(14)}
              className={`px-2.5 py-1.5 min-h-[34px] rounded-lg transition-colors cursor-pointer ${
                daysCount === 14
                  ? 'bg-white dark:bg-slate-700 text-amber-800 dark:text-amber-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {c.caloriesPeriod14d}
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAddMeal}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200/80 dark:bg-amber-950/80 dark:hover:bg-amber-900 text-amber-900 dark:text-amber-200 text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
          >
            {c.caloriesLogBtn}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div
        className={`mt-4 grid grid-cols-3 divide-x border-y py-2.5 ${
          isDarkMode
            ? 'border-slate-800 divide-slate-800'
            : 'border-[#EDF3ED] divide-[#EDF3ED]'
        }`}
      >
        <div className="pr-2">
          <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {c.caloriesDailyAvg}
          </span>
          <span className="text-sm sm:text-base font-black tabular-nums text-black dark:text-white">
            {avgCalories.toLocaleString(locale)} kcal
          </span>
        </div>

        <div className="px-3">
          <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {c.caloriesToday}
          </span>
          <span className="text-sm sm:text-base font-black tabular-nums text-amber-700 dark:text-amber-300">
            {todayCalories.toLocaleString(locale)} kcal
          </span>
        </div>

        <div className="pl-3">
          <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {c.caloriesOnTarget}
          </span>
          <span className="text-sm sm:text-base font-black tabular-nums text-emerald-700 dark:text-emerald-400">
            {onTargetDays} / {daysCount}
          </span>
        </div>
      </div>

      {/* Bar Chart or Empty State */}
      {!hasAnyMealsInPeriod ? (
        <div className="py-10 px-4 text-center flex flex-col items-center justify-center gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300 flex items-center justify-center">
            <Flame className="w-6 h-6" />
          </div>
          <p className="text-sm font-black text-black dark:text-white">{c.caloriesEmptyTitle}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs">
            {c.caloriesEmptyDesc}
          </p>
          <button
            type="button"
            onClick={onOpenAddMeal}
            className="mt-1 min-h-[40px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{c.caloriesEmptyCta}</span>
          </button>
        </div>
      ) : (
        <>
          <div className="mt-3 w-full select-none" dir="ltr">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label={c.caloriesChartTitle}
            >
              <defs>
                <linearGradient id={`calOk-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#0F766E" />
                </linearGradient>
                <linearGradient id={`calOver-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#DC2626" />
                </linearGradient>
              </defs>

              {/* Y Gridlines */}
              {yTicks.map((tick) => {
                const y = padT + ((maxKcal - tick) / Math.max(1, maxKcal)) * plotH;
                return (
                  <g key={`cy-${tick}`}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke={isDarkMode ? '#1E293B' : '#EAF1EA'}
                      strokeDasharray={tick === 0 ? undefined : '3 3'}
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 7}
                      y={y + 3.5}
                      textAnchor="end"
                      fill={isDarkMode ? '#94A3B8' : '#64748B'}
                      fontSize="9.5"
                      fontWeight="700"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {tick >= 1000 ? `${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)}k` : tick}
                    </text>
                  </g>
                );
              })}

              {/* Bars */}
              {dailyBuckets.map((bucket, idx) => {
                const cx = padL + colW * idx + colW / 2;
                const barX = cx - barW / 2;
                const rawH = (bucket.calories / Math.max(1, maxKcal)) * plotH;
                const barH = bucket.calories > 0 ? Math.max(6, rawH) : 0;
                const barY = padT + plotH - barH;
                const isSelected = idx === safeIdx;
                const showXLabel = daysCount === 7 || idx % 2 === 0 || idx === dailyBuckets.length - 1;

                return (
                  <g
                    key={bucket.dateKey}
                    className="cursor-pointer outline-none"
                    tabIndex={0}
                    role="button"
                    aria-label={`${formatFullDate(bucket.dateKey)}: ${bucket.calories} kcal`}
                    onMouseEnter={() => setSelectedDayIdx(idx)}
                    onFocus={() => setSelectedDayIdx(idx)}
                    onClick={() => setSelectedDayIdx(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedDayIdx(idx);
                      }
                    }}
                  >
                    {/* Full-column touch/click hit area */}
                    <rect
                      x={padL + colW * idx}
                      y={padT}
                      width={colW}
                      height={plotH + padB}
                      fill="transparent"
                    />

                    {/* Subtle column highlight when selected */}
                    {isSelected && (
                      <rect
                        x={barX - 4}
                        y={padT}
                        width={barW + 8}
                        height={plotH}
                        rx="6"
                        fill={isDarkMode ? '#1E293B' : '#F1F5F9'}
                        fillOpacity="0.65"
                      />
                    )}

                    {/* Empty placeholder slot if no meals */}
                    {bucket.calories === 0 ? (
                      <rect
                        x={barX}
                        y={padT + plotH - 8}
                        width={barW}
                        height="8"
                        rx="3"
                        fill="none"
                        stroke={isDarkMode ? '#475569' : '#CBD5E1'}
                        strokeDasharray="2 2"
                        strokeWidth="1.2"
                      />
                    ) : (
                      <>
                        <rect
                          x={barX}
                          y={barY}
                          width={barW}
                          height={barH}
                          rx="5"
                          fill={bucket.isOver ? `url(#calOver-${uid})` : `url(#calOk-${uid})`}
                          opacity={isSelected ? 1 : 0.84}
                          stroke={isSelected ? (isDarkMode ? '#F8FAFC' : '#0F172A') : 'none'}
                          strokeWidth={isSelected ? '1.5' : '0'}
                        />
                        {/* Non-color-only indicator for over-target bars */}
                        {bucket.isOver && (
                          <text
                            x={cx}
                            y={Math.max(11, barY - 4)}
                            textAnchor="middle"
                            fill={isDarkMode ? '#FCA5A5' : '#B91C1C'}
                            fontSize="9"
                            fontWeight="900"
                          >
                            +
                          </text>
                        )}
                      </>
                    )}

                    {/* Value on top in 7d mode or when selected */}
                    {bucket.calories > 0 && (daysCount === 7 || isSelected) && !bucket.isOver && (
                      <text
                        x={cx}
                        y={Math.max(11, barY - 5)}
                        textAnchor="middle"
                        fill={
                          isSelected
                            ? isDarkMode
                              ? '#FDE68A'
                              : '#0F172A'
                            : isDarkMode
                              ? '#94A3B8'
                              : '#475569'
                        }
                        fontSize="9"
                        fontWeight="800"
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {bucket.calories}
                      </text>
                    )}

                    {/* X Axis Day Label */}
                    {showXLabel && (
                      <text
                        x={cx}
                        y={svgH - 8}
                        textAnchor="middle"
                        fill={
                          isSelected
                            ? isDarkMode
                              ? '#FDE68A'
                              : '#B45309'
                            : isDarkMode
                              ? '#94A3B8'
                              : '#64748B'
                        }
                        fontSize="9.5"
                        fontWeight={isSelected || bucket.isToday ? '800' : '600'}
                      >
                        {formatShortWeekday(bucket.dateKey, bucket.isToday)}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Daily Calorie Target Dashed Line */}
              <g pointerEvents="none">
                <line
                  x1={padL}
                  y1={targetY}
                  x2={svgW - padR}
                  y2={targetY}
                  stroke="#D97706"
                  strokeDasharray="5 4"
                  strokeWidth="1.6"
                />
                <rect
                  x={svgW - padR - 64}
                  y={Math.max(4, targetY - 15)}
                  width="64"
                  height="15"
                  rx="4"
                  fill={isDarkMode ? '#451A03' : '#FFFBEB'}
                  stroke="#D97706"
                  strokeWidth="0.9"
                />
                <text
                  x={svgW - padR - 32}
                  y={Math.max(14, targetY - 5)}
                  textAnchor="middle"
                  fill={isDarkMode ? '#FDE68A' : '#B45309'}
                  fontSize="8.8"
                  fontWeight="800"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {c.caloriesGoalMarker} {safeTarget}
                </text>
              </g>
            </svg>
          </div>

          {/* Selected Day Detail Readout Strip */}
          {selectedDay && (
            <div
              className={`mt-2 px-3 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
                isDarkMode
                  ? 'bg-slate-800/60 border-slate-700/80 text-slate-200'
                  : 'bg-[#FFFBF2] border-amber-200/70 text-[#163321]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {selectedDay.calories === 0 ? (
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                ) : selectedDay.isOver ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                <span className="font-bold truncate">{formatFullDate(selectedDay.dateKey)}</span>
                <span className="text-[11px] text-slate-600 dark:text-slate-300">
                  •{' '}
                  {selectedDay.mealCount > 0
                    ? `${selectedDay.mealCount} ${
                        selectedDay.mealCount === 1
                          ? c.caloriesMealSingular
                          : c.caloriesMealsWord
                      }`
                    : c.caloriesNoDataDay}
                </span>
              </div>

              <div className="flex items-center gap-2 tabular-nums font-black">
                <span
                  className={
                    selectedDay.isOver
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }
                >
                  {selectedDay.calories.toLocaleString(locale)} kcal
                </span>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  ({selectedDay.calories - safeTarget >= 0 ? '+' : ''}
                  {(selectedDay.calories - safeTarget).toLocaleString(locale)})
                </span>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block shrink-0" />
              <span>{c.caloriesLegendUnder}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block shrink-0" />
              <span>{c.caloriesLegendOver}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 border-t-2 border-dashed border-amber-600 inline-block shrink-0" />
              <span>{c.caloriesLegendGoal}</span>
            </span>
          </div>
        </>
      )}

      {/* Footer link */}
      {onNavigate && (
        <div className="mt-3 pt-2.5 border-t border-[#EDF3ED] dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {c.caloriesTapHint}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('journal')}
            className="font-black text-amber-700 dark:text-amber-300 hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0 ml-2"
          >
            <span>{c.caloriesJournalLink}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export const DashboardCharts: React.FC<DashboardChartsProps> = ({
  user,
  targetCalories,
  meals,
  weightHistory,
  isDarkMode,
  onOpenWeighIn,
  onOpenAddMeal,
  onNavigate,
}) => {
  const { language } = useLanguage();
  const c = getDashboardChartsUi(language);

  return (
    <section
      id="dashboard-visual-analytics"
      aria-labelledby="dashboard-analytics-heading"
      className="space-y-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 px-0.5">
        <div>
          <h2
            id="dashboard-analytics-heading"
            className="text-lg sm:text-xl font-black tracking-tight text-black dark:text-white"
          >
            {c.sectionTitle}
          </h2>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {c.sectionSubtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <WeightEvolutionChartCard
          user={user}
          weightHistory={weightHistory}
          isDarkMode={isDarkMode}
          onOpenWeighIn={onOpenWeighIn}
          onNavigate={onNavigate}
        />

        <DailyCalorieIntakeChartCard
          meals={meals}
          targetCalories={targetCalories}
          isDarkMode={isDarkMode}
          onOpenAddMeal={onOpenAddMeal}
          onNavigate={onNavigate}
        />
      </div>
    </section>
  );
};
