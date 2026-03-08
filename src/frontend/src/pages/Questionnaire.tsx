import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GAD7_QUESTIONS,
  PHQ9_QUESTIONS,
  RESPONSE_OPTIONS,
  normalizeGAD7,
  normalizePHQ9,
  scoreGAD7,
  scorePHQ9,
} from "@/lib/questionnaires";
import {
  AlertTriangle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Save,
} from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";

interface QuestionnaireProps {
  onScoresSaved: (
    phq9: number | null,
    gad7: number | null,
    combined: number,
  ) => void;
  isSaving: boolean;
}

const SEVERITY_COLORS: Record<string, string> = {
  green:
    "border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-950/20",
  yellow:
    "border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/20",
  orange:
    "border-orange-300 bg-orange-50 dark:border-orange-700 dark:bg-orange-950/20",
  red: "border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-950/20",
};

const SEVERITY_TEXT: Record<string, string> = {
  green: "text-green-700 dark:text-green-400",
  yellow: "text-amber-700 dark:text-amber-400",
  orange: "text-orange-700 dark:text-orange-400",
  red: "text-red-700 dark:text-red-400",
};

interface QuestionnaireFormProps {
  questions: typeof PHQ9_QUESTIONS;
  answers: number[];
  onAnswer: (index: number, value: number) => void;
  onReset: () => void;
  onSubmit: () => void;
  isCompleted: boolean;
  result: ReturnType<typeof scorePHQ9> | null;
  onSave?: () => void;
  isSaving?: boolean;
  type: "PHQ-9" | "GAD-7";
  maxScore: number;
}

