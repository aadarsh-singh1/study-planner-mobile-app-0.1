import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StudentProfile, Subject, StudySession, StudyPlan } from "./types";
import { generateStudySessions } from "./study-utils";

interface StudyContextType {
  profile: StudentProfile | null;
  subjects: Subject[];
  sessions: StudySession[];
  plan: StudyPlan | null;
  isLoading: boolean;
  setProfile: (profile: StudentProfile) => Promise<void>;
  addSubject: (subject: Subject) => Promise<void>;
  updateSubject: (subject: Subject) => Promise<void>;
  deleteSubject: (subjectId: string) => Promise<void>;
  markSessionComplete: (sessionId: string) => Promise<void>;
  generateSchedule: () => Promise<void>;
  resetAllData: () => Promise<void>;
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PROFILE: "study_planner_profile",
  SUBJECTS: "study_planner_subjects",
  SESSIONS: "study_planner_sessions",
  PLAN: "study_planner_plan",
};

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfileState] = useState<StudentProfile | null>(null);
  const [subjects, setSubjectsState] = useState<Subject[]>([]);
  const [sessions, setSessionsState] = useState<StudySession[]>([]);
  const [plan, setPlanState] = useState<StudyPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from AsyncStorage on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [profileData, subjectsData, sessionsData, planData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
        AsyncStorage.getItem(STORAGE_KEYS.SUBJECTS),
        AsyncStorage.getItem(STORAGE_KEYS.SESSIONS),
        AsyncStorage.getItem(STORAGE_KEYS.PLAN),
      ]);

      if (profileData) setProfileState(JSON.parse(profileData));
      if (subjectsData) setSubjectsState(JSON.parse(subjectsData));
      if (sessionsData) setSessionsState(JSON.parse(sessionsData));
      if (planData) setPlanState(JSON.parse(planData));
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const setProfile = async (newProfile: StudentProfile) => {
    try {
      setProfileState(newProfile);
      await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));
    } catch (error) {
      console.error("Error saving profile:", error);
    }
  };

  const addSubject = async (subject: Subject) => {
    try {
      const updatedSubjects = [...subjects, subject];
      setSubjectsState(updatedSubjects);
      await AsyncStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(updatedSubjects));

      // Generate sessions for the new subject
      if (profile) {
        const newSessions = generateStudySessions(subject, profile, sessions);
        const updatedSessions = [...sessions, ...newSessions];
        setSessionsState(updatedSessions);
        await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updatedSessions));
      }
    } catch (error) {
      console.error("Error adding subject:", error);
    }
  };

  const updateSubject = async (updatedSubject: Subject) => {
    try {
      const updatedSubjects = subjects.map((s) => (s.id === updatedSubject.id ? updatedSubject : s));
      setSubjectsState(updatedSubjects);
      await AsyncStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(updatedSubjects));

      // Remove old sessions for this subject and generate new ones
      if (profile) {
        const otherSessions = sessions.filter((s) => s.subjectId !== updatedSubject.id);
        const newSessions = generateStudySessions(updatedSubject, profile, otherSessions);
        const updatedSessions = [...otherSessions, ...newSessions];
        setSessionsState(updatedSessions);
        await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updatedSessions));
      }
    } catch (error) {
      console.error("Error updating subject:", error);
    }
  };

  const deleteSubject = async (subjectId: string) => {
    try {
      const updatedSubjects = subjects.filter((s) => s.id !== subjectId);
      const updatedSessions = sessions.filter((s) => s.subjectId !== subjectId);

      setSubjectsState(updatedSubjects);
      setSessionsState(updatedSessions);

      await AsyncStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(updatedSubjects));
      await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updatedSessions));
    } catch (error) {
      console.error("Error deleting subject:", error);
    }
  };

  const markSessionComplete = async (sessionId: string) => {
    try {
      const updatedSessions = sessions.map((s) =>
        s.id === sessionId
          ? { ...s, completed: true, completedAt: Date.now(), updatedAt: Date.now() }
          : s
      );
      setSessionsState(updatedSessions);
      await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updatedSessions));
    } catch (error) {
      console.error("Error marking session complete:", error);
    }
  };

  const generateSchedule = async () => {
    try {
      if (!profile) return;

      // Clear existing sessions and regenerate
      const newSessions: StudySession[] = [];
      for (const subject of subjects) {
        const subjectSessions = generateStudySessions(subject, profile, newSessions);
        newSessions.push(...subjectSessions);
      }

      setSessionsState(newSessions);
      await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(newSessions));

      // Update plan
      const updatedPlan: StudyPlan = {
        studentId: profile.id,
        subjects,
        sessions: newSessions,
        createdAt: plan?.createdAt || Date.now(),
        updatedAt: Date.now(),
      };
      setPlanState(updatedPlan);
      await AsyncStorage.setItem(STORAGE_KEYS.PLAN, JSON.stringify(updatedPlan));
    } catch (error) {
      console.error("Error generating schedule:", error);
    }
  };

  const resetAllData = async () => {
    try {
      setProfileState(null);
      setSubjectsState([]);
      setSessionsState([]);
      setPlanState(null);

      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.PROFILE),
        AsyncStorage.removeItem(STORAGE_KEYS.SUBJECTS),
        AsyncStorage.removeItem(STORAGE_KEYS.SESSIONS),
        AsyncStorage.removeItem(STORAGE_KEYS.PLAN),
      ]);
    } catch (error) {
      console.error("Error resetting data:", error);
    }
  };

  return (
    <StudyContext.Provider
      value={{
        profile,
        subjects,
        sessions,
        plan,
        isLoading,
        setProfile,
        addSubject,
        updateSubject,
        deleteSubject,
        markSessionComplete,
        generateSchedule,
        resetAllData,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (context === undefined) {
    throw new Error("useStudy must be used within a StudyProvider");
  }
  return context;
}
