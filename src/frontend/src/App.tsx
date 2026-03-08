import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { useAppData } from "@/hooks/useAppData";
import { combineQuestionnaireScores } from "@/lib/questionnaires";
import { Dashboard } from "@/pages/Dashboard";
import { MoodTracker } from "@/pages/MoodTracker";
import { Questionnaire } from "@/pages/Questionnaire";
import { Settings } from "@/pages/Settings";
import { StressCheck } from "@/pages/StressCheck";
import { WeeklyReport } from "@/pages/WeeklyReport";
import { WellnessSuggestions } from "@/pages/WellnessSuggestions";
import {
  BarChart2,
  Brain,
  ClipboardList,
  Heart,
  LayoutDashboard,
  Menu,
  Moon,
  Settings as SettingsIcon,
  Shield,
  Smile,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import type React from "react";
import { useCallback, useState } from "react";
import { toast } from "sonner";

type Page =
  | "dashboard"
  | "stresscheck"
  | "questionnaire"
  | "moodtracker"
  | "wellness"
  | "report"
  | "settings";

const NAV_ITEMS: {
  id: Page;
  label: string;
  icon: React.ReactNode;
  shortLabel: string;
}[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
  {
    id: "stresscheck",
    label: "Stress Check",
    shortLabel: "Stress",
    icon: <Brain className="w-4 h-4" />,
  },
  {
    id: "questionnaire",
    label: "Questionnaire",
    shortLabel: "Quiz",
    icon: <ClipboardList className="w-4 h-4" />,
  },
  {
    id: "moodtracker",
    label: "Mood Tracker",
    shortLabel: "Mood",
    icon: <Smile className="w-4 h-4" />,
  },
  {
    id: "wellness",
    label: "Wellness",
    shortLabel: "Wellness",
    icon: <Sparkles className="w-4 h-4" />,
  },
  {
    id: "report",
    label: "Weekly Report",
    shortLabel: "Report",
    icon: <BarChart2 className="w-4 h-4" />,
  },
  {
    id: "settings",
    label: "Settings",
    shortLabel: "Settings",
    icon: <SettingsIcon className="w-4 h-4" />,
  },
];

const NAV_OCIDS: Record<Page, string> = {
  dashboard: "nav.dashboard.link",
  stresscheck: "nav.stresscheck.link",
  questionnaire: "nav.questionnaire.link",
  moodtracker: "nav.moodtracker.link",
  wellness: "nav.wellness.link",
  report: "nav.report.link",
  settings: "nav.settings.link",
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    userProfile,
    moodHistory,
    stressHistory,
    latestStressScore,
    lastTextStressScore,
    lastQuestionnaireScore,
    darkMode,
    isLoading,
    isActorReady,
    toggleDarkMode,
    setLastTextStressScore,
    setLastQuestionnaireScore,
    setPhq9Score,
    setGad7Score,
    saveProfile,
    isSavingProfile,
    addMoodEntry,
    isAddingMood,
    addStressRecord,
    isAddingStress,
    clearAllData,
    isClearingData,
  } = useAppData();

  // Unified stress score combining all inputs
  const combinedScore = (() => {
    if (lastTextStressScore !== null && lastQuestionnaireScore !== null) {
      return Math.round((lastTextStressScore + lastQuestionnaireScore) / 2);
    }
    if (lastTextStressScore !== null) return lastTextStressScore;
    if (lastQuestionnaireScore !== null) return lastQuestionnaireScore;
    return latestStressScore;
  })();

  const handleStressScoreSaved = useCallback(
    async (score: number, speechScore = 0, cameraScore = 0) => {
      setLastTextStressScore(score);
      const qScore = lastQuestionnaireScore ?? 0;

      // Gather all non-zero modality scores for combined average
      const activeScores = [score, speechScore, cameraScore].filter(
        (s) => s > 0,
      );
      const combined =
        activeScores.length > 0
          ? Math.round(
              activeScores.reduce((a, b) => a + b, 0) / activeScores.length,
            )
          : score;

      const today = new Date().toISOString().split("T")[0];
      await addStressRecord({
        date: today,
        textScore: score,
        speechScore,
        cameraScore,
        questionnaireScore: qScore,
        combinedScore: combined,
      });
    },
    [lastQuestionnaireScore, addStressRecord, setLastTextStressScore],
  );

  const handleQuestionnaireSaved = useCallback(
    async (phq9: number | null, gad7: number | null, combined: number) => {
      setPhq9Score(phq9);
      setGad7Score(gad7);
      setLastQuestionnaireScore(combined);
      const textScore = lastTextStressScore ?? 0;
      const finalCombined =
        lastTextStressScore !== null
          ? Math.round((textScore + combined) / 2)
          : combined;
      const today = new Date().toISOString().split("T")[0];
      await addStressRecord({
        date: today,
        textScore,
        speechScore: 0,
        cameraScore: 0,
        questionnaireScore: combined,
        combinedScore: finalCombined,
      });
    },
    [
      lastTextStressScore,
      addStressRecord,
      setPhq9Score,
      setGad7Score,
      setLastQuestionnaireScore,
    ],
  );

  const navigate = (page: Page) => {
    setCurrentPage(page);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const initials = userProfile?.name
    ? userProfile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "MG";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Toaster richColors position="top-right" />

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => e.key === "Enter" && setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full z-40 flex flex-col transition-transform duration-300
          bg-sidebar text-sidebar-foreground border-r border-sidebar-border
          w-64
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
          <div className="w-9 h-9 rounded-xl bg-sidebar-primary flex items-center justify-center flex-shrink-0">
            <Shield className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold font-display text-sidebar-foreground leading-tight truncate">
              MindGuard AI
            </div>
            <div className="text-[10px] text-sidebar-foreground/60 leading-tight">
              Wellness System
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto w-7 h-7 lg:hidden text-sidebar-foreground/70 hover:text-sidebar-foreground"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <button
              type="button"
              key={item.id}
              data-ocid={NAV_OCIDS[item.id]}
              onClick={() => navigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${
                  currentPage === item.id
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* User section */}
        <div className="px-3 pb-4 border-t border-sidebar-border pt-3 space-y-2">
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-sidebar-accent/50">
            <Avatar className="w-7 h-7">
              <AvatarFallback className="text-xs bg-sidebar-primary text-sidebar-primary-foreground font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-sidebar-foreground truncate">
                {userProfile?.name || "Guest User"}
              </p>
              <p className="text-[10px] text-sidebar-foreground/60">
                Wellness Member
              </p>
            </div>
          </div>
          {combinedScore > 0 && (
            <div className="px-3 py-1.5 rounded-xl bg-sidebar-accent/30 flex items-center justify-between">
              <span className="text-[10px] text-sidebar-foreground/60">
                Stress Score
              </span>
              <Badge
                className="text-[10px] px-1.5 py-0"
                style={{
                  backgroundColor:
                    combinedScore <= 30
                      ? "#22c55e22"
                      : combinedScore <= 60
                        ? "#f59e0b22"
                        : combinedScore <= 80
                          ? "#f9731622"
                          : "#ef444422",
                  color:
                    combinedScore <= 30
                      ? "#16a34a"
                      : combinedScore <= 60
                        ? "#b45309"
                        : combinedScore <= 80
                          ? "#c2410c"
                          : "#b91c1c",
                  border: `1px solid ${combinedScore <= 30 ? "#22c55e44" : combinedScore <= 60 ? "#f59e0b44" : combinedScore <= 80 ? "#f9731644" : "#ef444444"}`,
                }}
              >
                {combinedScore}/100
              </Badge>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:ml-64 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-border flex items-center gap-3 px-4 h-14">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden w-8 h-8"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-4 h-4" />
          </Button>

          <div className="flex items-center gap-2 lg:hidden">
            <Shield className="w-5 h-5 text-primary" />
            <span className="text-sm font-bold font-display">MindGuard AI</span>
          </div>

          <div className="flex-1" />

          {/* Status indicator */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
            <div
              className={`w-1.5 h-1.5 rounded-full ${isActorReady ? "bg-green-500" : "bg-amber-500 animate-pulse"}`}
            />
            {isActorReady ? "Connected" : "Connecting..."}
          </div>

          {/* Dark mode toggle */}
          <Button
            data-ocid="header.darkmode.toggle"
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
          >
            {darkMode ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </Button>

          {/* User avatar */}
          <button
            type="button"
            onClick={() => navigate("settings")}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
          >
            <Avatar className="w-7 h-7">
              <AvatarFallback className="text-xs bg-primary text-primary-foreground font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {currentPage === "dashboard" && (
            <Dashboard
              stressScore={combinedScore}
              moodHistory={moodHistory}
              stressHistory={stressHistory}
              isLoading={isLoading}
            />
          )}
          {currentPage === "stresscheck" && (
            <StressCheck
              onScoreSaved={handleStressScoreSaved}
              isSaving={isAddingStress}
            />
          )}
          {currentPage === "questionnaire" && (
            <Questionnaire
              onScoresSaved={handleQuestionnaireSaved}
              isSaving={isAddingStress}
            />
          )}
          {currentPage === "moodtracker" && (
            <MoodTracker
              moodHistory={moodHistory}
              onLogMood={addMoodEntry}
              isLogging={isAddingMood}
              isLoading={isLoading}
            />
          )}
          {currentPage === "wellness" && (
            <WellnessSuggestions stressScore={combinedScore} />
          )}
          {currentPage === "report" && (
            <WeeklyReport
              moodHistory={moodHistory}
              stressHistory={stressHistory}
              isLoading={isLoading}
            />
          )}
          {currentPage === "settings" && (
            <Settings
              userProfile={userProfile}
              darkMode={darkMode}
              onSaveProfile={saveProfile}
              onClearAllData={clearAllData}
              onToggleDarkMode={toggleDarkMode}
              isSaving={isSavingProfile}
              isClearing={isClearingData}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-border px-6 py-4 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5" />
            <span>
              MindGuard AI – Not a medical device. For personal wellness only.
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span>© {new Date().getFullYear()}. Built with</span>
            <Heart className="w-3 h-3 text-red-400 mx-0.5" />
            <span>using</span>
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline ml-1"
            >
              caffeine.ai
            </a>
          </div>
        </footer>

        {/* Mobile Bottom Nav */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-background/95 backdrop-blur-md border-t border-border flex">
          {NAV_ITEMS.slice(0, 5).map((item) => (
            <button
              type="button"
              key={item.id}
              data-ocid={NAV_OCIDS[item.id]}
              onClick={() => navigate(item.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors
                ${
                  currentPage === item.id
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
            >
              <div
                className={`p-1 rounded-lg ${currentPage === item.id ? "bg-primary/15" : ""}`}
              >
                {item.icon}
              </div>
              {item.shortLabel}
            </button>
          ))}
          <button
            type="button"
            data-ocid="nav.settings.link"
            onClick={() => navigate("settings")}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors
              ${
                currentPage === "settings" ||
                currentPage === "report" ||
                currentPage === "wellness"
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
          >
            <div
              className={`p-1 rounded-lg ${currentPage === "settings" ? "bg-primary/15" : ""}`}
            >
              <SettingsIcon className="w-4 h-4" />
            </div>
            More
          </button>
        </nav>
      </div>
    </div>
  );
}