function QuestionnaireForm({
  questions,
  answers,
  onAnswer,
  onReset,
  onSubmit,
  isCompleted,
  result,
  onSave,
  isSaving,
  type,
  maxScore,
}: QuestionnaireFormProps) {
  const [currentQ, setCurrentQ] = useState(0);
  const answeredCount = answers.filter((a) => a !== -1).length;
  const progress = (answeredCount / questions.length) * 100;
  const isAllAnswered = answeredCount === questions.length;

  const question = questions[currentQ];
  const currentAnswer = answers[currentQ];

  const handleNext = () => {
    if (currentQ < questions.length - 1) setCurrentQ(currentQ + 1);
  };
  const handlePrev = () => {
    if (currentQ > 0) setCurrentQ(currentQ - 1);
  };

  if (isCompleted && result) {
    return (
      <div className="space-y-6 animate-fade-in">
        {/* Result card */}
        <Card className={`border-2 ${SEVERITY_COLORS[result.color]}`}>
          <CardContent className="pt-6 pb-6 space-y-4">
            <div className="flex items-center gap-3">
              {result.color === "green" ? (
                <CheckCircle className="w-8 h-8 text-green-500" />
              ) : (
                <AlertTriangle
                  className={`w-8 h-8 ${SEVERITY_TEXT[result.color]}`}
                />
              )}
              <div>
                <div
                  className={`text-lg font-bold font-display ${SEVERITY_TEXT[result.color]}`}
                >
                  {result.severity}
                </div>
                <div className="text-sm text-muted-foreground">
                  Score:{" "}
                  <strong className={SEVERITY_TEXT[result.color]}>
                    {result.score}/{maxScore}
                  </strong>
                </div>
              </div>
            </div>

            <p className="text-sm text-foreground leading-relaxed">
              {result.description}
            </p>

            <div className="p-3 rounded-xl bg-background/60 border border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                Recommendation
              </p>
              <p className="text-xs text-foreground leading-relaxed">
                {result.recommendation}
              </p>
            </div>

            {/* Score bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Score Visualization</span>
                <span>
                  {result.score}/{maxScore}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    result.color === "green"
                      ? "bg-green-500"
                      : result.color === "yellow"
                        ? "bg-amber-500"
                        : result.color === "orange"
                          ? "bg-orange-500"
                          : "bg-red-500"
                  }`}
                  style={{ width: `${(result.score / maxScore) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>Minimal</span>
                <span>Mild</span>
                <span>Moderate</span>
                <span>Severe</span>
              </div>
            </div>

            {/* Disclaimer */}
            <p className="text-[11px] text-muted-foreground italic">
              ⚕️ This is not a clinical diagnosis. These results are for
              informational purposes only. Please consult a qualified mental
              health professional for diagnosis and treatment.
            </p>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onReset} className="gap-2">
            <RotateCcw className="w-4 h-4" />
            Retake
          </Button>
          {onSave && (
            <Button onClick={onSave} disabled={isSaving} className="gap-2">
              <Save className="w-4 h-4" />
              {isSaving ? "Saving..." : "Save Results"}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            Question {currentQ + 1} of {questions.length}
          </span>
          <span>{answeredCount} answered</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question navigation pills */}
      <div className="flex flex-wrap gap-1.5">
        {questions.map((_, i) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: question pills are positional
            key={i}
            type="button"
            onClick={() => setCurrentQ(i)}
            className={`w-7 h-7 rounded-full text-xs font-medium transition-all ${
              i === currentQ
                ? "bg-primary text-primary-foreground shadow-sm"
                : answers[i] !== -1
                  ? "bg-accent text-accent-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Current question */}
      <Card className="animate-fade-in">
        <CardContent className="pt-6 pb-6 space-y-6">
          <div>
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              {type} — Question {currentQ + 1}
            </div>
            <p className="text-sm font-medium text-foreground leading-relaxed">
              Over the last 2 weeks, how often have you been bothered by:
            </p>
            <p className="text-base font-semibold text-foreground mt-2 leading-relaxed">
              {question.text}
            </p>
          </div>

          <RadioGroup
            value={currentAnswer !== -1 ? String(currentAnswer) : undefined}
            onValueChange={(val) => {
              onAnswer(currentQ, Number(val));
            }}
            className="space-y-2"
          >
            {RESPONSE_OPTIONS.map((opt) => (
              <div
                key={opt.value}
                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors
                  ${
                    currentAnswer === opt.value
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/40 hover:bg-muted/50"
                  }`}
                onClick={() => onAnswer(currentQ, opt.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && onAnswer(currentQ, opt.value)
                }
              >
                <RadioGroupItem
                  value={String(opt.value)}
                  id={`${type}-${currentQ}-${opt.value}`}
                />
                <Label
                  htmlFor={`${type}-${currentQ}-${opt.value}`}
                  className="cursor-pointer text-sm flex-1"
                >
                  <span className="font-medium">{opt.label}</span>
                  <span className="text-muted-foreground ml-2">
                    ({opt.value} pts)
                  </span>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrev}
          disabled={currentQ === 0}
          className="gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </Button>

        {currentQ < questions.length - 1 ? (
          <Button
            onClick={handleNext}
            disabled={currentAnswer === -1}
            className="gap-2"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            data-ocid="questionnaire.submit.button"
            onClick={onSubmit}
            disabled={!isAllAnswered}
            className="gap-2 bg-primary"
          >
            <CheckCircle className="w-4 h-4" />
            View Results
          </Button>
        )}
      </div>
    </div>
  );
}

export function Questionnaire({ onScoresSaved, isSaving }: QuestionnaireProps) {
  const [phq9Answers, setPHQ9Answers] = useState<number[]>(
    Array(PHQ9_QUESTIONS.length).fill(-1),
  );
  const [gad7Answers, setGAD7Answers] = useState<number[]>(
    Array(GAD7_QUESTIONS.length).fill(-1),
  );
  const [phq9Result, setPHQ9Result] = useState<ReturnType<
    typeof scorePHQ9
  > | null>(null);
  const [gad7Result, setGAD7Result] = useState<ReturnType<
    typeof scoreGAD7
  > | null>(null);
  const [activeTab, setActiveTab] = useState("phq9");

  const handlePHQ9Answer = (index: number, value: number) => {
    const updated = [...phq9Answers];
    updated[index] = value;
    setPHQ9Answers(updated);
  };

  const handleGAD7Answer = (index: number, value: number) => {
    const updated = [...gad7Answers];
    updated[index] = value;
    setGAD7Answers(updated);
  };

  const handlePHQ9Submit = () => {
    const result = scorePHQ9(
      phq9Answers
        .filter((a) => a !== -1)
        .concat(
          Array(
            Math.max(
              0,
              PHQ9_QUESTIONS.length -
                phq9Answers.filter((a) => a !== -1).length,
            ),
          ).fill(0),
        ),
    );
    setPHQ9Result(result);
  };

  const handleGAD7Submit = () => {
    const result = scoreGAD7(
      gad7Answers
        .filter((a) => a !== -1)
        .concat(
          Array(
            Math.max(
              0,
              GAD7_QUESTIONS.length -
                gad7Answers.filter((a) => a !== -1).length,
            ),
          ).fill(0),
        ),
    );
    setGAD7Result(result);
  };

  const handleSave = async () => {
    const phq9Score = phq9Result?.score ?? null;
    const gad7Score = gad7Result?.score ?? null;
    const normalizedPhq9 = phq9Score !== null ? normalizePHQ9(phq9Score) : 0;
    const normalizedGad7 = gad7Score !== null ? normalizeGAD7(gad7Score) : 0;
    const combined =
      phq9Score !== null && gad7Score !== null
        ? Math.round((normalizedPhq9 + normalizedGad7) / 2)
        : phq9Score !== null
          ? normalizedPhq9
          : normalizedGad7;
    await onScoresSaved(phq9Score, gad7Score, combined);
    toast.success("Questionnaire results saved to your history.");
  };

  const canSave = phq9Result !== null || gad7Result !== null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">
          Mental Health Questionnaire
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Validated clinical screening tools for depression and anxiety
        </p>
      </div>

      {/* Disclaimer */}
      <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/20">
        <CardContent className="pt-4 pb-4">
          <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
            <strong>⚕️ Clinical Disclaimer:</strong> The PHQ-9 and GAD-7 are
            validated screening tools used by healthcare professionals, but they
            are NOT a substitute for professional diagnosis. Results are for
            self-awareness only. If you are in crisis, please contact emergency
            services or a crisis helpline.
          </p>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 w-full max-w-sm">
          <TabsTrigger
            data-ocid="questionnaire.phq9.tab"
            value="phq9"
            className="gap-2"
          >
            PHQ-9
            <Badge
              variant="outline"
              className="text-[10px] hidden sm:inline-flex"
            >
              Depression
            </Badge>
          </TabsTrigger>
          <TabsTrigger
            data-ocid="questionnaire.gad7.tab"
            value="gad7"
            className="gap-2"
          >
            GAD-7
            <Badge
              variant="outline"
              className="text-[10px] hidden sm:inline-flex"
            >
              Anxiety
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="phq9" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <QuestionnaireForm
                questions={PHQ9_QUESTIONS}
                answers={phq9Answers}
                onAnswer={handlePHQ9Answer}
                onReset={() => {
                  setPHQ9Answers(Array(PHQ9_QUESTIONS.length).fill(-1));
                  setPHQ9Result(null);
                }}
                onSubmit={handlePHQ9Submit}
                isCompleted={phq9Result !== null}
                result={phq9Result}
                onSave={canSave ? handleSave : undefined}
                isSaving={isSaving}
                type="PHQ-9"
                maxScore={27}
              />
            </div>
            <div>
              <Card className="bg-muted/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    About PHQ-9
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs text-muted-foreground">
                  <p>
                    The Patient Health Questionnaire-9 (PHQ-9) is a multipurpose
                    instrument for screening, diagnosing, monitoring, and
                    measuring the severity of depression.
                  </p>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-green-500 font-medium">0–4</span>
                      <span>Minimal</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-amber-500 font-medium">5–9</span>
                      <span>Mild</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-orange-500 font-medium">10–14</span>
                      <span>Moderate</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-red-400 font-medium">15–19</span>
                      <span>Mod. Severe</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-red-600 font-medium">20–27</span>
                      <span>Severe</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="gad7" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <QuestionnaireForm
                questions={GAD7_QUESTIONS}
                answers={gad7Answers}
                onAnswer={handleGAD7Answer}
                onReset={() => {
                  setGAD7Answers(Array(GAD7_QUESTIONS.length).fill(-1));
                  setGAD7Result(null);
                }}
                onSubmit={handleGAD7Submit}
                isCompleted={gad7Result !== null}
                result={gad7Result}
                onSave={canSave ? handleSave : undefined}
                isSaving={isSaving}
                type="GAD-7"
                maxScore={21}
              />
            </div>
            <div>
              <Card className="bg-muted/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    About GAD-7
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs text-muted-foreground">
                  <p>
                    The Generalized Anxiety Disorder 7-item (GAD-7) scale is a
                    validated tool used to screen for and assess the severity of
                    generalized anxiety disorder.
                  </p>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-green-500 font-medium">0–4</span>
                      <span>Minimal</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-amber-500 font-medium">5–9</span>
                      <span>Mild</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-orange-500 font-medium">10–14</span>
                      <span>Moderate</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-red-600 font-medium">15–21</span>
                      <span>Severe</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
