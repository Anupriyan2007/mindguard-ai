import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useCameraStress } from "@/hooks/useCameraStress";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import {
  type StressAnalysisResult,
  type StressLevel,
  analyzeStressText,
  getStressBgColor,
} from "@/lib/stressAnalysis";
import {
  AlertTriangle,
  Brain,
  Camera,
  CheckCircle,
  Info,
  Mic,
  MicOff,
  Save,
  Search,
  Video,
  VideoOff,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";

interface StressCheckProps {
  onScoreSaved: (
    score: number,
    speechScore?: number,
    cameraScore?: number,
  ) => void;
  isSaving: boolean;
}

const LEVEL_BADGE_COLORS: Record<StressLevel, string> = {
  Low: "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700",
  Moderate:
    "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700",
  High: "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700",
  Critical:
    "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700",
};

const LEVEL_ICONS: Record<StressLevel, React.ReactNode> = {
  Low: <CheckCircle className="w-5 h-5 text-green-500" />,
  Moderate: <Info className="w-5 h-5 text-amber-500" />,
  High: <AlertTriangle className="w-5 h-5 text-orange-500" />,
  Critical: <AlertTriangle className="w-5 h-5 text-red-500" />,
};

const JOURNAL_PROMPTS = [
  "How are you feeling right now? Describe your emotions in detail...",
  "What has been weighing on your mind lately?",
  "Describe your stress levels and what's contributing to them...",
  "Write about your day and how it made you feel...",
];

function getScoreColor(score: number): string {
  if (score <= 25) return "#22c55e";
  if (score <= 50) return "#f59e0b";
  if (score <= 75) return "#f97316";
  return "#ef4444";
}

function getScoreLevel(score: number): StressLevel {
  if (score <= 25) return "Low";
  if (score <= 50) return "Moderate";
  if (score <= 75) return "High";
  return "Critical";
}

function HighlightedText({
  text,
  keywords,
}: { text: string; keywords: string[] }) {
  if (keywords.length === 0) return <>{text}</>;

  const escapedKeywords = keywords.map((k) =>
    k.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&"),
  );
  const regex = new RegExp(`(${escapedKeywords.join("|")})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) => {
        const isMatch = keywords.some(
          (k) => k.toLowerCase() === part.toLowerCase(),
        );
        const uniqueKey = `${i}-${part.slice(0, 8)}`;
        return isMatch ? (
          <mark
            key={uniqueKey}
            className="bg-amber-200 dark:bg-amber-700/50 rounded px-0.5"
          >
            {part}
          </mark>
        ) : (
          <span key={uniqueKey}>{part}</span>
        );
      })}
    </>
  );
}

function StressResultPanel({
  result,
  title = "Stress Analysis",
}: {
  result: StressAnalysisResult;
  title?: string;
}) {
  return (
    <div className="space-y-4 animate-fade-in">
      <Card className={`border-2 ${getStressBgColor(result.level)}`}>
        <CardContent className="pt-6 pb-6 text-center space-y-3">
          <div className="flex justify-center">{LEVEL_ICONS[result.level]}</div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            {title}
          </p>
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold ${LEVEL_BADGE_COLORS[result.level]}`}
          >
            {result.level} Stress
          </div>
          <div
            className="text-4xl font-bold font-display"
            style={{ color: getScoreColor(result.score) }}
          >
            {result.score}
            <span className="text-base font-normal text-muted-foreground ml-1">
              /100
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {result.explanation}
          </p>
        </CardContent>
      </Card>

      {result.matchedKeywords.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Detected Indicators ({result.matchedKeywords.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {result.matchedKeywords.map((kw) => (
                <span
                  key={`${kw.word}-${kw.category}`}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                    kw.weight < 0
                      ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
                      : kw.weight >= 3
                        ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
                        : kw.weight === 2
                          ? "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800"
                          : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800"
                  }`}
                >
                  {kw.word}
                </span>
              ))}
            </div>
            <Separator className="mt-3 mb-2" />
            <div className="flex flex-wrap gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
                Crisis/High
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-orange-400 inline-block" />
                Moderate
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                Mild
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
                Positive
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {result.level === "Critical" && (
        <Card className="border-red-500 bg-red-50 dark:bg-red-950/30">
          <CardContent className="pt-4 pb-4">
            <div className="flex gap-3 items-start">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-red-700 dark:text-red-400">
                  Immediate Support Available
                </p>
                <p className="text-xs text-red-600 dark:text-red-500">
                  SAMHSA: <strong>1-800-662-4357</strong>
                </p>
                <p className="text-xs text-red-600 dark:text-red-500">
                  Crisis Text Line: Text <strong>HOME to 741741</strong>
                </p>
                <p className="text-xs text-red-600 dark:text-red-500">
                  Suicide Prevention: <strong>988</strong>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── Text Tab ────────────────────────────────────────────────────────────────

function TextTab({
  onResultReady,
}: {
  onResultReady: (score: number) => void;
}) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<StressAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showHighlighted, setShowHighlighted] = useState(false);
  const promptIndex =
    Math.floor(Date.now() / 1000 / 60 / 60) % JOURNAL_PROMPTS.length;

  const handleAnalyze = () => {
    if (text.trim().length < 10) {
      toast.error("Please write at least a few words to analyze.");
      return;
    }
    setIsAnalyzing(true);
    setTimeout(() => {
      const analysis = analyzeStressText(text);
      setResult(analysis);
      setIsAnalyzing(false);
      setShowHighlighted(true);
      onResultReady(analysis.score);
    }, 600);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Journal Entry */}
      <div className="lg:col-span-3 space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" />
              Journal Entry
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {showHighlighted && result ? (
              <div className="min-h-[200px] p-3 rounded-lg border border-border bg-muted/20 text-sm leading-relaxed">
                <HighlightedText
                  text={text}
                  keywords={result.matchedKeywords
                    .filter((k) => k.weight > 0)
                    .map((k) => k.word)}
                />
              </div>
            ) : (
              <Textarea
                data-ocid="stresscheck.journal.textarea"
                placeholder={JOURNAL_PROMPTS[promptIndex]}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (result) setResult(null);
                  setShowHighlighted(false);
                }}
                className="min-h-[200px] resize-none text-sm leading-relaxed"
              />
            )}

            {showHighlighted && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowHighlighted(false);
                  setResult(null);
                }}
                className="text-xs"
              >
                Edit text
              </Button>
            )}

            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {text.length} characters
              </span>
              <Button
                data-ocid="stresscheck.analyze.button"
                onClick={handleAnalyze}
                disabled={isAnalyzing || text.trim().length < 10}
                size="sm"
                className="gap-1.5"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="w-3.5 h-3.5" />
                    Analyze
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/30">
          <CardContent className="pt-4 pb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              How it works
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The AI scans for{" "}
              <span className="text-amber-500 font-medium">
                stress keywords
              </span>{" "}
              across 4 severity tiers (crisis, high-stress, moderate, mild)
              while also detecting{" "}
              <span className="text-green-500 font-medium">
                positive coping language
              </span>
              . Keywords are highlighted in your text after analysis.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Results Panel */}
      <div className="lg:col-span-2">
        {isAnalyzing ? (
          <Card>
            <CardContent className="pt-6 space-y-4">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </CardContent>
          </Card>
        ) : result ? (
          <StressResultPanel result={result} title="Text Analysis" />
        ) : (
          <Card className="border-dashed">
            <CardContent className="pt-12 pb-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto">
                <Brain className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">
                Write your thoughts
              </p>
              <p className="text-xs text-muted-foreground max-w-48 mx-auto">
                Express how you're feeling, then click Analyze to get your
                stress assessment.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── Speech Tab ───────────────────────────────────────────────────────────────

function SpeechTab({
  onResultReady,
}: {
  onResultReady: (score: number) => void;
}) {
  const {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const [result, setResult] = useState<StressAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      setResult(null);
      startListening();
    }
  };

  const handleAnalyze = () => {
    const fullText = `${transcript} ${interimTranscript}`.trim();
    if (fullText.length < 5) {
      toast.error("Please speak some words first.");
      return;
    }
    if (isListening) stopListening();
    setIsAnalyzing(true);
    setTimeout(() => {
      const analysis = analyzeStressText(fullText);
      setResult(analysis);
      setIsAnalyzing(false);
      onResultReady(analysis.score);
    }, 600);
  };

  const displayText =
    transcript + (interimTranscript ? ` ${interimTranscript}` : "");

  if (!isSupported) {
    return (
      <Card className="border-dashed">
        <CardContent className="pt-12 pb-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto">
            <MicOff className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">
            Speech Recognition Not Available
          </p>
          <p className="text-xs text-muted-foreground max-w-64 mx-auto">
            Your browser does not support the Web Speech API. Try Chrome or Edge
            for speech-based stress detection.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-4">
        {/* Microphone Control */}
        <Card>
          <CardContent className="pt-6 pb-6 flex flex-col items-center gap-6">
            {/* Mic button with pulsing ring */}
            <div className="relative flex items-center justify-center">
              {isListening && (
                <>
                  <span className="absolute w-24 h-24 rounded-full bg-primary/20 animate-ping" />
                  <span className="absolute w-20 h-20 rounded-full bg-primary/10 animate-ping animation-delay-150" />
                </>
              )}
              <button
                type="button"
                data-ocid="stresscheck.speech.toggle"
                onClick={handleToggle}
                className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-lg ${
                  isListening
                    ? "bg-red-500 hover:bg-red-600 text-white scale-110"
                    : "bg-primary hover:bg-primary/90 text-primary-foreground"
                }`}
                aria-label={isListening ? "Stop recording" : "Start recording"}
              >
                {isListening ? (
                  <MicOff className="w-7 h-7" />
                ) : (
                  <Mic className="w-7 h-7" />
                )}
              </button>
            </div>

            {/* Status */}
            <p className="text-sm font-medium text-muted-foreground">
              {isListening ? (
                <span className="text-red-500 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block" />
                  Recording — speak clearly
                </span>
              ) : (
                "Tap the microphone to start recording"
              )}
            </p>

            {/* Audio waveform bars */}
            {isListening && (
              <div className="flex items-center gap-1 h-8">
                {(["b1", "b2", "b3", "b4", "b5", "b6", "b7"] as const).map(
                  (barId, i) => (
                    <span
                      key={barId}
                      className="w-1.5 bg-primary rounded-full"
                      style={{
                        height: `${30 + (i % 3) * 25}%`,
                        animationDelay: `${i * 0.08}s`,
                        animation:
                          "soundBar 0.5s ease-in-out infinite alternate",
                      }}
                    />
                  ),
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Live Transcript */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Mic className="w-4 h-4 text-primary" />
              Live Transcript
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="min-h-[120px] p-3 rounded-lg border border-border bg-muted/20 text-sm leading-relaxed">
              {displayText ? (
                <>
                  <span>{transcript}</span>
                  {interimTranscript && (
                    <span className="text-muted-foreground italic">
                      {" "}
                      {interimTranscript}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-muted-foreground text-xs">
                  Your spoken words will appear here in real time...
                </span>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {displayText.length} characters
              </span>
              <div className="flex gap-2">
                {displayText.length > 0 && !isListening && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      resetTranscript();
                      setResult(null);
                    }}
                    className="text-xs"
                  >
                    Clear
                  </Button>
                )}
                <Button
                  data-ocid="stresscheck.speech.analyze.button"
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || displayText.trim().length < 5}
                  size="sm"
                  className="gap-1.5"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Search className="w-3.5 h-3.5" />
                      {isListening ? "Stop & Analyze" : "Analyze"}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      <div className="lg:col-span-2">
        {isAnalyzing ? (
          <Card>
            <CardContent className="pt-6 space-y-4">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </CardContent>
          </Card>
        ) : result ? (
          <StressResultPanel result={result} title="Speech Analysis" />
        ) : (
          <Card className="border-dashed">
            <CardContent className="pt-12 pb-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto">
                <Mic className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">
                Speak your thoughts
              </p>
              <p className="text-xs text-muted-foreground max-w-48 mx-auto">
                Record your voice, then analyze the transcript for stress
                indicators.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── Camera Tab ───────────────────────────────────────────────────────────────

function CameraTab({
  onResultReady,
}: {
  onResultReady: (score: number) => void;
}) {
  const {
    videoRef,
    canvasRef,
    isActive,
    isLoading,
    error,
    startCamera,
    stopCamera,
    captureAndAnalyze,
  } = useCameraStress();

  const [cameraScore, setCameraScore] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const score = await captureAndAnalyze();
      setCameraScore(score);
      onResultReady(score);
    } catch {
      toast.error("Failed to analyze frame. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const scoreLevel = cameraScore !== null ? getScoreLevel(cameraScore) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-4">
        {/* Video preview */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Camera className="w-4 h-4 text-primary" />
              Facial Expression Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 16:9 stable wrapper */}
            <div
              className="relative w-full overflow-hidden rounded-lg bg-muted/50 border border-border"
              style={{ paddingBottom: "56.25%" }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />
              {!isActive && !isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <Video className="w-10 h-10 text-muted-foreground/50" />
                  <p className="text-xs text-muted-foreground">
                    Camera inactive
                  </p>
                </div>
              )}
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>

            {/* Hidden canvas for analysis */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
                <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <p className="text-xs text-red-600 dark:text-red-400">
                  {error.type === "permission"
                    ? "Camera permission denied. Please allow access in your browser settings."
                    : error.type === "not-found"
                      ? "No camera found on this device."
                      : error.message}
                </p>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center gap-2">
              {!isActive ? (
                <Button
                  data-ocid="stresscheck.camera.start.button"
                  onClick={startCamera}
                  disabled={isLoading}
                  size="sm"
                  className="gap-1.5"
                >
                  {isLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Starting...
                    </>
                  ) : (
                    <>
                      <Video className="w-3.5 h-3.5" />
                      Start Camera
                    </>
                  )}
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={stopCamera}
                    disabled={isLoading}
                    className="gap-1.5"
                  >
                    <VideoOff className="w-3.5 h-3.5" />
                    Stop Camera
                  </Button>
                  <Button
                    data-ocid="stresscheck.camera.analyze.button"
                    onClick={handleAnalyze}
                    disabled={!isActive || isAnalyzing}
                    size="sm"
                    className="gap-1.5"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Search className="w-3.5 h-3.5" />
                        Analyze Stress
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>

            {/* Disclaimer */}
            <p className="text-[11px] text-muted-foreground leading-relaxed border-t border-border pt-3">
              <span className="font-semibold">Note:</span> Heuristic analysis
              based on facial color/motion patterns. Not medically validated. No
              video is stored or transmitted.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      <div className="lg:col-span-2">
        {isAnalyzing ? (
          <Card>
            <CardContent className="pt-6 space-y-4">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </CardContent>
          </Card>
        ) : cameraScore !== null && scoreLevel ? (
          <div className="space-y-4 animate-fade-in">
            <Card className={`border-2 ${getStressBgColor(scoreLevel)}`}>
              <CardContent className="pt-6 pb-6 text-center space-y-3">
                <div className="flex justify-center">
                  {LEVEL_ICONS[scoreLevel]}
                </div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Facial Stress Indicator
                </p>
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold ${LEVEL_BADGE_COLORS[scoreLevel]}`}
                >
                  {scoreLevel} Stress
                </div>
                <div
                  className="text-4xl font-bold font-display"
                  style={{ color: getScoreColor(cameraScore) }}
                >
                  {cameraScore}
                  <span className="text-base font-normal text-muted-foreground ml-1">
                    /100
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Based on facial color distribution and micro-movement
                  analysis.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  What we measure
                </p>
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
                    Skin redness ratio (forehead region)
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
                    Micro-movement between frames
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                    Not a clinical or diagnostic tool
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="pt-12 pb-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto">
                <Camera className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">
                Camera analysis
              </p>
              <p className="text-xs text-muted-foreground max-w-48 mx-auto">
                Start the camera and click Analyze Stress to get your facial
                stress indicator.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function StressCheck({ onScoreSaved, isSaving }: StressCheckProps) {
  const [textScore, setTextScore] = useState<number | null>(null);
  const [speechScore, setSpeechScore] = useState<number | null>(null);
  const [cameraScore, setCameraScore] = useState<number | null>(null);

  const availableScores = [
    textScore !== null ? { label: "Text", value: textScore } : null,
    speechScore !== null ? { label: "Speech", value: speechScore } : null,
    cameraScore !== null ? { label: "Camera", value: cameraScore } : null,
  ].filter(Boolean) as { label: string; value: number }[];

  const hasAnyScore = availableScores.length > 0;
  const combinedAvg = hasAnyScore
    ? Math.round(
        availableScores.reduce((sum, s) => sum + s.value, 0) /
          availableScores.length,
      )
    : 0;

  const handleSaveAll = async () => {
    if (!hasAnyScore) return;
    await onScoreSaved(textScore ?? 0, speechScore ?? 0, cameraScore ?? 0);
    toast.success("Multi-modal stress analysis saved to your history.");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">
          Multi-Modal Stress Detection
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Analyze stress through text journaling, voice recording, or facial
          expression — or combine all three for a comprehensive assessment.
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="text" className="w-full">
        <TabsList className="grid grid-cols-3 w-full max-w-sm">
          <TabsTrigger
            data-ocid="stresscheck.tab.text"
            value="text"
            className="gap-1.5"
          >
            <Brain className="w-3.5 h-3.5" />
            Text
          </TabsTrigger>
          <TabsTrigger
            data-ocid="stresscheck.tab.speech"
            value="speech"
            className="gap-1.5"
          >
            <Mic className="w-3.5 h-3.5" />
            Speech
          </TabsTrigger>
          <TabsTrigger
            data-ocid="stresscheck.tab.camera"
            value="camera"
            className="gap-1.5"
          >
            <Camera className="w-3.5 h-3.5" />
            Camera
          </TabsTrigger>
        </TabsList>

        <TabsContent value="text" className="mt-6">
          <TextTab onResultReady={setTextScore} />
        </TabsContent>

        <TabsContent value="speech" className="mt-6">
          <SpeechTab onResultReady={setSpeechScore} />
        </TabsContent>

        <TabsContent value="camera" className="mt-6">
          <CameraTab onResultReady={setCameraScore} />
        </TabsContent>
      </Tabs>

      {/* Unified Save All */}
      {hasAnyScore && (
        <Card className="border-primary/30 bg-primary/5 animate-fade-in">
          <CardContent className="pt-4 pb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  Combined Assessment
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  {availableScores.map((s) => (
                    <Badge key={s.label} variant="outline" className="text-xs">
                      {s.label}: {s.value}/100
                    </Badge>
                  ))}
                  <span className="text-xs text-muted-foreground">
                    →{" "}
                    <span
                      className="font-semibold"
                      style={{ color: getScoreColor(combinedAvg) }}
                    >
                      Average: {combinedAvg}/100
                    </span>
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Contributing:{" "}
                  <span className="font-medium">
                    {availableScores.map((s) => s.label).join(" + ")}
                  </span>
                </p>
              </div>
              <Button
                data-ocid="stresscheck.save.button"
                onClick={handleSaveAll}
                disabled={isSaving}
                className="gap-1.5 flex-shrink-0"
              >
                {isSaving ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    Save All to History
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
