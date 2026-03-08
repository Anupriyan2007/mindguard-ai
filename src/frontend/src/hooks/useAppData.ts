import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { useActor } from "./useActor";

export interface MoodEntry {
  date: string;
  mood: 1 | 2 | 3 | 4 | 5;
  note: string;
}

export interface StressHistoryEntry {
  date: string;
  textScore: number;
  speechScore: number;
  cameraScore: number;
  questionnaireScore: number;
  combinedScore: number;
}

export interface UserProfile {
  name: string;
  age: number;
  privacyConsent: boolean;
}

export interface AppState {
  userProfile: UserProfile | null;
  moodHistory: MoodEntry[];
  stressHistory: StressHistoryEntry[];
  latestStressScore: number;
  lastTextStressScore: number | null;
  lastQuestionnaireScore: number | null;
  phq9Score: number | null;
  gad7Score: number | null;
  darkMode: boolean;
}

export function useAppData() {
  const { actor, isFetching } = useActor();
  const queryClient = useQueryClient();

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const stored = localStorage.getItem("mindguard-darkmode");
    if (stored !== null) return stored === "true";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  const [lastTextStressScore, setLastTextStressScore] = useState<number | null>(
    null,
  );
  const [lastQuestionnaireScore, setLastQuestionnaireScore] = useState<
    number | null
  >(null);
  const [phq9Score, setPhq9Score] = useState<number | null>(null);
  const [gad7Score, setGad7Score] = useState<number | null>(null);

  // Apply dark mode to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("mindguard-darkmode", String(darkMode));
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => setDarkMode((d) => !d), []);

  // Fetch user profile
  const { data: userProfile, isLoading: profileLoading } =
    useQuery<UserProfile | null>({
      queryKey: ["userProfile"],
      queryFn: async () => {
        if (!actor) return null;
        const result = await actor.getCallerUserProfile();
        if (!result) return null;
        return {
          name: result.name,
          age: Number(result.age),
          privacyConsent: result.privacyConsent,
        };
      },
      enabled: !!actor && !isFetching,
    });

  // Fetch mood entries
  const { data: moodHistory = [], isLoading: moodLoading } = useQuery<
    MoodEntry[]
  >({
    queryKey: ["moodHistory"],
    queryFn: async () => {
      if (!actor) return [];
      const entries = await actor.getMoodEntries();
      return entries.map((e) => ({
        date: e.date,
        mood: Math.max(1, Math.min(5, Number(e.mood))) as 1 | 2 | 3 | 4 | 5,
        note: e.note,
      }));
    },
    enabled: !!actor && !isFetching,
  });

  // Fetch stress records
  const { data: stressHistory = [], isLoading: stressLoading } = useQuery<
    StressHistoryEntry[]
  >({
    queryKey: ["stressHistory"],
    queryFn: async () => {
      if (!actor) return [];
      const records = await actor.getStressRecords();
      return records.map((r) => ({
        date: r.date,
        textScore: Number(r.textScore),
        speechScore: Number(r.speechScore),
        cameraScore: Number(r.cameraScore),
        questionnaireScore: Number(r.questionnaireScore),
        combinedScore: Number(r.combinedScore),
      }));
    },
    enabled: !!actor && !isFetching,
  });

  // Fetch latest stress score
  const { data: latestStressScoreRaw } = useQuery<bigint | null>({
    queryKey: ["latestStressScore"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getLatestStressScore();
    },
    enabled: !!actor && !isFetching,
  });

  const latestStressScore = latestStressScoreRaw
    ? Number(latestStressScoreRaw)
    : 0;

  // Save profile mutation
  const saveProfileMutation = useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.saveCallerUserProfile({
        name: profile.name,
        age: BigInt(profile.age),
        privacyConsent: profile.privacyConsent,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });

  // Add mood entry mutation
  const addMoodMutation = useMutation({
    mutationFn: async (entry: MoodEntry) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.addMoodEntry(entry.date, BigInt(entry.mood), entry.note);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["moodHistory"] });
    },
  });

  // Add stress record mutation
  const addStressRecordMutation = useMutation({
    mutationFn: async (record: StressHistoryEntry) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.addStressRecord(
        record.date,
        BigInt(record.textScore),
        BigInt(record.speechScore ?? 0),
        BigInt(record.cameraScore ?? 0),
        BigInt(record.questionnaireScore),
        BigInt(record.combinedScore),
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["stressHistory", "latestStressScore"],
      });
    },
  });

  // Clear all data mutation
  const clearAllDataMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      await actor.clearAllData();
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });

  const isLoading = profileLoading || moodLoading || stressLoading;

  return {
    // State
    userProfile: userProfile ?? null,
    moodHistory,
    stressHistory,
    latestStressScore,
    lastTextStressScore,
    lastQuestionnaireScore,
    phq9Score,
    gad7Score,
    darkMode,
    isLoading,
    isActorReady: !!actor && !isFetching,

    // Actions
    toggleDarkMode,
    setDarkMode,
    setLastTextStressScore,
    setLastQuestionnaireScore,
    setPhq9Score,
    setGad7Score,
    saveProfile: saveProfileMutation.mutateAsync,
    isSavingProfile: saveProfileMutation.isPending,
    addMoodEntry: addMoodMutation.mutateAsync,
    isAddingMood: addMoodMutation.isPending,
    addStressRecord: addStressRecordMutation.mutateAsync,
    isAddingStress: addStressRecordMutation.isPending,
    clearAllData: clearAllDataMutation.mutateAsync,
    isClearingData: clearAllDataMutation.isPending,
  };
}
