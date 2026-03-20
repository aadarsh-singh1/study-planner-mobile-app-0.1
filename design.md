# Study Planner App - Design Document

## Overview
A mobile study planner app that helps students create personalized study schedules based on their grade level, automatically excluding school hours from the schedule.

## Screen List

1. **Onboarding Screen** - Welcome and grade selection
2. **Home/Dashboard Screen** - Overview of study plan and quick actions
3. **School Hours Setup Screen** - Configure school start and end times
4. **Create Study Plan Screen** - Add subjects and study goals
5. **Study Schedule Screen** - View generated study schedule
6. **Subject Detail Screen** - View and edit individual subject study sessions
7. **Settings Screen** - Manage app preferences

## Primary Content and Functionality

### Onboarding Screen
- Welcome message
- Grade level selector (Elementary, Middle School, High School, College)
- "Get Started" button to proceed to school hours setup
- Display grade-based study recommendations

### Home/Dashboard Screen
- Greeting with student's name (if provided)
- Today's study schedule overview
- Quick stats (subjects added, study time today, total study hours)
- "Add Subject" button
- "View Full Schedule" button
- List of today's study sessions

### School Hours Setup Screen
- Time picker for school start time (default: 8:00 AM)
- Time picker for school end time (default: 3:00 PM)
- Option to mark weekends (Saturday/Sunday)
- "Save & Continue" button

### Create Study Plan Screen
- Subject name input field
- Study duration selector (30min, 1hr, 1.5hr, 2hr)
- Frequency selector (Daily, 3x/week, 2x/week, Weekly)
- Color picker for subject categorization
- "Add Subject" button
- List of added subjects with edit/delete options

### Study Schedule Screen
- Weekly calendar view showing study sessions
- Time slots organized by day
- Color-coded subjects
- Study sessions only appear outside school hours
- Tap to view session details
- "Edit Schedule" button

### Subject Detail Screen
- Subject name and color
- Study duration and frequency
- List of upcoming sessions
- Edit and delete options
- Study session history (optional)

### Settings Screen
- Student name input
- Grade level selector
- School hours adjustment
- Theme preference (light/dark)
- Reset app data option

## Key User Flows

### Flow 1: Initial Setup
1. User opens app → Onboarding Screen
2. Selects grade level
3. Proceeds to School Hours Setup
4. Configures school start/end times
5. Proceeds to Home Dashboard

### Flow 2: Create Study Plan
1. From Home Dashboard, tap "Add Subject"
2. Enter subject name
3. Select study duration
4. Select frequency
5. Choose color
6. Tap "Add Subject"
7. Subject appears in dashboard and schedule

### Flow 3: View Study Schedule
1. From Home Dashboard, tap "View Full Schedule"
2. See weekly calendar with study sessions
3. Sessions only appear outside school hours
4. Tap a session to view details
5. Option to mark session as complete

### Flow 4: Edit Study Plan
1. From Study Schedule, tap "Edit Schedule"
2. Modify subject details or delete subjects
3. Changes automatically update the schedule
4. Save changes

## Color Choices

- **Primary Color**: #0a7ea4 (Teal) - Main accent for buttons and highlights
- **Background**: #ffffff (Light) / #151718 (Dark) - Screen background
- **Surface**: #f5f5f5 (Light) / #1e2022 (Dark) - Cards and elevated surfaces
- **Foreground**: #11181C (Light) / #ECEDEE (Dark) - Primary text
- **Muted**: #687076 (Light) / #9BA1A6 (Dark) - Secondary text
- **Success**: #22C55E (Green) - Completed study sessions
- **Warning**: #F59E0B (Orange) - Upcoming sessions
- **Error**: #EF4444 (Red) - Overdue sessions

### Subject Colors (for categorization)
- Math: #3B82F6 (Blue)
- Science: #8B5CF6 (Purple)
- Language: #EC4899 (Pink)
- History: #F97316 (Orange)
- Arts: #06B6D4 (Cyan)
- Sports: #10B981 (Green)
- Other: #6B7280 (Gray)

## Layout & Interaction Principles

- **Portrait Orientation**: All screens optimized for portrait (9:16) viewing
- **One-Handed Usage**: Primary actions positioned in lower half of screen
- **Tap Targets**: Minimum 44pt for interactive elements
- **Safe Area**: Content respects notch and home indicator areas
- **Scrolling**: Used for lists and schedules that exceed screen height
- **Haptic Feedback**: Light haptics on button taps, medium on successful actions
- **Loading States**: Spinner or skeleton screens during data loading
- **Empty States**: Clear messaging when no subjects or schedules exist

## Data Model

### Student Profile
- name: string
- gradeLevel: enum (elementary, middle, high, college)
- schoolStartTime: time
- schoolEndTime: time
- weekendDays: array (0-6, where 0=Sunday)

### Subject
- id: string
- name: string
- color: string (hex)
- studyDuration: number (minutes)
- frequency: enum (daily, 3x/week, 2x/week, weekly)
- createdAt: timestamp

### StudySession
- id: string
- subjectId: string
- dayOfWeek: number (0-6)
- startTime: time
- endTime: time
- completed: boolean
- completedAt: timestamp (optional)

## Study Recommendations by Grade

- **Elementary**: 30-60 min/day, focus on homework completion
- **Middle School**: 1-2 hours/day, introduce subject-specific study
- **High School**: 2-3 hours/day, prepare for exams
- **College**: 3-4 hours/day, independent learning and research

## Accessibility

- High contrast colors for readability
- Large text sizes (minimum 16pt for body text)
- Clear labels for all inputs
- Voice-over compatible structure
- Keyboard navigation support
