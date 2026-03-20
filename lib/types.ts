// Data types for Study Planner app

export type GradeLevel = "elementary" | "middle" | "high" | "college";

export interface StudentProfile {
  id: string;
  name: string;
  gradeLevel: GradeLevel;
  schoolStartTime: string; // HH:mm format
  schoolEndTime: string; // HH:mm format
  weekendDays: number[]; // 0-6, where 0=Sunday
  createdAt: number;
  updatedAt: number;
}

export interface Subject {
  id: string;
  name: string;
  color: string; // hex color
  studyDuration: number; // minutes
  frequency: "daily" | "3x/week" | "2x/week" | "weekly";
  createdAt: number;
  updatedAt: number;
}

export interface StudySession {
  id: string;
  subjectId: string;
  dayOfWeek: number; // 0-6
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  completed: boolean;
  completedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface StudyPlan {
  studentId: string;
  subjects: Subject[];
  sessions: StudySession[];
  createdAt: number;
  updatedAt: number;
}

// Study recommendations by grade level
export const STUDY_RECOMMENDATIONS: Record<GradeLevel, { minHours: number; maxHours: number; description: string }> = {
  elementary: {
    minHours: 0.5,
    maxHours: 1,
    description: "30-60 min/day, focus on homework completion",
  },
  middle: {
    minHours: 1,
    maxHours: 2,
    description: "1-2 hours/day, introduce subject-specific study",
  },
  high: {
    minHours: 2,
    maxHours: 3,
    description: "2-3 hours/day, prepare for exams",
  },
  college: {
    minHours: 3,
    maxHours: 4,
    description: "3-4 hours/day, independent learning and research",
  },
};

// Subject color presets
export const SUBJECT_COLORS = {
  math: "#3B82F6",
  science: "#8B5CF6",
  language: "#EC4899",
  history: "#F97316",
  arts: "#06B6D4",
  sports: "#10B981",
  other: "#6B7280",
} as const;

export type SubjectColorKey = keyof typeof SUBJECT_COLORS;
