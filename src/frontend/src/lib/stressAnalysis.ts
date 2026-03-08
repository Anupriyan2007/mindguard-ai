export type StressLevel = "Low" | "Moderate" | "High" | "Critical";

export interface StressAnalysisResult {
  score: number; // 0-100
  level: StressLevel;
  explanation: string;
  matchedKeywords: { word: string; weight: number; category: string }[];
}

// Keyword categories with weights
const CRISIS_WORDS = {
  weight: 4,
  category: "Crisis",
  words: [
    "suicide",
    "suicidal",
    "kill myself",
    "end my life",
    "don't want to live",
    "want to die",
    "self-harm",
    "hurt myself",
    "worthless",
    "hopeless",
    "no point",
    "give up",
    "can't go on",
    "unbearable",
    "crisis",
  ],
};

const HIGH_STRESS_WORDS = {
  weight: 3,
  category: "High Stress",
  words: [
    "overwhelmed",
    "terrified",
    "panic",
    "panicking",
    "breakdown",
    "collapse",
    "desperate",
    "exhausted",
    "burnout",
    "paralyzed",
    "unbearable",
    "trauma",
    "nightmare",
    "dread",
    "catastrophe",
    "disaster",
    "failing",
    "spiraling",
    "losing control",
    "can't cope",
    "falling apart",
    "breaking down",
  ],
};

const MODERATE_STRESS_WORDS = {
  weight: 2,
  category: "Moderate Stress",
  words: [
    "stressed",
    "anxious",
    "anxiety",
    "worried",
    "worry",
    "frustrated",
    "struggling",
    "difficult",
    "hard time",
    "pressure",
    "tense",
    "tension",
    "nervous",
    "fear",
    "afraid",
    "scared",
    "upset",
    "angry",
    "anger",
    "irritated",
    "depressed",
    "depression",
    "sad",
    "grief",
    "lonely",
    "isolated",
    "insomnia",
    "sleepless",
    "can't sleep",
    "tired",
    "fatigued",
    "overwhelm",
    "deadline",
    "conflict",
    "argument",
    "argument",
    "fight",
  ],
};

const MILD_STRESS_WORDS = {
  weight: 1,
  category: "Mild Concern",
  words: [
    "busy",
    "hectic",
    "rushed",
    "late",
    "behind",
    "distracted",
    "unfocused",
    "uncertain",
    "unsure",
    "confused",
    "bored",
    "unmotivated",
    "procrastinating",
    "overthinking",
    "restless",
    "uncomfortable",
    "awkward",
    "annoyed",
    "impatient",
    "bothered",
    "distressed",
    "worried about",
    "concerned",
  ],
};

const POSITIVE_WORDS = {
  weight: -1,
  category: "Positive",
  words: [
    "happy",
    "grateful",
    "thankful",
    "calm",
    "relaxed",
    "peaceful",
    "content",
    "excited",
    "motivated",
    "hopeful",
    "confident",
    "proud",
    "joyful",
    "great",
    "wonderful",
    "excellent",
    "good",
    "better",
    "improving",
    "progress",
    "managed",
    "coped",
    "accomplished",
    "achieved",
    "support",
    "helped",
    "breathing",
    "meditation",
    "exercise",
    "walk",
    "laugh",
    "smile",
  ],
};

const ALL_CATEGORIES = [
  CRISIS_WORDS,
  HIGH_STRESS_WORDS,
  MODERATE_STRESS_WORDS,
  MILD_STRESS_WORDS,
  POSITIVE_WORDS,
];

export function analyzeStressText(text: string): StressAnalysisResult {
  const normalizedText = text.toLowerCase();
  const matched: StressAnalysisResult["matchedKeywords"] = [];
  let rawScore = 0;

  for (const category of ALL_CATEGORIES) {
    for (const word of category.words) {
      const regex = new RegExp(
        `\\b${word.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`,
        "gi",
      );
      const matches = normalizedText.match(regex);
      if (matches) {
        rawScore += category.weight * matches.length;
        matched.push({
          word,
          weight: category.weight,
          category: category.category,
        });
      }
    }
  }

  // Normalize to 0-100
  // Max reasonable raw score ~30 (someone expressing extreme distress)
  const MAX_RAW = 30;
  const normalizedScore = Math.min(
    100,
    Math.max(0, Math.round((Math.max(0, rawScore) / MAX_RAW) * 100)),
  );

  let level: StressLevel;
  let explanation: string;

  if (normalizedScore <= 25) {
    level = "Low";
    explanation =
      "Your text indicates minimal stress indicators. You seem to be managing well emotionally.";
  } else if (normalizedScore <= 50) {
    level = "Moderate";
    explanation =
      "Your text shows some stress indicators. Consider taking short breaks and practicing mindfulness.";
  } else if (normalizedScore <= 75) {
    level = "High";
    explanation =
      "Your text reflects significant stress. It's important to prioritize self-care and seek support if needed.";
  } else {
    level = "Critical";
    explanation =
      "Your text suggests you may be experiencing a mental health crisis. Please reach out to a mental health professional or crisis helpline immediately.";
  }

  return {
    score: normalizedScore,
    level,
    explanation,
    matchedKeywords: matched,
  };
}

export function getStressColor(level: StressLevel): string {
  switch (level) {
    case "Low":
      return "text-stress-low";
    case "Moderate":
      return "text-stress-moderate";
    case "High":
      return "text-stress-high";
    case "Critical":
      return "text-stress-critical";
  }
}

export function getStressBgColor(level: StressLevel): string {
  switch (level) {
    case "Low":
      return "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800";
    case "Moderate":
      return "bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800";
    case "High":
      return "bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-800";
    case "Critical":
      return "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800";
  }
}

export function getStressHexColor(score: number): string {
  if (score <= 30) return "#22c55e";
  if (score <= 60) return "#f59e0b";
  if (score <= 80) return "#f97316";
  return "#ef4444";
}

export function getStressLevelFromScore(score: number): StressLevel {
  if (score <= 25) return "Low";
  if (score <= 50) return "Moderate";
  if (score <= 75) return "High";
  return "Critical";
}
