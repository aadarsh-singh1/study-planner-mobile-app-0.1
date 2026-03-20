import { StudentProfile, Subject, StudySession } from "./types";

/**
 * Convert time string (HH:mm) to minutes since midnight
 */
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * Convert minutes since midnight to time string (HH:mm)
 */
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

/**
 * Check if a time slot is within school hours
 */
export function isWithinSchoolHours(
  startTime: string,
  endTime: string,
  schoolStart: string,
  schoolEnd: string
): boolean {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  const schoolStartMin = timeToMinutes(schoolStart);
  const schoolEndMin = timeToMinutes(schoolEnd);

  // Check if the slot overlaps with school hours
  return start < schoolEndMin && end > schoolStartMin;
}

/**
 * Find available study time slots for a given day
 */
export function getAvailableSlots(
  dayOfWeek: number,
  profile: StudentProfile,
  durationMinutes: number,
  existingSessions: StudySession[]
): Array<{ startTime: string; endTime: string }> {
  const slots: Array<{ startTime: string; endTime: string }> = [];

  // Skip weekends if configured
  if (profile.weekendDays.includes(dayOfWeek)) {
    return slots;
  }

  const schoolStart = timeToMinutes(profile.schoolStartTime);
  const schoolEnd = timeToMinutes(profile.schoolEndTime);

  // Define available study periods (before school, after school)
  const periods = [
    { start: 6 * 60, end: schoolStart }, // Before school (6 AM to school start)
    { start: schoolEnd, end: 22 * 60 }, // After school (school end to 10 PM)
  ];

  // Get existing sessions for this day
  const daySessionsMinutes = existingSessions
    .filter((s) => s.dayOfWeek === dayOfWeek)
    .map((s) => ({
      start: timeToMinutes(s.startTime),
      end: timeToMinutes(s.endTime),
    }));

  // Find available slots in each period
  for (const period of periods) {
    let currentTime = period.start;

    while (currentTime + durationMinutes <= period.end) {
      const slotStart = currentTime;
      const slotEnd = currentTime + durationMinutes;

      // Check if this slot conflicts with existing sessions
      const hasConflict = daySessionsMinutes.some(
        (session) => slotStart < session.end && slotEnd > session.start
      );

      if (!hasConflict) {
        slots.push({
          startTime: minutesToTime(slotStart),
          endTime: minutesToTime(slotEnd),
        });
      }

      currentTime += 30; // Check every 30 minutes
    }
  }

  return slots;
}

/**
 * Generate study sessions for a subject based on frequency
 */
export function generateStudySessions(
  subject: Subject,
  profile: StudentProfile,
  existingSessions: StudySession[]
): StudySession[] {
  const sessions: StudySession[] = [];
  const now = Date.now();

  // Determine which days to schedule
  let daysToSchedule: number[] = [];

  switch (subject.frequency) {
    case "daily":
      daysToSchedule = [0, 1, 2, 3, 4, 5, 6]; // All days
      break;
    case "3x/week":
      daysToSchedule = [1, 3, 5]; // Mon, Wed, Fri
      break;
    case "2x/week":
      daysToSchedule = [1, 4]; // Mon, Thu
      break;
    case "weekly":
      daysToSchedule = [1]; // Monday
      break;
  }

  // Generate sessions for each day
  for (const dayOfWeek of daysToSchedule) {
    const availableSlots = getAvailableSlots(
      dayOfWeek,
      profile,
      subject.studyDuration,
      existingSessions
    );

    if (availableSlots.length > 0) {
      // Use the first available slot
      const slot = availableSlots[0];
      const session: StudySession = {
        id: `${subject.id}-${dayOfWeek}-${now}`,
        subjectId: subject.id,
        dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      sessions.push(session);
      existingSessions.push(session); // Add to existing for conflict checking
    }
  }

  return sessions;
}

/**
 * Get day name from day of week number
 */
export function getDayName(dayOfWeek: number): string {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[dayOfWeek];
}

/**
 * Get abbreviated day name
 */
export function getDayAbbr(dayOfWeek: number): string {
  const abbrs = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return abbrs[dayOfWeek];
}

/**
 * Calculate total study hours for a subject per week
 */
export function calculateWeeklyHours(subject: Subject): number {
  let sessionsPerWeek = 0;

  switch (subject.frequency) {
    case "daily":
      sessionsPerWeek = 7;
      break;
    case "3x/week":
      sessionsPerWeek = 3;
      break;
    case "2x/week":
      sessionsPerWeek = 2;
      break;
    case "weekly":
      sessionsPerWeek = 1;
      break;
  }

  return (subject.studyDuration / 60) * sessionsPerWeek;
}

/**
 * Get next available time slot for a subject
 */
export function getNextAvailableSlot(
  subject: Subject,
  profile: StudentProfile,
  sessions: StudySession[]
): { day: number; startTime: string; endTime: string } | null {
  // Check next 7 days
  for (let i = 0; i < 7; i++) {
    const dayOfWeek = i % 7;
    const availableSlots = getAvailableSlots(dayOfWeek, profile, subject.studyDuration, sessions);

    if (availableSlots.length > 0) {
      return {
        day: dayOfWeek,
        startTime: availableSlots[0].startTime,
        endTime: availableSlots[0].endTime,
      };
    }
  }

  return null;
}
