import { describe, it, expect } from "vitest";
import {
  timeToMinutes,
  minutesToTime,
  isWithinSchoolHours,
  getAvailableSlots,
  generateStudySessions,
  getDayName,
  getDayAbbr,
  calculateWeeklyHours,
} from "../study-utils";
import { StudentProfile, Subject } from "../types";

describe("Study Utils", () => {
  describe("timeToMinutes", () => {
    it("should convert time string to minutes", () => {
      expect(timeToMinutes("08:00")).toBe(480); // 8 * 60
      expect(timeToMinutes("15:30")).toBe(930); // 15 * 60 + 30
      expect(timeToMinutes("00:00")).toBe(0);
      expect(timeToMinutes("23:59")).toBe(1439);
    });
  });

  describe("minutesToTime", () => {
    it("should convert minutes to time string", () => {
      expect(minutesToTime(480)).toBe("08:00");
      expect(minutesToTime(930)).toBe("15:30");
      expect(minutesToTime(0)).toBe("00:00");
      expect(minutesToTime(1439)).toBe("23:59");
    });
  });

  describe("isWithinSchoolHours", () => {
    it("should detect if time slot is within school hours", () => {
      const schoolStart = "08:00";
      const schoolEnd = "15:00";

      // Completely within school hours
      expect(isWithinSchoolHours("09:00", "10:00", schoolStart, schoolEnd)).toBe(true);

      // Completely outside school hours
      expect(isWithinSchoolHours("06:00", "07:00", schoolStart, schoolEnd)).toBe(false);
      expect(isWithinSchoolHours("16:00", "17:00", schoolStart, schoolEnd)).toBe(false);

      // Overlapping with school hours
      expect(isWithinSchoolHours("07:00", "09:00", schoolStart, schoolEnd)).toBe(true);
      expect(isWithinSchoolHours("14:00", "16:00", schoolStart, schoolEnd)).toBe(true);
    });
  });

  describe("getAvailableSlots", () => {
    const profile: StudentProfile = {
      id: "test-student",
      name: "Test Student",
      gradeLevel: "high",
      schoolStartTime: "08:00",
      schoolEndTime: "15:00",
      weekendDays: [0, 6],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    it("should return empty array for weekend days", () => {
      const slots = getAvailableSlots(0, profile, 60, []); // Sunday
      expect(slots.length).toBe(0);

      const slots2 = getAvailableSlots(6, profile, 60, []); // Saturday
      expect(slots2.length).toBe(0);
    });

    it("should find available slots before and after school", () => {
      const slots = getAvailableSlots(1, profile, 60, []); // Monday
      expect(slots.length).toBeGreaterThan(0);

      // Check that slots are before 08:00 or after 15:00
      slots.forEach((slot) => {
        const startMin = timeToMinutes(slot.startTime);
        const endMin = timeToMinutes(slot.endTime);
        const schoolStart = timeToMinutes(profile.schoolStartTime);
        const schoolEnd = timeToMinutes(profile.schoolEndTime);

        // Should not overlap with school hours
        expect(endMin <= schoolStart || startMin >= schoolEnd).toBe(true);
      });
    });

    it("should avoid conflicting with existing sessions", () => {
      const existingSession = {
        id: "session-1",
        subjectId: "subject-1",
        dayOfWeek: 1,
        startTime: "06:00",
        endTime: "07:00",
        completed: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const slots = getAvailableSlots(1, profile, 60, [existingSession]);

      // The 06:00-07:00 slot should not be available
      const hasConflict = slots.some((slot) => slot.startTime === "06:00");
      expect(hasConflict).toBe(false);
    });
  });

  describe("generateStudySessions", () => {
    const profile: StudentProfile = {
      id: "test-student",
      name: "Test Student",
      gradeLevel: "high",
      schoolStartTime: "08:00",
      schoolEndTime: "15:00",
      weekendDays: [0, 6],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    it("should generate daily sessions", () => {
      const subject: Subject = {
        id: "math",
        name: "Mathematics",
        color: "#3B82F6",
        studyDuration: 60,
        frequency: "daily",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const sessions = generateStudySessions(subject, profile, []);

      // Should generate 5 sessions (Mon-Fri, excluding weekends)
      expect(sessions.length).toBe(5);
      expect(sessions.every((s) => s.subjectId === "math")).toBe(true);
    });

    it("should generate 3x/week sessions", () => {
      const subject: Subject = {
        id: "science",
        name: "Science",
        color: "#8B5CF6",
        studyDuration: 60,
        frequency: "3x/week",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const sessions = generateStudySessions(subject, profile, []);

      // Should generate 3 sessions (Mon, Wed, Fri)
      expect(sessions.length).toBe(3);
    });

    it("should generate 2x/week sessions", () => {
      const subject: Subject = {
        id: "history",
        name: "History",
        color: "#F97316",
        studyDuration: 60,
        frequency: "2x/week",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const sessions = generateStudySessions(subject, profile, []);

      // Should generate 2 sessions (Mon, Thu)
      expect(sessions.length).toBe(2);
    });

    it("should generate weekly sessions", () => {
      const subject: Subject = {
        id: "art",
        name: "Art",
        color: "#06B6D4",
        studyDuration: 60,
        frequency: "weekly",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const sessions = generateStudySessions(subject, profile, []);

      // Should generate 1 session (Monday)
      expect(sessions.length).toBe(1);
    });
  });

  describe("getDayName", () => {
    it("should return correct day names", () => {
      expect(getDayName(0)).toBe("Sunday");
      expect(getDayName(1)).toBe("Monday");
      expect(getDayName(2)).toBe("Tuesday");
      expect(getDayName(3)).toBe("Wednesday");
      expect(getDayName(4)).toBe("Thursday");
      expect(getDayName(5)).toBe("Friday");
      expect(getDayName(6)).toBe("Saturday");
    });
  });

  describe("getDayAbbr", () => {
    it("should return correct day abbreviations", () => {
      expect(getDayAbbr(0)).toBe("Sun");
      expect(getDayAbbr(1)).toBe("Mon");
      expect(getDayAbbr(2)).toBe("Tue");
      expect(getDayAbbr(3)).toBe("Wed");
      expect(getDayAbbr(4)).toBe("Thu");
      expect(getDayAbbr(5)).toBe("Fri");
      expect(getDayAbbr(6)).toBe("Sat");
    });
  });

  describe("calculateWeeklyHours", () => {
    it("should calculate weekly study hours correctly", () => {
      const dailySubject: Subject = {
        id: "daily",
        name: "Daily",
        color: "#3B82F6",
        studyDuration: 60,
        frequency: "daily",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      expect(calculateWeeklyHours(dailySubject)).toBe(7); // 7 days * 1 hour

      const threeTimesSubject: Subject = {
        id: "3x",
        name: "3x/week",
        color: "#8B5CF6",
        studyDuration: 60,
        frequency: "3x/week",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      expect(calculateWeeklyHours(threeTimesSubject)).toBe(3); // 3 days * 1 hour

      const thirtyMinSubject: Subject = {
        id: "30min",
        name: "30min",
        color: "#06B6D4",
        studyDuration: 30,
        frequency: "daily",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      expect(calculateWeeklyHours(thirtyMinSubject)).toBe(3.5); // 7 days * 0.5 hour
    });
  });
});
