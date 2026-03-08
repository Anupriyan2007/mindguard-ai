import { StressGauge } from "@/components/StressGauge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { AppState } from "@/hooks/useAppData";
import type { MoodEntry, StressHistoryEntry } from "@/hooks/useAppData";
import {
  getStressHexColor,
  getStressLevelFromScore,
} from "@/lib/stressAnalysis";
import {
  Brain,
  Calendar,
  Heart,
  Lightbulb,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import React, { useMemo } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface DashboardProps {
  stressScore: number;
  moodHistory: MoodEntry[];
  stressHistory: StressHistoryEntry[];
  isLoading: boolean;
}

const MOOD_EMOJIS: Record<number, string> = {
  1: "😔",
  2: "😟",
  3: "😐",
  4: "🙂",
  5: "😄",
};
const MOOD_LABELS: Record<number, string> = {
  1: "Very Low",
  2: "Low",
  3: "Neutral",
  4: "Good",
  5: "Great",
};

function getMoodColor(mood: number): string {
  if (mood >= 4) return "#22c55e";
  if (mood === 3) return "#f59e0b";
  return "#ef4444";
}

function getWellnessTips(
  score: number,
): { icon: string; title: string; desc: string }[] {
  if (score <= 25) {
    return [
      {
        icon: "🧘",
        title: "Maintain Mindfulness",
        desc: "Your stress is well-managed. Keep your daily meditation practice going to stay grounded.",
      },
      {
        icon: "🚶",
        title: "Active Rest",
        desc: "A 20-minute walk in nature can further boost your already positive mental state.",
      },
      {
        icon: "📝",
        title: "Gratitude Journal",
        desc: "Write down 3 things you're grateful for each morning to reinforce your positive outlook.",
      },
    ];
  }
  if (score <= 50) {
    return [
      {
        icon: "🌬️",
        title: "Box Breathing",
        desc: "Try 5 minutes of 4-4-4-4 box breathing to activate your parasympathetic nervous system.",
      },
      {
        icon: "🚶",
        title: "Movement Break",
        desc: "Take a 10-minute walk to clear your head and reduce cortisol levels.",
      },
      {
        icon: "💧",
        title: "Stay Hydrated",
        desc: "Dehydration amplifies stress. Aim for 8 glasses of water today.",
      },
    ];
  }
  if (score <= 75) {
    return [
      {
        icon: "🆘",
        title: "Reach Out",
        desc: "Talk to a trusted friend or family member about what's weighing on you.",
      },
      {
        icon: "📵",
        title: "Digital Detox",
        desc: "Step away from screens for 1 hour. Reduce information overload.",
      },
      {
        icon: "😴",
        title: "Prioritize Sleep",
        desc: "Go to bed 30 minutes earlier tonight. Quality sleep is essential for stress recovery.",
      },
    ];
  }
  return [
    {
      icon: "📞",
      title: "Seek Support Now",
      desc: "Please reach out to a mental health professional or crisis helpline immediately.",
    },
    {
      icon: "🫁",
      title: "Breathing Now",
      desc: "Focus on slow, deep breaths: inhale for 4 counts, exhale for 8 counts. Repeat 10 times.",
    },
    {
      icon: "🏥",
      title: "Professional Help",
      desc: "Contact SAMHSA Helpline: 1-800-662-4357 or text HOME to 741741.",
    },
  ];
}

function MoodCalendar({ moodHistory }: { moodHistory: MoodEntry[] }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const moodMap = useMemo(() => {
    const map: Record<string, MoodEntry> = {};
    for (const entry of moodHistory) {
      map[entry.date] = entry;
    }
    return map;
  }, [moodHistory]);

  const monthName = today.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div data-ocid="dashboard.moodcalendar" className="space-y-3">
      <div className="text-sm font-semibold text-center text-foreground">
        {monthName}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div
            key={d}
            className="text-[10px] font-semibold text-muted-foreground py-0.5"
          >
            {d}
          </div>
        ))}
        {Array.from({ length: firstDay }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: empty calendar cells are positional
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const entry = moodMap[dateStr];
          const isToday = day === today.getDate();

          return (
            <div
              key={day}
              title={
                entry
                  ? `${MOOD_EMOJIS[entry.mood]} ${MOOD_LABELS[entry.mood]}${entry.note ? `: ${entry.note}` : ""}`
                  : undefined
              }
              className={`relative flex items-center justify-center w-6 h-6 mx-auto rounded-full text-[11px] font-medium transition-colors cursor-default
                ${isToday ? "ring-2 ring-primary ring-offset-1" : ""}
                ${entry ? "text-white font-semibold" : "text-foreground hover:bg-muted/50"}
              `}
              style={
                entry
                  ? { backgroundColor: getMoodColor(entry.mood) }
                  : undefined
              }
            >
              {entry ? MOOD_EMOJIS[entry.mood] : day}
            </div>
          );
        })}
      </div>
      <div className="flex justify-center gap-3 pt-1">
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500" /> Good
        </div>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Neutral
        </div>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500" /> Low
        </div>
      </div>
    </div>
  );
}

