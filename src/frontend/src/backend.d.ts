import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface MoodEntry {
    date: string;
    mood: bigint;
    note: string;
    timestamp: bigint;
}
export interface UserProfile {
    age: bigint;
    name: string;
    privacyConsent: boolean;
}
export interface StressRecord {
    textScore: bigint;
    questionnaireScore: bigint;
    date: string;
    cameraScore: bigint;
    combinedScore: bigint;
    speechScore: bigint;
    timestamp: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMoodEntry(date: string, mood: bigint, note: string): Promise<void>;
    addStressRecord(date: string, textScore: bigint, speechScore: bigint, cameraScore: bigint, questionnaireScore: bigint, combinedScore: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearAllData(): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getLatestStressScore(): Promise<bigint | null>;
    getMoodEntries(): Promise<Array<MoodEntry>>;
    getRecentMoodEntries(days: bigint): Promise<Array<MoodEntry>>;
    getRecentStressRecords(days: bigint): Promise<Array<StressRecord>>;
    getStressRecords(): Promise<Array<StressRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
