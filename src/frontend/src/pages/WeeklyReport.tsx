import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { MoodEntry, StressHistoryEntry } from "@/hooks/useAppData";
import {
  BarChart2,
  FileText,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import React, { useMemo } from "react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface WeeklyReportProps {
  moodHistory: MoodEntry[];
  stressHistory: StressHistoryEntry[];
  isLoading: boolean;
}

function getWeekDates(): string[] {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split("T")[0];
  });
}

function generateAIReport(
  avgStress: number | null,
  avgMood: number | null,
  daysLogged: number,
  trend: string,
): string {
  if (daysLogged === 0) {
    return "No data has been logged this week yet. Start tracking your mood and completing stress checks to receive your personalized weekly report. Regular tracking helps identify patterns and enables more targeted wellness recommendations.";
  }

  const stressLevel =
    avgStress === null
      ? "unknown"
      : avgStress <= 30
        ? "low"
        : avgStress <= 60
          ? "moderate"
          : avgStress <= 80
            ? "high"
            : "critical";
  const moodLevel =
    avgMood === null
      ? "unknown"
      : avgMood >= 4
        ? "positive"
        : avgMood >= 3
          ? "neutral"
          : "low";

  if (stressLevel === "low" && moodLevel === "positive") {
    return `Excellent week! Your average stress score of ${avgStress?.toFixed(0)} indicates healthy stress management, and your mood has been consistently positive at ${avgMood?.toFixed(1)}/5. Your wellbeing practices appear to be working well. Continue your current routines — they're clearly making a positive impact. Consider using this period of strength to establish or deepen wellness habits that will sustain you during more challenging times.`;
  }

  if (stressLevel === "critical" || stressLevel === "high") {
    return `This has been a challenging week. Your average stress score of ${avgStress?.toFixed(0)} suggests you've been under significant pressure${moodLevel === "low" ? `, reflected in your mood average of ${avgMood?.toFixed(1)}/5` : ""}. It's important to acknowledge the difficulty you've been experiencing. Please consider reaching out to a mental health professional, and prioritize rest, gentle movement, and social connection this week. You don't have to navigate this alone — support is available.`;
  }

  if (stressLevel === "moderate" && moodLevel === "positive") {
    return `A balanced week overall. While your stress level averaged ${avgStress?.toFixed(0)}/100, your mood has remained ${moodLevel} at ${avgMood?.toFixed(1)}/5, suggesting good emotional resilience. You're managing moderate pressure without it significantly impacting your mood — that's a real strength. Focus on maintaining your current coping strategies and consider adding one new wellness practice this week.`;
  }

  if (trend === "improving") {
    return `Encouraging progress this week! Your stress trends are moving in a positive direction, ${avgStress !== null ? `averaging ${avgStress.toFixed(0)}/100` : ""}${avgMood !== null ? ` with a mood score of ${avgMood.toFixed(1)}/5` : ""}. Keep up the great work — whatever you've been doing is working. Reflect on what specific habits or changes have contributed to this improvement so you can reinforce them.`;
  }

  return `Your week shows mixed patterns with an average stress level of ${avgStress?.toFixed(0) ?? "N/A"}/100${avgMood !== null ? ` and mood averaging ${avgMood.toFixed(1)}/5` : ""}. You logged data on ${daysLogged} day(s) this week, which is great for tracking trends. Consider focusing on one area of improvement next week — whether that's sleep, exercise, social connection, or stress management techniques. Small consistent changes accumulate into significant improvements over time.`;
}