export function Dashboard({
  stressScore,
  moodHistory,
  stressHistory,
  isLoading,
}: DashboardProps) {
  const tips = getWellnessTips(stressScore);

  // Build 7-day chart data
  type ChartDataPoint = {
    day: string;
    textScore: number | null;
    questionnaireScore: number | null;
    moodScore: number | null;
  };
  const chartData = useMemo((): ChartDataPoint[] => {
    const days: ChartDataPoint[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
      const stressRecord = stressHistory.find((r) => r.date === dateStr);
      const moodEntry = moodHistory.find((m) => m.date === dateStr);
      days.push({
        day: dayLabel,
        textScore: stressRecord?.textScore ?? null,
        questionnaireScore: stressRecord?.questionnaireScore ?? null,
        moodScore: moodEntry ? moodEntry.mood * 20 : null,
      });
    }
    return days;
  }, [stressHistory, moodHistory]);

  // Trend calculation
  const trend = useMemo(() => {
    const scores = stressHistory.slice(-7).map((r) => r.combinedScore);
    if (scores.length < 2) return "stable";
    const avg1 =
      scores
        .slice(0, Math.floor(scores.length / 2))
        .reduce((a, b) => a + b, 0) /
      (scores.length / 2);
    const avg2 =
      scores.slice(Math.floor(scores.length / 2)).reduce((a, b) => a + b, 0) /
      (scores.length - Math.floor(scores.length / 2));
    if (avg2 < avg1 - 5) return "improving";
    if (avg2 > avg1 + 5) return "worsening";
    return "stable";
  }, [stressHistory]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">
          Mental Health Dashboard
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your comprehensive wellbeing overview
        </p>
      </div>

      {/* Top row: Gauge + Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stress Score Gauge */}
        <Card data-ocid="dashboard.stresspanel" className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" />
              Current Stress Score
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            {isLoading ? (
              <Skeleton className="w-48 h-48 rounded-full" />
            ) : (
              <StressGauge score={stressScore} size={200} />
            )}

            <div className="flex items-center gap-2 w-full justify-center">
              {trend === "improving" && (
                <TrendingDown className="w-4 h-4 text-green-500" />
              )}
              {trend === "worsening" && (
                <TrendingUp className="w-4 h-4 text-red-500" />
              )}
              {trend === "stable" && (
                <Minus className="w-4 h-4 text-amber-500" />
              )}
              <span className="text-xs text-muted-foreground">
                {trend === "improving"
                  ? "Improving this week"
                  : trend === "worsening"
                    ? "Trending higher"
                    : "Stable this week"}
              </span>
            </div>

            {/* Score range legend */}
            <div className="grid grid-cols-2 gap-2 w-full text-[11px]">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
                <span className="text-muted-foreground">0–30 Low</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 flex-shrink-0" />
                <span className="text-muted-foreground">31–60 Moderate</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-orange-500 flex-shrink-0" />
                <span className="text-muted-foreground">61–80 High</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0" />
                <span className="text-muted-foreground">81–100 Critical</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Mood Calendar */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Mood Calendar
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders are positional
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : (
              <MoodCalendar moodHistory={moodHistory} />
            )}
          </CardContent>
        </Card>

        {/* AI Suggestions */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-primary" />
              AI Wellness Tips
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders are positional
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))
              : tips.map((tip) => (
                  <div
                    key={tip.title}
                    className="flex gap-3 p-3 rounded-xl bg-muted/50 border border-border hover:bg-muted/80 transition-colors"
                  >
                    <span className="text-xl flex-shrink-0">{tip.icon}</span>
                    <div>
                      <div className="text-xs font-semibold text-foreground">
                        {tip.title}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        {tip.desc}
                      </div>
                    </div>
                  </div>
                ))}
          </CardContent>
        </Card>
      </div>

      {/* Emotion Trend Chart */}
      <Card data-ocid="dashboard.trendchart">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Heart className="w-4 h-4 text-primary" />
            7-Day Emotion Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-64 w-full rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart
                data={chartData}
                margin={{ top: 8, right: 16, left: -8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(var(--card))",
                    border: "1px solid oklch(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(value: any) =>
                    value !== null && value !== undefined
                      ? [`${value}%`, ""]
                      : ["—", ""]
                  }
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="textScore"
                  name="Text Score"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="questionnaireScore"
                  name="Questionnaire"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="moodScore"
                  name="Mood (×20)"
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="4 2"
                  dot={{ r: 3 }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
          {!isLoading &&
            chartData.every(
              (d) => d.textScore === null && d.questionnaireScore === null,
            ) && (
              <div
                data-ocid="dashboard.trendchart.empty_state"
                className="absolute inset-0 flex flex-col items-center justify-center text-center p-8"
              >
                <p className="text-muted-foreground text-sm">
                  No data yet. Complete a stress check or questionnaire to see
                  trends.
                </p>
              </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
