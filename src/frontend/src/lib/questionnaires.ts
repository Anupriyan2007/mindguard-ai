export interface QuestionnaireQuestion {
  id: number;
  text: string;
}

export interface QuestionnaireResult {
  score: number;
  severity: string;
  description: string;
  recommendation: string;
  color: string;
}

export const RESPONSE_OPTIONS = [
  { value: 0, label: "Not at all" },
  { value: 1, label: "Several days" },
  { value: 2, label: "More than half the days" },
  { value: 3, label: "Nearly every day" },
];

// PHQ-9: Patient Health Questionnaire (Depression)
export const PHQ9_QUESTIONS: QuestionnaireQuestion[] = [
  { id: 1, text: "Little interest or pleasure in doing things" },
  { id: 2, text: "Feeling down, depressed, or hopeless" },
  { id: 3, text: "Trouble falling or staying asleep, or sleeping too much" },
  { id: 4, text: "Feeling tired or having little energy" },
  { id: 5, text: "Poor appetite or overeating" },
  {
    id: 6,
    text: "Feeling bad about yourself — or that you are a failure, or have let yourself or your family down",
  },
  {
    id: 7,
    text: "Trouble concentrating on things, such as reading the newspaper or watching television",
  },
  {
    id: 8,
    text: "Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
  },
  {
    id: 9,
    text: "Thoughts that you would be better off dead or of hurting yourself in some way",
  },
];

export function scorePHQ9(answers: number[]): QuestionnaireResult {
  const score = answers.reduce((sum, val) => sum + val, 0);

  if (score <= 4) {
    return {
      score,
      severity: "Minimal Depression",
      description:
        "Your responses suggest minimal or no depression symptoms at this time.",
      recommendation:
        "Continue your current routine. Preventive self-care like regular exercise and social connection can help maintain your wellbeing.",
      color: "green",
    };
  }
  if (score <= 9) {
    return {
      score,
      severity: "Mild Depression",
      description:
        "Your responses indicate mild depressive symptoms that may be affecting daily functioning.",
      recommendation:
        "Consider watchful waiting and engage in regular physical activity, adequate sleep, and social connection. Discuss with a healthcare provider if symptoms persist.",
      color: "yellow",
    };
  }
  if (score <= 14) {
    return {
      score,
      severity: "Moderate Depression",
      description:
        "Your responses suggest moderate depressive symptoms that likely require attention.",
      recommendation:
        "We recommend scheduling an appointment with a mental health professional. Cognitive-behavioral therapy (CBT) and/or medication may be beneficial.",
      color: "orange",
    };
  }
  if (score <= 19) {
    return {
      score,
      severity: "Moderately Severe Depression",
      description:
        "Your responses indicate moderately severe depression that is significantly impacting your quality of life.",
      recommendation:
        "Please consult a mental health professional as soon as possible. A combination of therapy and medication is often most effective at this level.",
      color: "red",
    };
  }
  return {
    score,
    severity: "Severe Depression",
    description:
      "Your responses suggest severe depression requiring immediate professional attention.",
    recommendation:
      "Please seek immediate professional help. Contact your healthcare provider, a mental health professional, or a crisis helpline right away.",
    color: "red",
  };
}

// Normalize PHQ-9 score to 0-100 (max score is 27)
export function normalizePHQ9(score: number): number {
  return Math.round((score / 27) * 100);
}

// GAD-7: Generalized Anxiety Disorder Scale
export const GAD7_QUESTIONS: QuestionnaireQuestion[] = [
  { id: 1, text: "Feeling nervous, anxious, or on edge" },
  { id: 2, text: "Not being able to stop or control worrying" },
  { id: 3, text: "Worrying too much about different things" },
  { id: 4, text: "Trouble relaxing" },
  { id: 5, text: "Being so restless that it is hard to sit still" },
  { id: 6, text: "Becoming easily annoyed or irritable" },
  { id: 7, text: "Feeling afraid, as if something awful might happen" },
];

export function scoreGAD7(answers: number[]): QuestionnaireResult {
  const score = answers.reduce((sum, val) => sum + val, 0);

  if (score <= 4) {
    return {
      score,
      severity: "Minimal Anxiety",
      description:
        "Your responses suggest minimal anxiety symptoms at this time.",
      recommendation:
        "Your anxiety levels appear to be within a normal range. Continue practicing healthy habits and stress management techniques.",
      color: "green",
    };
  }
  if (score <= 9) {
    return {
      score,
      severity: "Mild Anxiety",
      description:
        "Your responses indicate mild anxiety symptoms that may benefit from self-care strategies.",
      recommendation:
        "Try relaxation techniques such as deep breathing, progressive muscle relaxation, or mindfulness meditation. Monitor for changes.",
      color: "yellow",
    };
  }
  if (score <= 14) {
    return {
      score,
      severity: "Moderate Anxiety",
      description:
        "Your responses suggest moderate anxiety that is likely affecting your daily functioning.",
      recommendation:
        "Consider consulting a mental health professional. Therapy (particularly CBT) is highly effective for anxiety at this level.",
      color: "orange",
    };
  }
  return {
    score,
    severity: "Severe Anxiety",
    description:
      "Your responses indicate severe anxiety requiring professional evaluation.",
    recommendation:
      "Please seek professional help as soon as possible. Severe anxiety is treatable, and a mental health professional can provide effective interventions.",
    color: "red",
  };
}

// Normalize GAD-7 score to 0-100 (max score is 21)
export function normalizeGAD7(score: number): number {
  return Math.round((score / 21) * 100);
}

export function combineQuestionnaireScores(
  phq9Score: number | null,
  gad7Score: number | null,
): number {
  const scores: number[] = [];
  if (phq9Score !== null) scores.push(normalizePHQ9(phq9Score));
  if (gad7Score !== null) scores.push(normalizeGAD7(gad7Score));
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
}
