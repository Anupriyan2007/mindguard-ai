import { Button } from "@/components/ui/button";
import { Play, Square } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";

type Phase = "inhale" | "hold-in" | "exhale" | "hold-out";

interface PhaseConfig {
  label: string;
  duration: number; // in seconds
  instruction: string;
  color: string;
  scale: number;
}

const PHASES: Record<Phase, PhaseConfig> = {
  inhale: {
    label: "Inhale",
    duration: 4,
    instruction: "Breathe in slowly through your nose...",
    color: "#3b82f6",
    scale: 1.35,
  },
  "hold-in": {
    label: "Hold",
    duration: 4,
    instruction: "Hold your breath gently...",
    color: "#8b5cf6",
    scale: 1.35,
  },
  exhale: {
    label: "Exhale",
    duration: 6,
    instruction: "Breathe out slowly through your mouth...",
    color: "#10b981",
    scale: 1.0,
  },
  "hold-out": {
    label: "Hold",
    duration: 2,
    instruction: "Rest before the next breath...",
    color: "#6b7280",
    scale: 1.0,
  },
};

const PHASE_ORDER: Phase[] = ["inhale", "hold-in", "exhale", "hold-out"];

export function BreathingExercise() {
  const [isActive, setIsActive] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(PHASES.inhale.duration);
  const [cycleCount, setCycleCount] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentPhaseKey = PHASE_ORDER[currentPhaseIndex];
  const currentPhase = PHASES[currentPhaseKey];

  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          const nextIndex = (currentPhaseIndex + 1) % PHASE_ORDER.length;
          if (nextIndex === 0) setCycleCount((c) => c + 1);
          setCurrentPhaseIndex(nextIndex);
          return PHASES[PHASE_ORDER[nextIndex]].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, currentPhaseIndex]);

  const handleToggle = () => {
    if (isActive) {
      setIsActive(false);
      setCurrentPhaseIndex(0);
      setTimeLeft(PHASES.inhale.duration);
      setCycleCount(0);
    } else {
      setIsActive(true);
      setCurrentPhaseIndex(0);
      setTimeLeft(PHASES.inhale.duration);
    }
  };

  const progress = 1 - timeLeft / currentPhase.duration;
  const circumference = 2 * Math.PI * 70;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Animated Circle */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: 200, height: 200 }}
      >
        {/* Outer ring (breathing pulse) */}
        <div
          className="absolute inset-0 rounded-full opacity-20"
          style={{
            backgroundColor: currentPhase.color,
            transform: isActive
              ? `scale(${currentPhase.scale * 1.15})`
              : "scale(1)",
            transition: `transform ${currentPhase.duration}s ease-in-out, background-color 0.5s ease`,
          }}
        />

        {/* Progress ring */}
        <svg
          width="200"
          height="200"
          className="absolute inset-0 -rotate-90"
          style={{ transform: "rotate(-90deg)" }}
          role="img"
          aria-label="Breathing progress indicator"
        >
          <title>Breathing Progress Ring</title>
          <circle
            cx="100"
            cy="100"
            r="70"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-muted opacity-20"
          />
          <circle
            cx="100"
            cy="100"
            r="70"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            stroke={currentPhase.color}
            strokeDasharray={circumference}
            strokeDashoffset={isActive ? dashOffset : circumference}
            style={{
              transition: "stroke-dashoffset 1s linear, stroke 0.5s ease",
            }}
          />
        </svg>

        {/* Main circle */}
        <div
          className="relative z-10 flex flex-col items-center justify-center rounded-full shadow-lg"
          style={{
            width: 130,
            height: 130,
            backgroundColor: `${currentPhase.color}22`,
            border: `3px solid ${currentPhase.color}`,
            transform: isActive ? `scale(${currentPhase.scale})` : "scale(1)",
            transition: `transform ${currentPhase.duration}s ease-in-out, border-color 0.5s ease, background-color 0.5s ease`,
          }}
        >
          <span
            className="text-xl font-bold font-display"
            style={{ color: currentPhase.color, transition: "color 0.5s ease" }}
          >
            {currentPhase.label}
          </span>
          <span
            className="text-3xl font-mono font-bold"
            style={{ color: currentPhase.color }}
          >
            {timeLeft}
          </span>
        </div>
      </div>

      {/* Instruction text */}
      <p className="text-center text-sm text-muted-foreground max-w-48 min-h-[2.5rem]">
        {isActive
          ? currentPhase.instruction
          : "4-4-6-2 Box Breathing for deep relaxation"}
      </p>

      {/* Phase indicators */}
      <div className="flex gap-2 items-center">
        {PHASE_ORDER.map((phase, i) => (
          <div key={phase} className="flex flex-col items-center gap-1">
            <div
              className={`w-2 h-2 rounded-full transition-all duration-300 ${i === currentPhaseIndex && isActive ? "" : "bg-muted-foreground/30"}`}
              style={{
                backgroundColor:
                  i === currentPhaseIndex && isActive
                    ? currentPhase.color
                    : undefined,
              }}
            />
          </div>
        ))}
      </div>

      {/* Cycle count */}
      {isActive && cycleCount > 0 && (
        <p className="text-xs text-muted-foreground">
          Cycle {cycleCount} completed ✓
        </p>
      )}

      {/* Control button */}
      <Button
        onClick={handleToggle}
        data-ocid="wellness.breathing.toggle"
        variant={isActive ? "destructive" : "default"}
        size="lg"
        className="gap-2 px-8"
      >
        {isActive ? (
          <Square className="w-4 h-4" />
        ) : (
          <Play className="w-4 h-4" />
        )}
        {isActive ? "Stop Exercise" : "Start Breathing"}
      </Button>

      {/* Timing guide */}
      <div className="grid grid-cols-4 gap-2 w-full text-center text-xs text-muted-foreground">
        <div className="flex flex-col gap-1">
          <div
            className="h-1 rounded-full"
            style={{ backgroundColor: PHASES.inhale.color }}
          />
          <span>Inhale 4s</span>
        </div>
        <div className="flex flex-col gap-1">
          <div
            className="h-1 rounded-full"
            style={{ backgroundColor: PHASES["hold-in"].color }}
          />
          <span>Hold 4s</span>
        </div>
        <div className="flex flex-col gap-1">
          <div
            className="h-1 rounded-full"
            style={{ backgroundColor: PHASES.exhale.color }}
          />
          <span>Exhale 6s</span>
        </div>
        <div className="flex flex-col gap-1">
          <div
            className="h-1 rounded-full"
            style={{ backgroundColor: PHASES["hold-out"].color }}
          />
          <span>Hold 2s</span>
        </div>
      </div>
    </div>
  );
}
