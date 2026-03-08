import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { MoodEntry } from "@/hooks/useAppData";
import { Calendar, SmilePlus } from "lucide-react";
import React, { useState, useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

interface MoodTrackerProps {
  moodHistory: MoodEntry[];
  onLogMood: (entry: MoodEntry) => Promise<void>;
  isLogging: boolean;
  isLoading: boolean;
}

const MOODS = [
  {
    value: 1 as const,
    emoji: "😔",
    label: "Very Low",
    color: "#ef4444",
    bg: "bg-red-50 dark:bg-red-950/30",
    border: "border-red-200 dark:border-red-800",
    selected: "ring-red-400 bg-red-100 dark:bg-red-900/40",
  },
  {
    value: 2 as const,
    emoji: "😟",
    label: "Low",
    color: "#f97316",
    bg: "bg-orange-50 dark:bg-orange-950/30",
    border: "border-orange-200 dark:border-orange-800",
    selected: "ring-orange-400 bg-orange-100 dark:bg-orange-900/40",
  },
  {
    value: 3 as const,
    emoji: "😐",
    label: "Neutral",
    color: "#f59e0b",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    selected: "ring-amber-400 bg-amber-100 dark:bg-amber-900/40",
  },
  {
    value: 4 as const,
    emoji: "🙂",
    label: "Good",
    color: "#22c55e",
    bg: "bg-green-50 dark:bg-green-950/30",
    border: "border-green-200 dark:border-green-800",
    selected: "ring-green-400 bg-green-100 dark:bg-green-900/40",
  },
  {
    value: 5 as const,
    emoji: "😄",
    label: "Great",
    color: "#3b82f6",
    bg: "bg-blue-50 dark:bg-blue-950/30",
    border: "border-blue-200 dark:border-blue-800",
    selected: "ring-blue-400 bg-blue-100 dark:bg-blue-900/40",
  },
];

export function MoodTracker({
  moodHistory,
  onLogMood,
  isLogging,
  isLoading,
}: MoodTrackerProps) {
  const [selectedMood, setSelectedMood] = useState<1 | 2 | 3 | 4 | 5 | null>(
    null,
  );
  const [note, setNote] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  const todayEntry = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    return moodHistory.find((e) => e.date === today);
  }, [moodHistory]);

  // Build 7-day chart data
  type MoodChartPoint = {
    day: string;
    mood: number;
    emoji: string;
    color: string;
  };
  const chartData = useMemo((): MoodChartPoint[] => {
    const days: MoodChartPoint[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
      const entry = moodHistory.find((m) => m.date === dateStr);
      days.push({
        day: dayLabel,
        mood: entry?.mood ?? 0,
        emoji: entry ? (MOODS[entry.mood - 1]?.emoji ?? "") : "",
        color: entry ? (MOODS[entry.mood - 1]?.color ?? "#94a3b8") : "#94a3b8",
      });
    }
    return days;
  }, [moodHistory]);

  const avgMood = useMemo(() => {
    const recent = moodHistory.slice(-7).filter((e) => e.mood > 0);
    if (recent.length === 0) return null;
    return (recent.reduce((sum, e) => sum + e.mood, 0) / recent.length).toFixed(
      1,
    );
  }, [moodHistory]);

  const handleLog = async () => {
    if (!selectedMood) {
      toast.error("Please select a mood first.");
      return;
    }
    await onLogMood({ date: selectedDate, mood: selectedMood, note });
    toast.success(
      `Mood logged: ${MOODS[selectedMood - 1].emoji} ${MOODS[selectedMood - 1].label}`,
    );
    setSelectedMood(null);
    setNote("");
  };

  const selectedMoodData = selectedMood ? MOODS[selectedMood - 1] : null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">
          Mood Tracker
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track your daily emotional wellbeing
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Log Mood */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <SmilePlus className="w-4 h-4 text-primary" />
                Log Today's Mood
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Today's entry */}
              {todayEntry && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl border border-border bg-muted/30">
                  <span className="text-2xl">
                    {MOODS[todayEntry.mood - 1].emoji}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Today already logged
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {MOODS[todayEntry.mood - 1].label}
                      {todayEntry.note ? ` · ${todayEntry.note}` : ""}
                    </p>
                  </div>
                </div>
              )}

              {/* Date selector */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Date
                </Label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {/* Mood picker */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  How are you feeling?
                </Label>
                <div
                  data-ocid="moodtracker.mood.select"
                  className="grid grid-cols-5 gap-2"
                >
                  {MOODS.map((mood) => (
                    <button
                      type="button"
                      key={mood.value}
                      onClick={() => setSelectedMood(mood.value)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring
                        ${
                          selectedMood === mood.value
                            ? `ring-2 border-transparent ${mood.selected}`
                            : `border-border hover:${mood.bg} hover:${mood.border}`
                        }`}
                    >
                      <span className="text-2xl">{mood.emoji}</span>
                      <span className="text-[10px] font-medium text-muted-foreground leading-tight text-center">
                        {mood.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Add a note (optional)
                </Label>
                <Textarea
                  placeholder="What's contributing to this mood?"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="resize-none text-sm"
                  rows={3}
                />
              </div>

              {/* Selected mood preview */}
              {selectedMoodData && (
                <div
                  className={`flex items-center gap-3 p-3 rounded-xl border ${selectedMoodData.bg} ${selectedMoodData.border}`}
                >
                  <span className="text-3xl">{selectedMoodData.emoji}</span>
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {selectedMoodData.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Score: {selectedMoodData.value}/5
                    </p>
                  </div>
                </div>
              )}

              <Button
                data-ocid="moodtracker.log.button"
                onClick={handleLog}
                disabled={!selectedMood || isLogging}
                className="w-full gap-2"
              >
                {isLogging ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Logging...
                  </>
                ) : (
                  <>
                    <SmilePlus className="w-4 h-4" />
                    Log Mood
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Stats */}
          <Card className="bg-muted/30">
            <CardContent className="pt-4 pb-4 grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold font-display text-primary">
                  {moodHistory.length}
                </div>
                <div className="text-xs text-muted-foreground">
                  Total Entries
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold font-display text-primary">
                  {avgMood ?? "—"}
                </div>
                <div className="text-xs text-muted-foreground">
                  7-Day Average
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        <div className="lg:col-span-3 space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                7-Day Mood Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={chartData}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                    barSize={28}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="opacity-20"
                    />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis
                      domain={[0, 5]}
                      ticks={[1, 2, 3, 4, 5]}
                      tickFormatter={(v) =>
                        v === 0 ? "" : ["", "😔", "😟", "😐", "🙂", "😄"][v]
                      }
                      tick={{ fontSize: 13 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "oklch(var(--card))",
                        border: "1px solid oklch(var(--border))",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      formatter={(value: any) => {
                        const numVal = Number(value);
                        if (!numVal) return ["Not logged", "Mood"];
                        const mood = MOODS[numVal - 1];
                        if (!mood) return [String(value), "Mood"];
                        return [`${mood.emoji} ${mood.label}`, "Mood"];
                      }}
                    />
                    <Bar dataKey="mood" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.day}
                          fill={entry.color}
                          opacity={entry.mood === 0 ? 0.2 : 0.85}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}

              {!isLoading && moodHistory.length === 0 && (
                <div
                  data-ocid="moodtracker.empty_state"
                  className="flex flex-col items-center justify-center py-12 text-center"
                >
                  <span className="text-5xl mb-3">😐</span>
                  <p className="text-sm font-medium text-foreground">
                    No mood entries yet
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Start tracking your mood to see trends here
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Mood history list */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                Recent Entries
              </CardTitle>
            </CardHeader>
            <CardContent>
              {moodHistory.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No entries yet
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {[...moodHistory]
                    .reverse()
                    .slice(0, 14)
                    .map((entry, i) => {
                      const moodData = MOODS[entry.mood - 1];
                      const dateLabel = new Date(entry.date).toLocaleDateString(
                        "en-US",
                        { weekday: "short", month: "short", day: "numeric" },
                      );
                      return (
                        <div
                          key={entry.date}
                          data-ocid={`moodtracker.item.${i + 1}`}
                          className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/40 transition-colors"
                        >
                          <span className="text-xl">{moodData?.emoji}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-foreground">
                                {moodData?.label}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {dateLabel}
                              </span>
                            </div>
                            {entry.note && (
                              <p className="text-[11px] text-muted-foreground truncate">
                                {entry.note}
                              </p>
                            )}
                          </div>
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: moodData?.color }}
                          />
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
