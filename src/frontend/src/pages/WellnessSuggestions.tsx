import { BreathingExercise } from "@/components/BreathingExercise";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getStressLevelFromScore } from "@/lib/stressAnalysis";
import { AlertTriangle, Heart, MessageSquare, Phone, Wind } from "lucide-react";
import React from "react";

interface WellnessSuggestionsProps {
  stressScore: number;
}

interface WellnessCard {
  icon: string;
  title: string;
  desc: string;
  detail: string;
  time: string;
}

function getWellnessCards(score: number): WellnessCard[] {
  if (score <= 30) {
    return [
      {
        icon: "🧘",
        title: "Morning Meditation",
        desc: "Start each day with 10 minutes of mindful breathing",
        detail:
          "Find a quiet spot, close your eyes, and focus on your breath. When thoughts arise, gently return focus.",
        time: "10 min",
      },
      {
        icon: "🚶",
        title: "Nature Walk",
        desc: "A 30-minute walk in nature boosts mood and creativity",
        detail:
          "Step outside and take a gentle walk. Notice sights, sounds, and sensations. No phone required.",
        time: "30 min",
      },
      {
        icon: "📝",
        title: "Gratitude Journal",
        desc: "Write 3 things you're grateful for each day",
        detail:
          "This practice shifts focus to the positive and builds long-term resilience and happiness.",
        time: "5 min",
      },
      {
        icon: "💧",
        title: "Hydration Check",
        desc: "Drink 8 glasses of water throughout the day",
        detail:
          "Dehydration can affect mood and cognitive function. Set reminders to stay hydrated.",
        time: "All day",
      },
      {
        icon: "😴",
        title: "Sleep Hygiene",
        desc: "Maintain consistent sleep and wake times",
        detail:
          "Aim for 7-9 hours of quality sleep. Avoid screens 1 hour before bed.",
        time: "Nightly",
      },
      {
        icon: "🎵",
        title: "Mood Music",
        desc: "Listen to uplifting or calming music for 20 minutes",
        detail:
          "Create a playlist of songs that make you feel good. Music has powerful effects on emotional state.",
        time: "20 min",
      },
    ];
  }
  if (score <= 60) {
    return [
      {
        icon: "🌬️",
        title: "Box Breathing",
        desc: "Practice 4-4-4-4 breathing to calm your nervous system",
        detail:
          "Inhale 4s → Hold 4s → Exhale 4s → Hold 4s. Repeat 5-10 cycles. Activates parasympathetic response.",
        time: "5 min",
      },
      {
        icon: "🧘",
        title: "Progressive Muscle Relaxation",
        desc: "Systematically tense and release muscle groups",
        detail:
          "Start from toes, tense each muscle group for 5s then release. Works through the whole body.",
        time: "15 min",
      },
      {
        icon: "📵",
        title: "Mindful Break",
        desc: "Take a 15-minute break from screens and work",
        detail:
          "Step away from all devices. Stretch, look out a window, or simply sit with your thoughts.",
        time: "15 min",
      },
      {
        icon: "☕",
        title: "Mindful Tea/Coffee",
        desc: "Prepare and enjoy a warm drink with full attention",
        detail:
          "Focus entirely on the process: the aroma, warmth, taste. A simple mindfulness practice.",
        time: "10 min",
      },
      {
        icon: "🚶",
        title: "Movement Break",
        desc: "10-minute walk to clear your head",
        detail:
          "Physical movement reduces cortisol and boosts endorphins. Even a short walk makes a difference.",
        time: "10 min",
      },
      {
        icon: "📞",
        title: "Connect with Someone",
        desc: "Call or text a supportive friend or family member",
        detail:
          "Social connection is a powerful stress buffer. Reach out to someone you trust.",
        time: "Anytime",
      },
    ];
  }
  if (score <= 80) {
    return [
      {
        icon: "🚨",
        title: "Immediate Pause",
        desc: "Stop what you're doing and take 5 slow, deep breaths",
        detail:
          "Breathe in for 4 counts, hold for 2, out for 8. This immediately reduces physical stress response.",
        time: "2 min",
      },
      {
        icon: "🗣️",
        title: "Talk to Someone",
        desc: "Reach out to a trusted person about what you're experiencing",
        detail:
          "Sharing stress reduces its power. Choose someone who listens without judgment.",
        time: "Urgent",
      },
      {
        icon: "✍️",
        title: "Stress Dump",
        desc: "Write everything stressful on paper to externalize it",
        detail:
          "Write it all down without editing. Getting worries out of your head onto paper provides relief.",
        time: "10 min",
      },
      {
        icon: "🏃",
        title: "Physical Release",
        desc: "Any form of vigorous physical activity to burn stress hormones",
        detail:
          "Exercise metabolizes stress hormones. Even 10 minutes of activity reduces cortisol significantly.",
        time: "10-30 min",
      },
      {
        icon: "🎯",
        title: "Problem Reduction",
        desc: "Identify and defer non-urgent stressors",
        detail:
          "Make a list of everything causing stress. Identify what can wait. Focus on just one thing at a time.",
        time: "15 min",
      },
      {
        icon: "🩺",
        title: "Consider Professional Help",
        desc: "Your stress level may benefit from professional support",
        detail:
          "Speaking with a therapist or counselor provides tools and strategies that are highly effective.",
        time: "Schedule",
      },
    ];
  }
  return [
    {
      icon: "📞",
      title: "Crisis Support Line",
      desc: "Call SAMHSA: 1-800-662-4357",
      detail:
        "Available 24/7 for mental health and substance abuse information and treatment referrals.",
      time: "Now",
    },
    {
      icon: "💬",
      title: "Crisis Text Line",
      desc: "Text HOME to 741741",
      detail:
        "Free, 24/7 text-based mental health support. Confidential crisis counseling by text.",
      time: "Now",
    },
    {
      icon: "☎️",
      title: "Suicide Prevention",
      desc: "Call or text 988",
      detail:
        "The 988 Suicide & Crisis Lifeline provides free and confidential support 24/7.",
      time: "Now",
    },
    {
      icon: "🏥",
      title: "Emergency Services",
      desc: "If in immediate danger, call 911",
      detail:
        "If you are in immediate danger of harming yourself or others, call emergency services.",
      time: "Immediate",
    },
  ];
}