export function WeeklyReport({
  moodHistory,
  stressHistory,
  isLoading,
}: WeeklyReportProps) {
  const weekDates = useMemo(() => getWeekDates(), []);

  const weekData = useMemo(() => {
    return weekDates.map((date) => {
      const dayName = new Date(date).toLocaleDateString("en-US", {
        weekday: "short",
      });
      const moodEntry = moodHistory.find((m) => m.date === date);
      const stressRecord = stressHistory.find((s) => s.date === date);
      return {
        day: dayName,
        date,
        mood: moodEntry?.mood ?? null,
        stressScore: stressRecord?.combinedScore ?? null,
        textScore: stressRecord?.textScore ?? null,
      };
    });
  }, [weekDates, moodHistory, stressHistory]);

  const stats = useMemo(() => {
    const moodValues = weekData
      .filter((d) => d.mood !== null)
      .map((d) => d.mood as number);
    const stressValues = weekData
      .filter((d) => d.stressScore !== null)
      .map((d) => d.stressScore as number);
    const daysLogged = new Set([
      ...weekData.filter((d) => d.mood !== null).map((d) => d.date),
      ...weekData.filter((d) => d.stressScore !== null).map((d) => d.date),
    ]).size;

    const avgMood =
      moodValues.length > 0
        ? moodValues.reduce((a, b) => a + b, 0) / moodValues.length
        : null;
    const avgStress =
      stressValues.length > 0
        ? stressValues.reduce((a, b) => a + b, 0) / stressValues.length
        : null;

    // Trend: compare first half to second half
    let trend: "improving" | "worsening" | "stable" = "stable";
    if (stressValues.length >= 3) {
      const mid = Math.floor(stressValues.length / 2);
      const firstHalf =
        stressValues.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
      const secondHalf =
        stressValues.slice(mid).reduce((a, b) => a + b, 0) /
        (stressValues.length - mid);
      if (secondHalf < firstHalf - 5) trend = "improving";
      else if (secondHalf > firstHalf + 5) trend = "worsening";
    }

    return { avgMood, avgStress, daysLogged, trend };
  }, [weekData]);

  const aiReport = useMemo(
    () =>
      generateAIReport(
        stats.avgStress,
        stats.avgMood,
        stats.daysLogged,
        stats.trend,
      ),
    [stats],
  );

  const weekStart = new Date(weekDates[0]).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const weekEnd = new Date(weekDates[6]).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const MOOD_COLORS = {
    1: "#ef4444",
    2: "#f97316",
    3: "#f59e0b",
    4: "#22c55e",
    5: "#3b82f6",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            Weekly Report
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Week of {weekStart} – {weekEnd}
          </p>
        </div>
        <Badge variant="outline" className="text-xs">
          {stats.daysLogged}/7 days logged
        </Badge>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="text-center">
          <CardContent className="pt-6 pb-6">
            {isLoading ? (
              <Skeleton className="h-10 w-16 mx-auto" />
            ) : (
              <>
                <div className="text-3xl font-bold font-display text-primary">
                  {stats.avgStress !== null ? stats.avgStress.toFixed(0) : "—"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Avg Stress Score
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="pt-6 pb-6">
            {isLoading ? (
              <Skeleton className="h-10 w-16 mx-auto" />
            ) : (
              <>
                <div className="text-3xl font-bold font-display text-primary">
                  {stats.avgMood !== null ? stats.avgMood.toFixed(1) : "—"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Avg Mood (1–5)
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="pt-6 pb-6">
            {isLoading ? (
              <Skeleton className="h-10 w-16 mx-auto" />
            ) : (
              <>
                <div className="text-3xl font-bold font-display text-primary">
                  {stats.daysLogged}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Days Logged
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="pt-6 pb-6">
            {isLoading ? (
              <Skeleton className="h-10 w-16 mx-auto" />
            ) : (
              <>
                <div className="flex items-center justify-center gap-1 text-xl font-bold font-display">
                  {stats.trend === "improving" && (
                    <>
                      <TrendingDown className="w-6 h-6 text-green-500" />
                      <span className="text-green-500">Better</span>
                    </>
                  )}
                  {stats.trend === "worsening" && (
                    <>
                      <TrendingUp className="w-6 h-6 text-red-500" />
                      <span className="text-red-500">Higher</span>
                    </>
                  )}
                  {stats.trend === "stable" && (
                    <>
                      <Minus className="w-6 h-6 text-amber-500" />
                      <span className="text-amber-500">Stable</span>
                    </>
                  )}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Stress Trend
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Combined Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-primary" />
            Week at a Glance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart
                data={weekData}
                margin={{ top: 8, right: 16, left: -8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis
                  yAxisId="mood"
                  domain={[0, 5]}
                  ticks={[0, 1, 2, 3, 4, 5]}
                  orientation="left"
                  tick={{ fontSize: 10 }}
                  width={30}
                />
                <YAxis
                  yAxisId="stress"
                  domain={[0, 100]}
                  orientation="right"
                  tick={{ fontSize: 10 }}
                  width={32}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(var(--card))",
                    border: "1px solid oklch(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(value: any, name: any) => {
                    if (value === null || value === undefined)
                      return ["Not logged", name];
                    return [
                      name === "Mood" ? `${value}/5` : `${value}/100`,
                      name,
                    ];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  yAxisId="mood"
                  dataKey="mood"
                  name="Mood"
                  barSize={20}
                  radius={[4, 4, 0, 0]}
                >
                  {weekData.map((entry) => (
                    <Cell
                      key={entry.date}
                      fill={
                        entry.mood !== null
                          ? (MOOD_COLORS as Record<number, string>)[entry.mood]
                          : "#94a3b8"
                      }
                      opacity={entry.mood !== null ? 0.85 : 0.2}
                    />
                  ))}
                </Bar>
                <Line
                  yAxisId="stress"
                  type="monotone"
                  dataKey="stressScore"
                  name="Stress"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#8b5cf6" }}
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}

          {!isLoading && stats.daysLogged === 0 && (
            <div
              data-ocid="weeklyreport.empty_state"
              className="flex flex-col items-center justify-center py-12 text-center"
            >
              <BarChart2 className="w-12 h-12 text-muted-foreground/30 mb-3" />
              <p className="text-sm font-medium text-foreground">
                No data for this week
              </p>
              <p className="text-xs text-muted-foreground mt-1 max-w-64">
                Log your mood and complete stress checks to see your weekly
                report
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Report */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            AI Wellness Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders are positional
                <Skeleton key={i} className="h-4 w-full" />
              ))}
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : (
            <p className="text-sm text-foreground leading-relaxed">
              {aiReport}
            </p>
          )}

          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-[11px] text-muted-foreground italic">
              🤖 AI-generated insights based on your logged data. Not a
              substitute for professional medical advice.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