function getMeditationContent(score: number): {
  title: string;
  content: string;
} {
  if (score <= 30) {
    return {
      title: "You're Doing Well 🌱",
      content:
        "Your stress levels are in a healthy range. This is a great time to establish mindfulness habits that will sustain your wellbeing long-term. Consider a regular meditation practice — even 10 minutes daily can build significant mental resilience. Explore body scan meditations, loving-kindness practices, or simply focused breathing. Your current state is ideal for deepening these practices.",
    };
  }
  if (score <= 60) {
    return {
      title: "Time for Some Self-Care 🌿",
      content:
        "Your stress is at a moderate level — manageable, but worth addressing proactively. Try guided meditation apps (Calm, Headspace, Insight Timer) or progressive muscle relaxation. The 4-7-8 breathing technique (inhale 4s, hold 7s, exhale 8s) is particularly effective for moderate stress. Remember: stress at this level is normal and responsive to self-care interventions.",
    };
  }
  if (score <= 80) {
    return {
      title: "Focus on Immediate Relief 🌊",
      content:
        "Your stress is elevated and needs attention. Prioritize immediate relief techniques: cold water on your face or wrists activates the dive reflex and slows heart rate. The physiological sigh (double inhale through nose, long exhale through mouth) is the fastest known method to calm the nervous system. Consider reaching out to a mental health professional — high stress responds well to CBT and other evidence-based therapies.",
    };
  }
  return {
    title: "Please Reach Out for Support 🆘",
    content:
      "Your stress score indicates you may be in a crisis state. You don't have to face this alone. Please contact a crisis helpline, trusted person, or mental health professional right away. Crisis counselors are trained to help and are available 24/7. Your wellbeing matters, and help is available.",
  };
}

export function WellnessSuggestions({ stressScore }: WellnessSuggestionsProps) {
  const level = getStressLevelFromScore(stressScore);
  const cards = getWellnessCards(stressScore);
  const meditation = getMeditationContent(stressScore);
  const isCritical = stressScore > 80;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">
          Wellness Suggestions
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Personalized recommendations based on your current stress level
          <span
            className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold
            ${
              level === "Low"
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : level === "Moderate"
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  : level === "High"
                    ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            }`}
          >
            {level} Stress ({stressScore}/100)
          </span>
        </p>
      </div>

      {/* Critical Emergency Panel */}
      {isCritical && (
        <Card
          data-ocid="wellness.emergency.panel"
          className="border-2 border-red-500 bg-red-50 dark:bg-red-950/30 animate-pulse-gentle"
        >
          <CardContent className="pt-6 pb-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-red-700 dark:text-red-400">
                  You Are Not Alone — Help is Available Now
                </h2>
                <p className="text-sm text-red-600 dark:text-red-500">
                  Your responses suggest you may be experiencing a mental health
                  crisis. Please reach out to one of these resources
                  immediately.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800">
                    <Phone className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <div>
                      <p className="text-xs font-bold text-red-700 dark:text-red-400">
                        SAMHSA Helpline
                      </p>
                      <p className="text-sm font-bold text-red-800 dark:text-red-300">
                        1-800-662-4357
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800">
                    <MessageSquare className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <div>
                      <p className="text-xs font-bold text-red-700 dark:text-red-400">
                        Crisis Text Line
                      </p>
                      <p className="text-sm font-bold text-red-800 dark:text-red-300">
                        Text HOME → 741741
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800">
                    <Heart className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <div>
                      <p className="text-xs font-bold text-red-700 dark:text-red-400">
                        Suicide Prevention
                      </p>
                      <p className="text-sm font-bold text-red-800 dark:text-red-300">
                        Call or Text 988
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-red-500 dark:text-red-500 italic">
                  This is not a clinical assessment. If you are in immediate
                  danger, call 911.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Breathing Exercise */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Wind className="w-4 h-4 text-primary" />
              Breathing Exercise
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BreathingExercise />
          </CardContent>
        </Card>

        {/* Meditation Guidance */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Heart className="w-4 h-4 text-primary" />
              {meditation.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-foreground leading-relaxed">
              {meditation.content}
            </p>

            <Separator />

            {/* Wellness Cards */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                Recommended Activities
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {cards.map((card) => (
                  <div
                    key={card.title}
                    className="flex gap-3 p-3 rounded-xl border border-border bg-muted/30 hover:bg-muted/60 transition-colors group"
                  >
                    <span className="text-2xl flex-shrink-0">{card.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                          {card.title}
                        </span>
                        <Badge
                          variant="outline"
                          className="text-[10px] flex-shrink-0 px-1.5 py-0"
                        >
                          {card.time}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                        {card.desc}
                      </p>
                      <p className="text-[10px] text-muted-foreground/70 mt-1 leading-relaxed hidden group-hover:block">
                        {card.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
